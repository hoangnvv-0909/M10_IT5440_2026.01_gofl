# gofl

Fault localization for Go projects, based on two papers:

| Command | Paper | Group |
|---|---|---|
| `gofl crash` | Integrating Crash Report Mining and LLMs for Bug Localization and Repair (C) | C |
| `gofl perf` | EffiHolmes: Differential Profiling-Guided ... Fix Localization (E) | E |

SemLoc (`gofl sem`) is an optional branch, not in v0.1.
Start with `START_HERE.md`. Plan: `../ke_hoach_3_nhom_fault_localization.tex`.

## Status

`gofl crash` (paper C) is implemented end to end: `crashsig`, `crashrank`,
`logprofile`, `llm`, `runner`, SARIF output, the pipeline library
`internal/crashflow` and the benchmark runner `cmd/goflbench`.

`gofl perf` (paper E) is implemented end to end in the same binary: group E's
run package (formerly the separate module `plan_efficency/gofl-run/src`) was
merged into this module in 12/2026. Its commands live in `internal/perfcli`
and use `benchrun`, `diffprof`, `pprofread`, `perfreport`, `diag`, `preflight`.
Not measured yet: `gofl perf` on the seeded perf bugs WP1-WP8 of
`testdata/goflrealworld` (threshold func Acc@5 >= 50%, `docs/THRESHOLDS.md`).

```sh
# crash from a pipe, a log file, or by running the tests
go test ./crash -run TestNth 2>&1 | gofl crash -dir testdata/goflsample
gofl crash -dir testdata/goflrealworld -log testdata/goflrealworld/stacks/server_crash.log
gofl crash -dir testdata/goflsample -test ./crash -run '^TestNth$' -format sarif

# optional LLM triage (off by default; the exact prompt is printed to stderr first)
GOFL_LLM_MODEL=llama3 gofl crash -llm local -llm-dry-run   # show, send nothing
GOFL_LLM_MODEL=llama3 gofl crash -llm local
GOFL_LLM_PROVIDER=anthropic ANTHROPIC_API_KEY=... gofl crash -llm api -llm-dry-run

# measure Acc@k against bugs.json, with the baseline "first user frame"
go run ./cmd/goflbench -dir testdata/goflsample
go run ./cmd/goflbench -dir testdata/goflrealworld
# LLM layer: the four prompt configurations of paper C; "-llm fake" runs the whole path offline.
# "// BUG:" answer tags are removed from the source before prompting.
go run ./cmd/goflbench -dir testdata/goflsample -llm fake -configs all
GOFL_LLM_PROVIDER=anthropic go run ./cmd/goflbench -dir testdata/goflrealworld -llm api -configs all -price-in 4 -price-out 20 -json out.json

# perf: two CPU profiles given, or a benchmark run at two sizes
gofl perf -base testdata/profiles/dedup_base.pprof -scaled testdata/profiles/dedup_scaled.pprof
gofl perf -dir testdata/sample -pkg ./slow -bench BenchmarkDedup -sizes 100,2000

# rebuild every table of results/ without calling a model (needs only Python 3)
python scripts/tables.py
```

## Layout

| Path | Owner | What |
|---|---|---|
| `cmd/gofl` | TV1 | CLI: `gofl crash` (`crash.go`); the perf commands are handed to `internal/perfcli` |
| `internal/finding` | TV1 | Shared result type (contract). `testdata/example.json` is the JSON the extension develops against |
| `internal/report` | TV1 | JSON, Markdown, SARIF output |
| `internal/crashsig` | C | Parse and normalise Go panic stacks |
| `internal/crashrank` | C | Group crashes (4 levels), rank files (IAD x IBF x FF) |
| `internal/llm` | C | Optional LLM triage, off by default |
| `internal/crashflow` | C | The whole `gofl crash` pipeline as a library (used by the CLI and the benchmark) |
| `internal/bench` | C | Acc@k against `bugs.json`, baseline, LLM 3-of-5 rule; `cmd/goflbench` is its command line |
| `internal/logprofile` | C | Plugin point for log formats |
| `internal/runner` | C | Execution harness for `go test -json`, timeout (used by `gofl crash`, `goflbench`, `goflagent`) |
| `internal/perfcli` | E | `gofl perf`, `preflight`, `profile`, `compute`, `diagnostics` |
| `internal/benchrun`, `goenv`, `proc`, `config`, `preflight` | E | Run the benchmark at two sizes with `-cpuprofile`; `gofl.yaml` (`gofl.example.yaml`) |
| `internal/diffprof`, `pprofread`, `pprofcheck` | E | Differential profiling (Compute: delta-self, NDC; Paths) on pprof files |
| `internal/contract`, `diag`, `perfreport` | E | Output files of `gofl perf` (`run.json`, `hotspots.json`, `diagnostics.json`, `report/`) |
| `../../extension` | C | VS Code extension (see its README) |
| `internal/benchcheck` | TV1 | Test that keeps `bugs.json` consistent with the `BUG:` tags in the sample |
| `testdata/goflsample` | TV1 | Sample project with 20 seeded bugs (C1-C13, P1-P3, S1-S4) and answers in `bugs.json` |
| `testdata/goflrealworld` | TV1 | Forked RealWorld backend (handler, service, repository, SQLite) with 9 seeded crash bugs (W1-W9), 8 perf bugs (WP1-WP8), a bulk data seeder and real server crash logs; see its `README.md` and `NOTICE.md` |
| `testdata/sample`, `broken`, `profiles`, `contract`, `benchmarks` | E | Modules and profiles for the perf tests |
| `scripts/build.go` | E | Build gofl for 6 OS/arch into `bin/` |
| `scripts/tables.py` | C | Rebuild the result tables (Acc@k with Wilson CI, E0/E1 paired by case) from `results/` |
| `docs/` | TV1 | `CONTRACT.md` (interfaces, flags, decisions), `THRESHOLDS.md` (go/no-go), `DECISIONS.md` (open items for the group) |

## Build and test

```sh
go build ./cmd/gofl     # Go 1.26 or newer
go vet ./...
go test ./...           # -short skips the perf tests that run go test themselves
```

`go test ./...` skips `testdata/`, so the intentionally failing tests of
`goflsample` and `goflrealworld` do not break CI. To run them, `cd` into the
sample directory first.

## Rules

- Contract packages (`finding`, `report`, CLI flags, exported types of every
  package) change only through TV1: see `docs/CONTRACT.md` section 6.
- Work only inside the directories you own (table above). Two people editing
  the same file in separate copies cannot be merged safely.
- The module path `gofl` in `go.mod` is a placeholder. It works as is; change it
  only if the project is later published, and then in one step for all imports.
- `.github/` (CI, CODEOWNERS) only matters if the project is later put on a git
  host. Ignore it for now; run the checks locally (see START_HERE.md).
