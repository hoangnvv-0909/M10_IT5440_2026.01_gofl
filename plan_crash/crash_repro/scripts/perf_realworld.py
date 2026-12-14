#!/usr/bin/env python3
"""Measure gofl perf on the seeded perf bugs WP1-WP8 of testdata/goflrealworld.

    go build -o gofl ./cmd/gofl            # Windows: -o gofl.exe
    python scripts/perf_realworld.py       # 3 runs per case, about 20-40 minutes
    python scripts/perf_realworld.py -runs 1 -only WP1,WP7
    python scripts/tables.py -o results/tables.md

Writes results/perf_realworld/<case>_<run>/ (the gofl perf output directory of
each run: run.json, hotspots.json, critical_paths.json, report/,
diagnostics.json) and results/perf_realworld.json (per-run rows, the summary
and a Markdown table that scripts/tables.py prints).

Answer key: bugs.json (cmd "perf"). Two measures, reported separately:

  hotspot func Acc@k  the fault function is among the first k hotspots of
                      hotspots.json (the paper's measure; strict: library
                      hotspots such as modernc.org/sqlite count as misses).
  path func Acc@k     the fault function is a frame of a critical path whose
                      target is one of the first k hotspots (what a developer
                      reading report.md sees).

The go/no-go threshold of docs/THRESHOLDS.md is "function Acc@5 >= 50%"; it
was written before this measurement and is checked against the hotspot
measure. A case counts as hit at k when at least 2 of 3 runs hit (same quorum
as paper C's 3-of-5 rule, scaled). Stability = share of runs whose top-1
hotspot equals the most common top-1 of that case.

WP8 does not grow with input size; it is run in pprof mode, comparing
BenchmarkHashPasswordDefaultCost (base) with BenchmarkHashPassword (scaled),
as bugs.json says.
"""

import argparse
import collections
import json
import os
import re
import shutil
import subprocess
import sys
import time

# Package, benchmark and the small/large sub-benchmark sizes of each case
# (testdata/goflrealworld/internal/*/perf_test.go).
CASES = {
    "WP1": ("./internal/utils", "BenchmarkNormalizeTags", "100,5000"),
    "WP2": ("./internal/utils", "BenchmarkGenerateSlug", "100,5000"),
    "WP3": ("./internal/service", "BenchmarkGetArticles", "10,100"),
    "WP4": ("./internal/repository", "BenchmarkGetByUsername", "100,5000"),
    "WP5": ("./internal/repository", "BenchmarkGetPopularTags", "100,5000"),
    "WP6": ("./internal/service", "BenchmarkGetArticlesFeed", "100,5000"),
    "WP7": ("./internal/utils", "BenchmarkStripTags", "1000,50000"),
    "WP8": ("./internal/utils", None, None),  # pprof mode, see the docstring
}
KS = (1, 3, 5)


def norm_func(f):
    """Same normalisation as internal/llm.NormFunc, then the last two parts
    (Type.Method or pkg.Func), so 'goflrealworld/internal/service.(*ArticleService).GetArticles'
    and 'ArticleService.GetArticles' compare equal."""
    f = (f or "").strip()
    f = f[:-2] if f.endswith("()") else f
    f = f.split("[", 1)[0]
    for a in ("(*", "(", ")", "*"):
        f = f.replace(a, "")
    f = f.rsplit("/", 1)[-1]
    parts = f.split(".")
    while len(parts) > 1 and (re.fullmatch(r"func\d*", parts[-1]) or parts[-1].isdigit()):
        parts.pop()
    return parts


def same_func(got, truth):
    g, t = norm_func(got), norm_func(truth)
    return len(g) >= len(t) and g[-len(t):] == t


def load(path, default=None):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def run(cmd, cwd, log):
    with open(log, "w", encoding="utf-8") as f:
        f.write("$ " + " ".join(cmd) + "\n")
        f.flush()
        p = subprocess.run(cmd, cwd=cwd, stdout=f, stderr=subprocess.STDOUT)
    return p.returncode


def one_run(gofl, app, case, out, go):
    pkg, bench, sizes = CASES[case]
    os.makedirs(out, exist_ok=True)
    log = os.path.join(out, "gofl.log")
    if bench:
        cmd = [gofl, "perf", "-dir", app, "-pkg", pkg, "-bench", bench, "-sizes", sizes, "-out", out]
    else:
        base, scaled = os.path.join(out, "base_input.pprof"), os.path.join(out, "scaled_input.pprof")
        test_bin = os.path.join(out, "utils.test" + (".exe" if os.name == "nt" else ""))
        for name, prof in (("^BenchmarkHashPasswordDefaultCost$", base), ("^BenchmarkHashPassword$", scaled)):
            rc = run([go, "test", pkg, "-run", "^$", "-bench", name, "-benchtime", "3x", "-cpuprofile", prof,
                      "-o", test_bin],
                     app, os.path.join(out, "go_test_" + os.path.basename(prof) + ".log"))
            if rc != 0:
                return rc, time.time()
        if os.path.exists(test_bin):
            os.remove(test_bin)  # the profiles are symbolized; the ~10 MB binary is not kept in results/
        cmd = [gofl, "perf", "-dir", app, "-base", base, "-scaled", scaled, "-out", out]
    t0 = time.time()
    rc = run(cmd, app, log)
    return rc, t0


