#!/usr/bin/env python3
"""Cohen's kappa between reviewers R1 and R2 in results/patch_review.csv, per judged column.

Usage: python3 scripts/kappa.py   (after both reviewers filled their rows independently)
Review blind to the mode: give each reviewer the diffs under random names first.
"""
import csv, os, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows = list(csv.DictReader(open(os.path.join(ROOT, "results", "patch_review.csv"))))
cols = ["root_cause_fixed(yes/no/partial)", "symptom_only(yes/no)", "extra_changes(yes/no)",
        "would_merge(as_is/minor_edit/rewrite/reject)"]
by = {}
for r in rows:
    by.setdefault((r["case"], r["mode"], r["run"]), {})[r["reviewer"]] = r
for c in cols:
    pairs = [(v["R1"][c].strip(), v["R2"][c].strip()) for v in by.values()
             if "R1" in v and "R2" in v and v["R1"][c].strip() and v["R2"][c].strip()]
    if not pairs:
        print(f"{c}: no rows filled by both reviewers"); continue
    n = len(pairs); po = sum(a == b for a, b in pairs) / n
    c1, c2 = Counter(a for a, _ in pairs), Counter(b for _, b in pairs)
    pe = sum(c1[k] * c2[k] for k in set(c1) | set(c2)) / (n * n)
    k = (po - pe) / (1 - pe) if pe < 1 else float("nan")
    print(f"{c}: n={n}, agreement={po:.2f}, kappa={k:.2f}")
sys.exit(0)
