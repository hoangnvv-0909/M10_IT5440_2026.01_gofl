# gofl result tables (rebuilt from results/ by scripts/tables.py)

Layer 1 (goflsample) is for development only and is never used for go/no-go (docs/THRESHOLDS.md); layer 2 holds bugs *seeded* into a real application, not real-world bugs. The two layers are never added together, and none of these numbers is comparable to the 38 industrial bugs of paper C, which reports no Acc@k for its ranking step.

## 1. gofl crash without LLM

### Layer 1: goflsample (13 seeded crash cases, development only)

Development set: shown for completeness, not evidence for any RQ.

Cases: 13; pipeline ran to a ranked output: 100% (13/13).

| Configuration | Level | Acc@1 [95% CI] | Acc@3 [95% CI] | Acc@5 [95% CI] |
|---|---|---|---|---|
| gofl crash (no LLM) | file | 100% (13/13) [77–100] | 100% (13/13) [77–100] | 100% (13/13) [77–100] |
| gofl crash (no LLM) | func | 77% (10/13) [50–92] | 85% (11/13) [58–96] | 85% (11/13) [58–96] |
| gofl crash (no LLM) | line | 77% (10/13) [50–92] | 85% (11/13) [58–96] | 85% (11/13) [58–96] |
| baseline: first user frame | file | 100% (13/13) [77–100] | 100% (13/13) [77–100] | 100% (13/13) [77–100] |
| baseline: first user frame | func | 77% (10/13) [50–92] | 77% (10/13) [50–92] | 77% (10/13) [50–92] |
| baseline: first user frame | line | 77% (10/13) [50–92] | 77% (10/13) [50–92] | 77% (10/13) [50–92] |

- file@1 vs baseline file@1, paired by case: both hit 13, only ranking 0, only baseline 0, neither 0; exact McNemar p = 1.00.
- file@3 vs baseline file@1, paired by case: both hit 13, only ranking 0, only baseline 0, neither 0; exact McNemar p = 1.00.

### Layer 2: goflrealworld (9 seeded crash bugs W1–W9)

Evaluation set. THRESHOLDS.md asks for 10–20 cases from fix commits; this layer has 9 seeded bugs, so one case is 11 points and the +11-point gain at file@3 is a single case.

Cases: 9; pipeline ran to a ranked output: 100% (9/9).

| Configuration | Level | Acc@1 [95% CI] | Acc@3 [95% CI] | Acc@5 [95% CI] |
|---|---|---|---|---|
| gofl crash (no LLM) | file | 67% (6/9) [35–88] | 78% (7/9) [45–94] | 78% (7/9) [45–94] |
| gofl crash (no LLM) | func | 56% (5/9) [27–81] | 67% (6/9) [35–88] | 67% (6/9) [35–88] |
| gofl crash (no LLM) | line | 44% (4/9) [19–73] | 56% (5/9) [27–81] | 56% (5/9) [27–81] |
| baseline: first user frame | file | 67% (6/9) [35–88] | 67% (6/9) [35–88] | 67% (6/9) [35–88] |
| baseline: first user frame | func | 56% (5/9) [27–81] | 56% (5/9) [27–81] | 56% (5/9) [27–81] |
| baseline: first user frame | line | 44% (4/9) [19–73] | 44% (4/9) [19–73] | 44% (4/9) [19–73] |

- file@1 vs baseline file@1, paired by case: both hit 6, only ranking 0, only baseline 0, neither 3; exact McNemar p = 1.00.
- file@3 vs baseline file@1, paired by case: both hit 6, only ranking 1, only baseline 0, neither 2; exact McNemar p = 1.00. Discordant cases: ranking only W7; baseline only -.

### Exploratory: baseline "first 3 project files in frame order" (layer 2)

Defined after the numbers above were seen, so it is exploratory, not a go/no-go check. The +11-point gain at file@3 compares a 3-file list with a 1-file baseline; this baseline also returns 3 files, read straight off the representative stack (results/prompts/W*_E0.md), test files skipped.

- file@1: frame order 67% (6/9), ranking 67% (6/9).
- file@3: frame order 78% (7/9) [45–94], ranking 78% (7/9) [45–94].