def score(out, truth):
    hs = load(os.path.join(out, "hotspots.json"), []) or []
    paths = load(os.path.join(out, "critical_paths.json"), []) or []
    funcs = [h.get("function", "") for h in sorted(hs, key=lambda h: h.get("rank", 0))]
    row = {"hotspots": funcs[:5], "top1": funcs[0] if funcs else None}
    for k in KS:
        row[f"hot@{k}"] = any(same_func(f, truth) for f in funcs[:k])
        targets = set(funcs[:k])
        row[f"path@{k}"] = row[f"hot@{k}"] or any(
            same_func(fr.get("name", ""), truth)
            for p in paths if p.get("target") in targets for fr in p.get("frames", []))
    return row


def main():
    root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("-gofl", default=os.path.join(root, "gofl.exe" if os.name == "nt" else "gofl"),
                    help="gofl binary (default: gofl[.exe] in the module root)")
    ap.add_argument("-go", default=os.environ.get("GOFL_GO", "go"), help="go binary (WP8 profiles)")
    ap.add_argument("-runs", type=int, default=3, help="runs per case")
    ap.add_argument("-only", default="", help="comma-separated cases, e.g. WP1,WP7")
    ap.add_argument("-keep", action="store_true", help="keep earlier output directories")
    a = ap.parse_args()

    if not shutil.which(a.gofl) and not os.path.exists(a.gofl):
        sys.exit(f"gofl not found at {a.gofl}: build it with 'go build -o gofl ./cmd/gofl' or pass -gofl")
    app = os.path.join(root, "testdata", "goflrealworld")
    bugs = {b["id"]: b for b in load(os.path.join(app, "bugs.json"), []) if b.get("cmd") == "perf"}
    cases = [c for c in CASES if not a.only or c in a.only.split(",")]
    base_out = os.path.join(root, "results", "perf_realworld")
    if not a.keep and not a.only:
        shutil.rmtree(base_out, ignore_errors=True)

    rows = []
    for case in cases:
        truth = bugs[case]["func"]
        for r in range(1, a.runs + 1):
            out = os.path.join(base_out, f"{case}_{r}")
            shutil.rmtree(out, ignore_errors=True)
            print(f"{case} run {r}/{a.runs} ...", flush=True)
            rc, t0 = one_run(os.path.abspath(a.gofl), app, case, out, a.go)
            row = {"case": case, "run": r, "exit": rc, "seconds": round(time.time() - t0, 1),
                   "truth": truth, "origin": bugs[case].get("origin")}
            row.update(score(out, truth))
            rows.append(row)
            print(f"  exit {rc}, top1 {row['top1']}, hot@5 {row['hot@5']}, path@5 {row['path@5']}", flush=True)

    by = collections.defaultdict(list)
    for row in rows:
        by[row["case"]].append(row)
    summary = {}
    md = ["Answer key: bugs.json; a case is hit at k when at least 2 of 3 runs hit "
          "(\"hot\" = among the first k hotspots, \"path\" = on a critical path to them). "
          "Threshold (docs/THRESHOLDS.md, written before measuring): hotspot function Acc@5 >= 50%.\n",
          "| Case | Origin | Fault function | ran | hot@1 | hot@5 | path@5 | top-1 stability | most common top-1 |",
          "|---|---|---|---|---|---|---|---|---|"]
    for case in cases:
        rs = by[case]
        need = (len(rs) * 2 + 2) // 3  # ceil(2n/3)
        s = {"runs": len(rs), "ran": sum(r["exit"] == 0 for r in rs)}
        for k in KS:
            for m in ("hot", "path"):
                s[f"{m}@{k}"] = sum(r[f"{m}@{k}"] for r in rs) >= need
        tops = collections.Counter(r["top1"] for r in rs)
        common, n = tops.most_common(1)[0] if tops else (None, 0)
        s["stability"] = n / len(rs) if rs else 0
        s["top1"] = common
        summary[case] = s
        yes = lambda b: "yes" if b else "no"
        md.append(f"| {case} | {bugs[case].get('origin')} | `{bugs[case]['func']}` | {s['ran']}/{s['runs']} | "
                  f"{yes(s['hot@1'])} | {yes(s['hot@5'])} | {yes(s['path@5'])} | {100 * s['stability']:.0f}% | `{common}` |")
    n = len(cases)
    tot = {f"{m}@{k}": sum(summary[c][f"{m}@{k}"] for c in cases) for m in ("hot", "path") for k in KS}
    md.append("")
    md.append("| Measure | Acc@1 | Acc@3 | Acc@5 |")
    md.append("|---|---|---|---|")
    for m, lab in (("hot", "hotspot function"), ("path", "function on a critical path")):
        md.append(f"| {lab} | " + " | ".join(f"{100 * tot[f'{m}@{k}'] / n:.0f}% ({tot[f'{m}@{k}']}/{n})" for k in KS) + " |")
    verdict = "met" if n and tot["hot@5"] * 2 >= n else "not met"
    md.append("")
    md.append(f"Threshold hotspot function Acc@5 >= 50%: **{verdict}** ({tot['hot@5']}/{n}). "
              "WP2 and WP3 are upstream inefficiencies, the rest are seeded; with "
              f"{n} cases one case is {100 / n:.0f} points.\n" if n else "")

    with open(os.path.join(root, "results", "perf_realworld.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump({"runs": rows, "summary": summary, "totals": tot, "cases": n,
                   "markdown": "\n".join(md)}, f, indent=2, ensure_ascii=False)
    print("\n".join(md))
    print("wrote results/perf_realworld.json")


if __name__ == "__main__":
    main()
