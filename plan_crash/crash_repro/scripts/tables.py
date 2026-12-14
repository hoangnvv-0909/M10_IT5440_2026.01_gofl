#!/usr/bin/env python3
"""Rebuild every result table of gofl from results/, without calling a model.

    python scripts/tables.py                 # print Markdown
    python scripts/tables.py -o results/tables.md

Needs only Python 3.8+ (no third-party package). Run from the module root
(plan_crash/crash_repro) or pass -root.

What it prints (answers the review of 07/12/2026, criteria 3-4):

1. Acc@k of gofl crash without LLM, layer 1 (goflsample, development only) and
   layer 2 (goflrealworld, seeded bugs W1-W9) kept APART, each share with a
   95% Wilson interval, and an exact McNemar test of ranking vs baseline
   "first user frame" at file level (per case, from bugs.json).
2. E0 vs E1 on layer 2 (9 cases x 2 modes x 3 runs): fix rate, func@1, cost,
   turns, seconds, tokens; then a comparison PAIRED BY CASE (mean of the 3 runs
   per case): mean difference E1-E0, bootstrap 95% CI over cases, exact
   Wilcoxon signed-rank p-value, and the run-to-run noise (pooled within-case
   standard deviation) as the reference the difference must beat.
3. The Opus pilot on layer 1 is listed separately and never pooled.
4. Runs whose shell tool was denied, and the case IDs behind each McNemar
   count, so that every gain can be traced to a case.
5. gofl perf on WP1-WP8 from results/perf_realworld.json, when present.

Every number is computed from the JSON files; the script also checks that its
per-case Acc@k agree with the totals goflbench stored, and stops if not.
"""

import argparse
import glob
import itertools
import json
import math
import os
import random
import re
import statistics
import sys
from collections import defaultdict

# ---------------------------------------------------------------- statistics


def wilson(hit, n, z=1.959964):
    """95% Wilson score interval for hit/n, as (low, high) in [0, 1]."""
    if n == 0:
        return (float("nan"), float("nan"))
    p = hit / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0.0, c - h), min(1.0, c + h))


def mcnemar_exact(b, c):
    """Two-sided exact McNemar p-value for b and c discordant pairs."""
    n = b + c
    if n == 0:
        return 1.0
    k = min(b, c)
    tail = sum(math.comb(n, i) for i in range(0, k + 1)) / 2 ** n
    return min(1.0, 2 * tail)


def wilcoxon_exact(diffs):
    """Two-sided exact Wilcoxon signed-rank p-value (zeros dropped, average
    ranks for ties; exact by enumerating all 2^n sign patterns, n <= 20)."""
    d = [x for x in diffs if abs(x) > 1e-12]
    n = len(d)
    if n == 0:
        return 1.0, 0.0, 0
    order = sorted(range(n), key=lambda i: abs(d[i]))
    ranks = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and abs(abs(d[order[j + 1]]) - abs(d[order[i]])) < 1e-12:
            j += 1
        for k in range(i, j + 1):
            ranks[order[k]] = (i + j) / 2 + 1
        i = j + 1
    w_plus = sum(r for r, x in zip(ranks, d) if x > 0)
    total = sum(ranks)
    obs = abs(w_plus - total / 2)
    count = 0
    for signs in itertools.product((0, 1), repeat=n):
        s = sum(r for r, g in zip(ranks, signs) if g)
        if abs(s - total / 2) >= obs - 1e-9:
            count += 1
    return count / 2 ** n, w_plus, n


def bootstrap_mean_ci(diffs, reps=10000, seed=20261207):
    rnd = random.Random(seed)
    n = len(diffs)
    means = sorted(statistics.fmean(rnd.choice(diffs) for _ in range(n)) for _ in range(reps))
    return means[int(0.025 * reps)], means[int(0.975 * reps) - 1]


def pooled_within_sd(groups):
    """Pooled standard deviation of runs inside each case (run-to-run noise)."""
    num = den = 0.0
    for xs in groups:
        if len(xs) > 1:
            num += statistics.variance(xs) * (len(xs) - 1)
            den += len(xs) - 1
    return math.sqrt(num / den) if den else float("nan")