| Case | frame order file@3 | ranking file@3 | first 3 project files on the stack |
|---|---|---|---|
| W1 | no | no | `internal/handler/user.go`, `internal/middleware/jwt.go`, `internal/middleware/cors.go` |
| W2 | yes | yes | `internal/utils/slug.go`, `internal/service/article.go`, `internal/handler/article.go` |
| W3 | yes | yes | `internal/handler/auth.go`, `internal/middleware/jwt.go`, `internal/middleware/cors.go` |
| W4 | yes | yes | `internal/service/tag.go`, `internal/handler/tag.go`, `internal/middleware/cors.go` |
| W5 | yes | yes | `internal/service/comment.go`, `internal/handler/comment.go`, `internal/middleware/jwt.go` |
| W6 | yes | yes | `internal/service/comment.go` |
| W7 | yes | yes | `internal/utils/must.go`, `internal/handler/comment.go`, `internal/middleware/jwt.go` |
| W8 | no | no | `internal/service/article.go`, `internal/handler/article.go`, `internal/middleware/jwt.go` |
| W9 | yes | yes | `internal/handler/article.go`, `internal/middleware/jwt.go`, `internal/app/router.go` |

## 2. Repair agent: E0 (stack only) vs E1 (stack + top 3 files)

### E0 vs E1, layer 2 (seeded bugs W1–W9)

Model: claude-sonnet-5-5. Runs: 54 (9 cases × 2 modes × 3 runs). "Fixed" = crash gone, other tests pass, test files untouched, fault function changed (automatic; patches not yet read by hand).

| Mode | Runs fixed | Cases fixed (≥ 2/3 runs) | func@1 (runs) | mean cost (USD) (SD) | mean turns (SD) | mean seconds (SD) | mean input tokens (SD) | mean output tokens (SD) |
|---|---|---|---|---|---|---|---|---|
| E0 | 100% (27/27) | 9/9 | 96% (26/27) | 0.0972 (0.0186) | 8.19 (1.96) | 33.7 (8.0) | 208,705 (64,225) | 1,607 (393) |
| E1 | 100% (27/27) | 9/9 | 100% (27/27) | 0.0963 (0.0178) | 8.00 (1.84) | 30.5 (7.2) | 197,003 (57,040) | 1,541 (362) |

Runs in which the agent's Bash/PowerShell calls were denied, so it could not run the tests itself (the external check still ran): 5/54: W1_E0_2, W1_E0_3, W1_E1_1, W6_E0_1, W7_E0_2. Run conditions were not identical across runs: a threat to validity.

Runs with func@1 wrong: W9_E0_1.json.

#### Paired by case (E1 − E0, mean of the runs of each case)

The unit is the case (n = 9), not the run, because runs of one case are not independent. "Noise" is the pooled standard deviation between runs of the same case and mode: a difference smaller than it cannot be told apart from run-to-run variation.

| Metric | E0 mean | E1 mean | E1 − E0 | bootstrap 95% CI (cases) | Wilcoxon exact p | noise (within-case SD) | |diff| / noise |
|---|---|---|---|---|---|---|---|
| cost (USD) | 0.0972 | 0.0963 | -0.0009 | [-0.0057, +0.0032] | 1.00 (n=9) | 0.0067 | 0.14 |
| turns | 8.19 | 8.00 | -0.19 | [-0.85, +0.37] | 0.81 (n=5) | 1.04 | 0.18 |
| seconds | 33.7 | 30.5 | -3.1 | [-5.2, -1.2] | 0.02 (n=9) | 4.4 | 0.72 |
| input tokens | 208,705 | 197,003 | -11,702 | [-29,051, +5,224] | 0.36 (n=9) | 30,311 | 0.39 |
| output tokens | 1,607 | 1,541 | -66 | [-191, +39] | 0.50 (n=9) | 188 | 0.35 |

These tests were not registered in docs/THRESHOLDS.md before the runs: read them as exploratory. Five metrics are tested, so a Bonferroni threshold is p < 0.01. "seconds" is wall time of the agent process and includes API latency, which varies with server load.

