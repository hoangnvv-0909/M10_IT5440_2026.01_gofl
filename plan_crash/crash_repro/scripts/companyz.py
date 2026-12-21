#!/usr/bin/env python3
"""Summarise the company Z pilot (RQ4): 56 agent PRs on seeded bugs, reviewed by an AI bot.

    python scripts/companyz.py -o results/companyz/summary.md

Input: results/companyz/ai_review_prs.csv, one row per PR (28 seeded bugs x
modes e0/e1). e0 = the agent gets the crash or the slow benchmark and the
reproduction command; e1 = e0 plus gofl's output (top 3 files of gofl crash,
or the gofl perf report). The reviewer is an AI review bot (verdict LGTM or
not LGTM, findings Must fix / Nice to fix), not a human; see README.md.

Every number in the RQ4 section of the report and the paper comes from this
script. Paired tests are by seed (e0 vs e1 of the same bug). Exploratory: the
pilot protocol (Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md) planned 3 runs per mode and blind
human review; this pilot has 1 run per mode and bot review.
"""

import argparse
import csv
import os
import statistics
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tables import bootstrap_mean_ci, mcnemar_exact, wilson  # noqa: E402


def wilcoxon_exact_dp(diffs):
    """Two-sided exact Wilcoxon signed-rank p-value for any n (zeros dropped,
    average ranks for ties), by dynamic programming over doubled ranks."""
    d = [x for x in diffs if abs(x) > 1e-12]
    n = len(d)
    if n == 0:
        return 1.0, n
    order = sorted(range(n), key=lambda i: abs(d[i]))
    r2 = [0] * n  # doubled ranks, integers
    i = 0
    while i < n:
        j = i
        while j + 1 < n and abs(abs(d[order[j + 1]]) - abs(d[order[i]])) < 1e-12:
            j += 1
        for k in range(i, j + 1):
            r2[order[k]] = i + j + 2
        i = j + 1
    total = sum(r2)
    w_plus = sum(r for r, x in zip(r2, d) if x > 0)
    dist = {0: 1}
    for r in r2:
        nxt = dict(dist)
        for s, c in dist.items():
            nxt[s + r] = nxt.get(s + r, 0) + c
        dist = nxt
    obs = abs(2 * w_plus - total)
    hits = sum(c for s, c in dist.items() if abs(2 * s - total) >= obs)
    return hits / 2 ** n, n


def rate(rows):
    h, n = sum(r["lgtm"] for r in rows), len(rows)
    lo, hi = wilson(h, n)
    return f"{h}/{n} = {100 * h / n:.0f}% [{100 * lo:.0f}–{100 * hi:.0f}]" if n else "—"