# ---------------------------------------------------------------- helpers


def pct(h, n):
    return f"{100 * h / n:.0f}% ({h}/{n})" if n else "–"


def ci(h, n):
    lo, hi = wilson(h, n)
    return f"[{100 * lo:.0f}–{100 * hi:.0f}]" if n else ""


def norm_file(f):
    return (f or "").replace("\\", "/").lstrip("./")


def file_match(loc_file, truth_file):
    a, b = norm_file(loc_file), norm_file(truth_file)
    return bool(a) and (a == b or a.endswith("/" + b) or b.endswith("/" + a))


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------- Acc@k


def acc_table(root, name, result_file, bugs_file, layer_note):
    out = []
    path = os.path.join(root, "results", result_file)
    if not os.path.exists(path):
        return [f"_{result_file} not found_\n"]
    d = load_json(path)
    out.append(f"### {name}\n")
    out.append(layer_note + "\n")
    out.append(f"Cases: {d['Total']}; pipeline ran to a ranked output: {pct(d['Ran'], d['Total'])}.\n")
    out.append("| Configuration | Level | Acc@1 [95% CI] | Acc@3 [95% CI] | Acc@5 [95% CI] |")
    out.append("|---|---|---|---|---|")
    for label, key in (("gofl crash (no LLM)", "Ranking"), ("baseline: first user frame", "Baseline")):
        for level in ("File", "Func", "Line"):
            cells = []
            for k in ("1", "3", "5"):
                m = d[key][level][k]
                cells.append(f"{pct(m['Hit'], m['Total'])} {ci(m['Hit'], m['Total'])}")
            out.append(f"| {label} | {level.lower()} | " + " | ".join(cells) + " |")
    out.append("")

    # Per-case file-level hits, to pair ranking with baseline (McNemar).
    bugs = {b["id"]: b for b in load_json(os.path.join(root, bugs_file))}
    for k in (1, 3):
        both = only_rank = only_base = neither = 0
        rank_hits = 0
        disc_rank, disc_base = [], []
        for c in d["Cases"]:
            truth = bugs.get(c["ID"], {}).get("file")
            files = []
            for loc in c.get("Top") or []:
                if loc.get("file") not in files:
                    files.append(loc.get("file"))
            r = any(file_match(f, truth) for f in files[:k])
            b = file_match((c.get("Baseline") or {}).get("file"), truth)
            rank_hits += r
            both += r and b
            only_rank += r and not b
            only_base += b and not r
            if r and not b:
                disc_rank.append(c["ID"])
            if b and not r:
                disc_base.append(c["ID"])
            neither += not r and not b
        stored = d["Ranking"]["File"][str(k)]["Hit"]
        if rank_hits != stored:
            sys.exit(f"{result_file}: file@{k} recomputed {rank_hits}, goflbench stored {stored}: matching rule differs, stop")
        p = mcnemar_exact(only_rank, only_base)
        out.append(f"- file@{k} vs baseline file@1, paired by case: both hit {both}, only ranking {only_rank}, "
                   f"only baseline {only_base}, neither {neither}; exact McNemar p = {p:.2f}."
                   + (f" Discordant cases: ranking only {', '.join(disc_rank) or '-'}; baseline only {', '.join(disc_base) or '-'}." if disc_rank or disc_base else ""))
    out.append("")
    return out