Fix rate: both modes fixed every run (ceiling effect), so this design cannot tell E0 and E1 apart on accuracy; harder cases, a weaker model or a lower turn budget are needed.

#### Cost per case (USD, mean of runs; min–max in brackets)

| Case | E0 | E1 | E1 − E0 |
|---|---|---|---|
| W1 | 0.1077 [0.096–0.123] | 0.1043 [0.098–0.110] | -0.0033 |
| W2 | 0.0852 [0.081–0.090] | 0.0863 [0.085–0.088] | +0.0012 |
| W3 | 0.0889 [0.081–0.100] | 0.0807 [0.079–0.083] | -0.0082 |
| W4 | 0.0801 [0.080–0.080] | 0.0816 [0.081–0.082] | +0.0015 |
| W5 | 0.0935 [0.086–0.100] | 0.0939 [0.089–0.097] | +0.0004 |
| W6 | 0.0758 [0.072–0.079] | 0.0825 [0.079–0.088] | +0.0067 |
| W7 | 0.0985 [0.094–0.106] | 0.1014 [0.095–0.107] | +0.0029 |
| W8 | 0.1321 [0.128–0.139] | 0.1389 [0.136–0.143] | +0.0068 |
| W9 | 0.1128 [0.096–0.125] | 0.0966 [0.095–0.099] | -0.0162 |

### Pilot on layer 1 (not pooled with the numbers above)

| Run | Model | Fixed | func@1 | cost (USD) | turns |
|---|---|---|---|---|---|
| C2_E0_1 | claude-opus-5-5 | True | True | 0.1776 | 9 |
| C2_E1_1 | claude-opus-5-5 | True | True | 0.1620 | 8 |
| C9_E0_1 | claude-opus-5-5 | True | True | 0.2474 | 12 |
| C9_E1_1 | claude-opus-5-5 | True | True | 0.2408 | 11 |

## 3. gofl perf

### gofl perf on WP1–WP8

Answer key: bugs.json; a case is hit at k when at least 2 of 3 runs hit ("hot" = among the first k hotspots, "path" = on a critical path to them). Threshold (docs/THRESHOLDS.md, written before measuring): hotspot function Acc@5 >= 50%.

| Case | Origin | Fault function | ran | hot@1 | hot@5 | path@5 | top-1 stability | most common top-1 |
|---|---|---|---|---|---|---|---|---|
| WP1 | seeded | `NormalizeTags` | 3/3 | no | no | yes | 67% | `slices.Index[go.shape.[]string,go.shape.string]` |
| WP2 | upstream | `GenerateSlug` | 3/3 | no | no | yes | 100% | `regexp/syntax.ranges.Less` |
| WP3 | upstream | `ArticleService.GetArticles` | 3/3 | no | no | yes | 33% | `regexp/syntax.ranges.Less` |
| WP4 | seeded | `UserRepository.GetByUsername` | 3/3 | no | no | yes | 100% | `modernc.org/sqlite/lib._sqlite3VdbeExec` |
| WP5 | seeded | `TagRepository.GetPopularTags` | 3/3 | no | no | yes | 67% | `modernc.org/sqlite/lib._sqlite3VdbeExec` |
| WP6 | seeded | `ArticleService.GetArticlesFeed` | 3/3 | no | no | yes | 67% | `modernc.org/sqlite/lib._sqlite3VdbeExec` |
| WP7 | seeded | `StripTags` | 0/3 | no | no | no | 100% | `None` |
| WP8 | seeded | `HashPassword` | 3/3 | no | no | yes | 100% | `golang.org/x/crypto/blowfish.encryptBlock` |

| Measure | Acc@1 | Acc@3 | Acc@5 |
|---|---|---|---|
| hotspot function | 0% (0/8) | 0% (0/8) | 0% (0/8) |
| function on a critical path | 88% (7/8) | 88% (7/8) | 88% (7/8) |

Threshold hotspot function Acc@5 >= 50%: **not met** (0/8). WP2 and WP3 are upstream inefficiencies, the rest are seeded; with 8 cases one case is 12 points.


Conditions of this run (which cases ran, what the machine could not download, the earlier round 0): `results/perf_realworld/NOTE.md`.

