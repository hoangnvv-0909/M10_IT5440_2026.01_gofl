#!/usr/bin/env python3
"""Exploratory: what the call-path measure of RQ3 adds over the pipeline rate.

    python scripts/perf_paths.py [-dir results/perf_realworld]

For every run of scripts/perf_realworld.py, reads critical_paths.json and
reports (a) the position of the fault function (bugs.json) on each path, and
(b) the "nearest project frame" heuristic: on the path to the top-ranked
hotspot, the project frame (relative path, not *_test.go) closest to the leaf.
Written after the round-2 review (15/12/2026) pointed out that each benchmark
calls the fault function directly; defined after seeing data, so exploratory.
"""

import argparse
import collections
import json
import os
import re


def short(name):
    """utils.NormalizeTags / (*T).M -> last identifier, generic shapes removed."""
    name = re.sub(r"\[.*?\]", "", name)
    return name.split(".")[-1].strip("()*")


def is_project(frame):
    f = frame.get("file", "")
    return not os.path.isabs(f) and not f.startswith("/") and not re.match(r"^[A-Za-z]:", f) \
        and not f.endswith("_test.go") and "/pkg/mod/" not in f


def main():
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("-dir", default=os.path.join(here, "results", "perf_realworld"))
    a = ap.parse_args()
    summary = json.load(open(os.path.join(a.dir, "..", "perf_realworld.json") if os.path.basename(os.path.normpath(a.dir)) == "perf_realworld"
                             else os.path.join(a.dir, "perf_realworld.json"), encoding="utf-8"))
    by_case = collections.defaultdict(list)
    print("| Run | Pipeline | Fault function position on paths (1 = benchmark) | Nearest project frame (top hotspot path) | Right? |")
    print("|---|---|---|---|---|")
    for r in summary["runs"]:
        d = os.path.join(a.dir, f"{r['case']}_{r['run']}")
        truth = short(r["truth"])
        cp = os.path.join(d, "critical_paths.json")
        if r.get("exit") != 0 or not os.path.exists(cp):
            print(f"| {r['case']}_{r['run']} | no | — | — | no |")
            by_case[r["case"]].append(False)
            continue
        paths = json.load(open(cp, encoding="utf-8")) or []
        pos = sorted({i + 1 for p in paths for i, f in enumerate(p.get("frames", [])) if short(f["name"]) == truth})
        top = min(paths, key=lambda p: p.get("target_rank", 99)) if paths else {"frames": []}
        proj = [f for f in top.get("frames", []) if is_project(f)]
        near = short(proj[-1]["name"]) if proj else "—"
        ok = near == truth
        by_case[r["case"]].append(ok)
        print(f"| {r['case']}_{r['run']} | yes | {', '.join(map(str, pos)) or 'not on any path'} | {near} | {'yes' if ok else 'no'} |")
    hits = sum(1 for v in by_case.values() if sum(v) >= 2)
    print(f"\nNearest project frame, case right when >= 2/3 runs: {hits}/{len(by_case)} "
          f"({', '.join(c for c, v in sorted(by_case.items()) if sum(v) >= 2)})")


if __name__ == "__main__":
    main()