def frame_order_baseline(root):
    """Exploratory (defined after the layer-2 numbers were seen): a stronger
    baseline that reads the first k distinct project files of the representative
    trace in frame order (test files skipped), from results/prompts/W*_E0.md.
    For a single stack this is exactly what the ranking returns, so it tells
    whether the ranking adds anything beyond reading more than one frame."""
    prompts = sorted(glob.glob(os.path.join(root, "results", "prompts", "W*_E0.md")))
    if not prompts:
        return []
    bugs = {b["id"]: b for b in load_json(os.path.join(root, "testdata", "goflrealworld", "bugs.json"))}
    rank = {c["ID"]: c for c in load_json(os.path.join(root, "results", "realworld_nollm.json"))["Cases"]}
    rows, hits = [], {1: 0, 3: 0}
    rank_hits = {1: 0, 3: 0}
    for path in prompts:
        cid = os.path.basename(path).split("_")[0]
        text = open(path, encoding="utf-8").read()
        trace = text.split("Representative trace:", 1)[1].split("```")[1]
        files = []
        for line in trace.splitlines():
            m = re.match(r"\s+(\S.*?\.go):\d+", line)
            if not m:
                continue
            f = m.group(1).replace("\\", "/")
            if "/goflrealworld/" not in f:
                continue
            rel = f.split("/goflrealworld/", 1)[1]
            if rel.endswith("_test.go") or rel in files:
                continue
            files.append(rel)
        truth = bugs[cid]["file"]
        ranked = []
        for loc in rank[cid].get("Top") or []:
            if loc.get("file") not in ranked:
                ranked.append(loc.get("file"))
        for k in (1, 3):
            hits[k] += truth in files[:k]
            rank_hits[k] += any(file_match(f, truth) for f in ranked[:k])
        rows.append(f"| {cid} | {'yes' if truth in files[:3] else 'no'} | {'yes' if any(file_match(f, truth) for f in ranked[:3]) else 'no'} | "
                    + ", ".join(f"`{f}`" for f in files[:3]) + " |")
    n = len(prompts)
    out = ["### Exploratory: baseline \"first 3 project files in frame order\" (layer 2)\n",
           "Defined after the numbers above were seen, so it is exploratory, not a go/no-go check. "
           "The +11-point gain at file@3 compares a 3-file list with a 1-file baseline; this baseline also "
           "returns 3 files, read straight off the representative stack (results/prompts/W*_E0.md), test files skipped.\n",
           f"- file@1: frame order {pct(hits[1], n)}, ranking {pct(rank_hits[1], n)}.",
           f"- file@3: frame order {pct(hits[3], n)} {ci(hits[3], n)}, ranking {pct(rank_hits[3], n)} {ci(rank_hits[3], n)}.\n",
           "| Case | frame order file@3 | ranking file@3 | first 3 project files on the stack |",
           "|---|---|---|---|"] + rows + [""]
    return out


# ---------------------------------------------------------------- E0 / E1


FIELDS = [("CostUSD", "cost (USD)", 4), ("Turns", "turns", 2), ("Seconds", "seconds", 1),
          ("InputTokens", "input tokens", 0), ("OutputTokens", "output tokens", 0)]


def agent_runs(root, sub):
    runs = []
    for p in sorted(glob.glob(os.path.join(root, "results", sub, "*.json"))):
        r = load_json(p)
        r["_file"] = os.path.basename(p)
        runs.append(r)
    return runs


