// Command gofl ranks suspicious locations in a Go project.
//
// One binary for both groups: "gofl crash" (group C, crash.go) and
// "gofl perf" with its stages preflight, profile, diagnostics and compute
// (group E, internal/perfcli). Flags and outputs: docs/CONTRACT.md.
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"os/signal"
	"slices"
	"strings"
	"time"

	"gofl/internal/perfcli"
	"gofl/internal/report"
)

const usage = `gofl - fault localization for Go projects

Usage:
  gofl crash       [flags]   read panic stacks from stdin or -log
  gofl perf        [flags]   compare CPU profiles at two input sizes (whole chain)
  gofl preflight   [flags]   check that the perf benchmark mode can run here
  gofl profile     [flags]   perf step 1: two profiles, run.json
  gofl compute     [flags]   perf step 2: run.json to hotspots.json
  gofl diagnostics [flags]   rebuild diagnostics.json of a perf run
  gofl version

Run "gofl <command> -h" for the flags of a command.
`

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	os.Exit(run(ctx, os.Args[1:], os.Stdin, os.Stdout, os.Stderr))
}

// run is main without os.Exit, so it can be tested.
func run(ctx context.Context, args []string, stdin io.Reader, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprint(stderr, usage)
		return 2
	}
	// The perf commands keep their own flags and exit codes (group E).
	if slices.Contains(perfcli.Commands, args[0]) {
		return perfcli.Run(ctx, args, stdout, stderr)
	}
	var err error
	switch args[0] {
	case "crash":
		err = runCrash(args[1:], stdin, stdout, stderr)
	case "help", "-h", "-help", "--help":
		fmt.Fprint(stdout, usage)
		return 0
	default:
		fmt.Fprintf(stderr, "gofl: unknown command %q\n\n%s", args[0], usage)
		return 2
	}
	switch {
	case err == nil:
		return 0
	case errors.Is(err, flag.ErrHelp):
		return 0
	case errors.Is(err, errUsage):
		return 2
	default:
		fmt.Fprintln(stderr, "gofl:", err)
		return 1
	}
}

var errUsage = errors.New("usage error")

// common holds the flags shared by every command.
type common struct {
	format  string
	out     string
	timeout time.Duration
	env     envList
}

func addCommon(fs *flag.FlagSet, c *common) {
	fs.StringVar(&c.format, "format", "md", "output format: md, json or sarif")
	fs.StringVar(&c.out, "o", "", "write output to `file` instead of stdout")
	fs.DurationVar(&c.timeout, "timeout", 5*time.Minute, "time limit for running tests or benchmarks")
	fs.Var(&c.env, "env", "extra `KEY=VALUE` for the test process (repeatable)")
}

func (c *common) validate() error {
	_, err := report.ParseFormat(c.format)
	return err
}

func parse(fs *flag.FlagSet, args []string, c *common) error {
	if err := fs.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return err
		}
		return errUsage
	}
	if err := c.validate(); err != nil {
		fmt.Fprintln(fs.Output(), "gofl:", err)
		return errUsage
	}
	return nil
}

// envList is a repeatable -env flag.
type envList []string

func (e *envList) String() string { return strings.Join(*e, ",") }

func (e *envList) Set(v string) error {
	if !strings.Contains(v, "=") {
		return fmt.Errorf("want KEY=VALUE, got %q", v)
	}
	*e = append(*e, v)
	return nil
}
