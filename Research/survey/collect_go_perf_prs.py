#!/usr/bin/env python3
"""Collect merged Go pull requests about performance from GitHub, with the exact
query and date recorded, into Research/survey/go_perf_prs.csv.

    export GITHUB_TOKEN=<a personal token with public read access>
    python Research/survey/collect_go_perf_prs.py                 # default queries
    python Research/survey/collect_go_perf_prs.py -since 2022-01-01

Standard library only. The GitHub search API returns at most 1,000 results per
query and allows about 30 requests a minute with a token; the script pages and
waits accordingly. Each row records which query found it, so the list can be
reproduced and filtered by hand (e.g. dropping PRs that only touch tests).
"""
import argparse
import csv
import datetime
import json
import os
import sys
import time
import urllib.parse
import urllib.request

QUERIES = [
    'is:pr is:merged language:Go "performance" in:title',
    'is:pr is:merged language:Go "perf:" in:title',
    'is:pr is:merged language:Go "speed up" in:title',
    'is:pr is:merged language:Go "optimize" in:title',
    'is:pr is:merged language:Go "quadratic" in:title,body',
    'is:pr is:merged language:Go "allocations" "benchmark" in:body',
]


def search(q, token, page):
    url = "https://api.github.com/search/issues?" + urllib.parse.urlencode(
        {"q": q, "per_page": 100, "page": page, "sort": "created", "order": "desc"})
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json",
                                               "Authorization": f"Bearer {token}",
                                               "User-Agent": "gofl-survey"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-since", default="2020-01-01", help="only PRs created on or after this date")
    ap.add_argument("-max-pages", type=int, default=3, help="pages of 100 per query (GitHub caps at 10)")
    ap.add_argument("-o", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "go_perf_prs.csv"))
    a = ap.parse_args()
    token = os.environ.get("GITHUB_TOKEN")
    if not token:
        sys.exit("set GITHUB_TOKEN")
    today = datetime.date.today().isoformat()
    seen, rows = set(), []
    for q in QUERIES:
        full = f"{q} created:>={a.since}"
        for page in range(1, a.max_pages + 1):
            d = search(full, token, page)
            items = d.get("items", [])
            for it in items:
                if it["html_url"] in seen:
                    continue
                seen.add(it["html_url"])
                repo = it["repository_url"].split("/repos/", 1)[1]
                rows.append({"url": it["html_url"], "repo": repo, "title": it["title"],
                             "created": it["created_at"][:10], "query": full, "collected": today,
                             "pattern": "", "kept": ""})
            print(f"{full!r} page {page}: {len(items)} items (total {d.get('total_count')})", file=sys.stderr)
            if len(items) < 100:
                break
            time.sleep(2.5)
        time.sleep(2.5)
    with open(a.o, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["url"])
        w.writeheader()
        w.writerows(rows)
    print(f"wrote {len(rows)} PRs to {a.o}; fill 'pattern' (1-8, Research/survey/patterns.md) and 'kept' (yes/no) by hand",
          file=sys.stderr)


if __name__ == "__main__":
    main()