def agent_tables(root):
    out = []
    runs = agent_runs(root, "agent_realworld")
    if not runs:
        return ["_results/agent_realworld is empty_\n"]
    models = sorted({r.get("Model", "?") for r in runs})
    by = defaultdict(list)  # (case, mode) -> runs
    for r in runs:
        by[(r["Case"], r["Mode"])].append(r)
    cases = sorted({r["Case"] for r in runs}, key=lambda s: int(re.sub(r"\D", "", s) or 0))
    modes = sorted({r["Mode"] for r in runs})

    out.append("### E0 vs E1, layer 2 (seeded bugs W1–W9)\n")
    out.append(f"Model: {', '.join(models)}. Runs: {len(runs)} "
               f"({len(cases)} cases × {len(modes)} modes × {len(runs) // max(1, len(cases) * len(modes))} runs). "
               "\"Fixed\" = crash gone, other tests pass, test files untouched, fault function changed (automatic; patches not yet read by hand).\n")
    out.append("| Mode | Runs fixed | Cases fixed (≥ 2/3 runs) | func@1 (runs) | " +
               " | ".join(f"mean {lab} (SD)" for _, lab, _ in FIELDS) + " |")
    out.append("|---|---|---|---|" + "---|" * len(FIELDS))
    for m in modes:
        rs = [r for r in runs if r["Mode"] == m]
        fixed = sum(bool(r.get("Fixed")) for r in rs)
        cases_fixed = sum(sum(bool(r.get("Fixed")) for r in by[(c, m)]) * 3 >= 2 * len(by[(c, m)]) for c in cases)
        f1 = sum(bool(r.get("LocFunc1")) for r in rs)
        cells = []
        for key, _, nd in FIELDS:
            xs = [float(r.get(key) or 0) for r in rs]
            cells.append(f"{statistics.fmean(xs):,.{nd}f} ({statistics.stdev(xs):,.{nd}f})")
        out.append(f"| {m} | {pct(fixed, len(rs))} | {cases_fixed}/{len(cases)} | {pct(f1, len(rs))} | " + " | ".join(cells) + " |")
    out.append("")
    denied = []
    for r in runs:
        try:
            ao = json.loads(r.get("AgentOutput") or "{}")
        except ValueError:
            ao = {}
        if any(d.get("tool_name") in ("Bash", "PowerShell") for d in ao.get("permission_denials") or []):
            denied.append(r["_file"][:-5])
    if denied:
        out.append(f"Runs in which the agent's Bash/PowerShell calls were denied, so it could not run the tests itself "
                   f"(the external check still ran): {len(denied)}/{len(runs)}: {', '.join(denied)}. "
                   "Run conditions were not identical across runs: a threat to validity.\n")
    wrong = [r["_file"] for r in runs if not r.get("LocFunc1")]
    if wrong:
        out.append(f"Runs with func@1 wrong: {', '.join(wrong)}.\n")

    if set(modes) >= {"E0", "E1"}:
        out.append("#### Paired by case (E1 − E0, mean of the runs of each case)\n")
        out.append("The unit is the case (n = %d), not the run, because runs of one case are not independent. "
                   "\"Noise\" is the pooled standard deviation between runs of the same case and mode: a difference "
                   "smaller than it cannot be told apart from run-to-run variation.\n" % len(cases))
        out.append("| Metric | E0 mean | E1 mean | E1 − E0 | bootstrap 95% CI (cases) | Wilcoxon exact p | noise (within-case SD) | |diff| / noise |")
        out.append("|---|---|---|---|---|---|---|---|")
        for key, lab, nd in FIELDS:
            e0 = [statistics.fmean(float(r.get(key) or 0) for r in by[(c, "E0")]) for c in cases]
            e1 = [statistics.fmean(float(r.get(key) or 0) for r in by[(c, "E1")]) for c in cases]
            diffs = [b - a for a, b in zip(e0, e1)]
            lo, hi = bootstrap_mean_ci(diffs)
            p, _, n_used = wilcoxon_exact(diffs)
            noise = pooled_within_sd([[float(r.get(key) or 0) for r in by[(c, m)]] for c in cases for m in ("E0", "E1")])
            md = statistics.fmean(diffs)
            ratio = abs(md) / noise if noise else float("nan")
            out.append(f"| {lab} | {statistics.fmean(e0):,.{nd}f} | {statistics.fmean(e1):,.{nd}f} | {md:+,.{nd}f} | "
                       f"[{lo:+,.{nd}f}, {hi:+,.{nd}f}] | {p:.2f} (n={n_used}) | {noise:,.{nd}f} | {ratio:.2f} |")
        out.append("")
        out.append("These tests were not registered in docs/THRESHOLDS.md before the runs: read them as exploratory. "
                   "Five metrics are tested, so a Bonferroni threshold is p < 0.01. \"seconds\" is wall time of the "
                   "agent process and includes API latency, which varies with server load.\n")
        fix0 = sum(bool(r.get("Fixed")) for r in runs if r["Mode"] == "E0")
        fix1 = sum(bool(r.get("Fixed")) for r in runs if r["Mode"] == "E1")
        n0 = sum(1 for r in runs if r["Mode"] == "E0")
        if fix0 == n0 and fix1 == n0:
            out.append("Fix rate: both modes fixed every run (ceiling effect), so this design cannot tell E0 and E1 apart "
                       "on accuracy; harder cases, a weaker model or a lower turn budget are needed.\n")

        out.append("#### Cost per case (USD, mean of runs; min–max in brackets)\n")
        out.append("| Case | E0 | E1 | E1 − E0 |")
        out.append("|---|---|---|---|")
        for c in cases:
            a = [float(r["CostUSD"]) for r in by[(c, "E0")]]
            b = [float(r["CostUSD"]) for r in by[(c, "E1")]]
            out.append(f"| {c} | {statistics.fmean(a):.4f} [{min(a):.3f}–{max(a):.3f}] | "
                       f"{statistics.fmean(b):.4f} [{min(b):.3f}–{max(b):.3f}] | {statistics.fmean(b) - statistics.fmean(a):+.4f} |")
        out.append("")

    pilot = agent_runs(root, "agent_pilot")
    if pilot:
        out.append("### Pilot on layer 1 (not pooled with the numbers above)\n")
        out.append("| Run | Model | Fixed | func@1 | cost (USD) | turns |")
        out.append("|---|---|---|---|---|---|")
        for r in pilot:
            out.append(f"| {r['_file'][:-5]} | {r.get('Model', '?')} | {bool(r.get('Fixed'))} | {bool(r.get('LocFunc1'))} | "
                       f"{float(r.get('CostUSD') or 0):.4f} | {r.get('Turns')} |")
        out.append("")
    return out