def load(path):
    with open(path, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        for k in ("lgtm", "turns", "added", "removed", "files_changed", "must_fix", "nice_to_fix", "abnormal_run"):
            r[k] = int(r[k])
        r["cost_usd"] = float(r["cost_usd"])
    return rows


def paired(rows, key):
    by = {}
    for r in rows:
        by.setdefault(r["seed"], {})[r["mode"]] = r
    return [(s, m["e0"], m["e1"]) for s, m in sorted(by.items(), key=lambda kv: int(kv[0][4:])) if "e0" in m and "e1" in m]


def cost_block(pairs, field, fmt):
    d = [p[2][field] - p[1][field] for p in pairs]
    lo, hi = bootstrap_mean_ci(d)
    p, n = wilcoxon_exact_dp(d)
    e0 = statistics.fmean(p_[1][field] for p_ in pairs)
    e1 = statistics.fmean(p_[2][field] for p_ in pairs)
    return f"| {field} | {fmt(e0)} | {fmt(e1)} | {fmt(statistics.fmean(d))} | [{fmt(lo)}; {fmt(hi)}] | {p:.3f} | {len(pairs)} |"


def main():
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("-csv", default=os.path.join(here, "results", "companyz", "ai_review_prs.csv"))
    ap.add_argument("-o", help="write Markdown to this file instead of stdout")
    a = ap.parse_args()
    rows = load(a.csv)
    out = []
    w = out.append
    w("# Pilot tại công ty Z: 56 PR của agent trên lỗi cài sẵn (dựng bằng `scripts/companyz.py`)\n")
    w("Người duyệt là **bot AI review**, không phải người; mỗi lỗi chạy 1 lần mỗi chế độ. Mọi kết quả ở đây là **thăm dò**. "
      "KTC 95% Wilson trong ngoặc.\n")
    w("## 1. Tỷ lệ LGTM\n")
    w("| Nhóm | e0 | e1 | Cả hai chế độ |\n|---|---|---|---|")
    groups = [("Tất cả", lambda r: True), ("Crash", lambda r: r["kind"] == "crash"), ("Perf", lambda r: r["kind"] == "perf"),
              ("Độ khó: dễ", lambda r: r["difficulty"] == "easy"), ("Độ khó: trung bình", lambda r: r["difficulty"] == "medium"),
              ("Độ khó: khó", lambda r: r["difficulty"] == "hard"), ("Bỏ 5 lần chạy bất thường", lambda r: not r["abnormal_run"])]
    for name, f in groups:
        g = [r for r in rows if f(r)]
        w(f"| {name} | {rate([r for r in g if r['mode'] == 'e0'])} | {rate([r for r in g if r['mode'] == 'e1'])} | {rate(g)} |")
    w("")
    pairs = paired(rows, "lgtm")
    both = sum(1 for _, a0, a1 in pairs if a0["lgtm"] and a1["lgtm"])
    only0 = [s for s, a0, a1 in pairs if a0["lgtm"] and not a1["lgtm"]]
    only1 = [s for s, a0, a1 in pairs if a1["lgtm"] and not a0["lgtm"]]
    neither = sum(1 for _, a0, a1 in pairs if not a0["lgtm"] and not a1["lgtm"])
    w("## 2. So cặp e0 và e1 theo lỗi (28 lỗi)\n")
    w("| Cả hai LGTM | Chỉ e0 LGTM | Chỉ e1 LGTM | Cả hai không | McNemar chính xác p |\n|---|---|---|---|---|")
    w(f"| {both} | {len(only0)} ({', '.join(only0)}) | {len(only1)} ({', '.join(only1)}) | {neither} | {mcnemar_exact(len(only0), len(only1)):.2f} |\n")
    w("## 3. Chi phí và số lượt, so cặp theo lỗi\n")
    w("Hiệu = e1 − e0 của cùng lỗi; bootstrap 10.000 lần theo lỗi; Wilcoxon chính xác. Chi phí và số lượt lấy từ dòng `Agent:` trong mô tả PR.\n")
    w("| Chỉ số | e0 | e1 | e1 − e0 | KTC 95% bootstrap | Wilcoxon p | Số lỗi |\n|---|---|---|---|---|---|---|")
    usd = lambda x: f"{x:+.4f}" if x < 0 else f"{x:.4f}"
    num = lambda x: f"{x:.2f}"
    w(cost_block(pairs, "cost_usd", usd))
    w(cost_block(pairs, "turns", num))
    clean = [p for p in pairs if not (p[1]["abnormal_run"] or p[2]["abnormal_run"])]
    w(cost_block(clean, "cost_usd", usd).replace("| cost_usd |", "| cost_usd, bỏ lỗi có lần chạy bất thường |"))
    w(cost_block(clean, "turns", num).replace("| turns |", "| turns, bỏ lỗi có lần chạy bất thường |"))
    w(f"\nTổng chi phí 56 lần chạy: {sum(r['cost_usd'] for r in rows):.2f} USD; trung bình {statistics.fmean(r['cost_usd'] for r in rows):.4f} USD/PR.\n")
    w("## 4. Nguyên nhân của 16 PR không LGTM\n")
    names = {"out_of_scope": "Sửa thêm ngoài phạm vi lỗi và bị bắt lỗi ở phần đó", "behaviour_change": "Bản sửa đổi hành vi hoặc ngữ nghĩa",
             "contract_message": "Sai thông báo so với hợp đồng Laravel", "missing_test_or_minor": "Thiếu test hồi quy hoặc vấn đề nhỏ"}
    w("| Nguyên nhân | e0 | e1 | Tổng |\n|---|---|---|---|")
    for k, v in names.items():
        g = [r for r in rows if r["reject_cause"] == k]
        w(f"| {v} | {sum(r['mode'] == 'e0' for r in g)} | {sum(r['mode'] == 'e1' for r in g)} | {len(g)} |")
    multi = [r for r in rows if r["files_changed"] > 1]
    w(f"\nPR sửa nhiều hơn 1 tệp: {len(multi)}/56, trong đó LGTM {sum(r['lgtm'] for r in multi)}. "
      f"Lần chạy bất thường (2 lượt, khoảng 6 giây, diff nhiều tệp): {sum(r['abnormal_run'] for r in rows)} "
      f"({', '.join(r['seed'] + '-' + r['mode'] for r in rows if r['abnormal_run'])}).")
    text = "\n".join(out) + "\n"
    if a.o:
        with open(a.o, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