# ---------------------------------------------------------------- perf


def perf_table(root):
    path = os.path.join(root, "results", "perf_realworld.json")
    if not os.path.exists(path):
        return ["### gofl perf on WP1–WP8\n",
                "Not measured yet. Run `python scripts/perf_realworld.py` (needs Go 1.26 and a built gofl), "
                "then run this script again.\n"]
    d = load_json(path)
    out = ["### gofl perf on WP1–WP8\n", d.get("markdown", "")]
    note = os.path.join(root, "results", "perf_realworld", "NOTE.md")
    if os.path.exists(note):
        out.append("\nConditions of this run (which cases ran, what the machine could not download, the earlier "
                   "round 0): `results/perf_realworld/NOTE.md`.\n")
    return out


# ---------------------------------------------------------------- main


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("-root", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."),
                    help="module root (default: the parent of scripts/)")
    ap.add_argument("-o", help="write Markdown to this file instead of stdout")
    a = ap.parse_args()
    root = os.path.abspath(a.root)

    out = ["# gofl result tables (rebuilt from results/ by scripts/tables.py)\n",
           "Layer 1 (goflsample) is for development only and is never used for go/no-go "
           "(docs/THRESHOLDS.md); layer 2 holds bugs *seeded* into a real application, not real-world bugs. "
           "The two layers are never added together, and none of these numbers is comparable to the 38 industrial "
           "bugs of paper C, which reports no Acc@k for its ranking step.\n",
           "## 1. gofl crash without LLM\n"]
    out += acc_table(root, "Layer 1: goflsample (13 seeded crash cases, development only)",
                     "goflsample_nollm.json", "testdata/goflsample/bugs.json",
                     "Development set: shown for completeness, not evidence for any RQ.")
    out += acc_table(root, "Layer 2: goflrealworld (9 seeded crash bugs W1–W9)",
                     "realworld_nollm.json", "testdata/goflrealworld/bugs.json",
                     "Evaluation set. THRESHOLDS.md asks for 10–20 cases from fix commits; this layer has 9 seeded bugs, "
                     "so one case is 11 points and the +11-point gain at file@3 is a single case.")
    out += frame_order_baseline(root)
    out.append("## 2. Repair agent: E0 (stack only) vs E1 (stack + top 3 files)\n")
    out += agent_tables(root)
    out.append("## 3. gofl perf\n")
    out += perf_table(root)

    text = "\n".join(out) + "\n"
    if a.o:
        with open(a.o, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
        print(f"wrote {a.o}")
    else:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
