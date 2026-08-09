# Dream Token Intelligence

Dream's memory and context-capsule architecture is intended to reduce repeated context while preserving the information needed for the current task.

## Important: estimate first, prove later

Dream must not advertise estimated token reduction as measured fact.

`dream tokens estimate` performs a **pre-assessment**. It compares:

- **Without Dream (naive baseline):** all eligible project text loaded as context.
- **With Dream:** the persistent Dream context capsule plus a task-type file budget.

This is useful for sizing the opportunity, but it is **not a claim about the actual context behavior of Codex, Claude Code, Cursor, or another coding agent**, because those tools may already use their own indexing, caching, or retrieval systems.

The current heuristic uses roughly `1 token ≈ 4 UTF-8 characters`. Real tokenizers vary by model and content.

## Colored pre-assessment graph

![Dream token context pre-assessment](docs/token-savings-preassessment.svg)

Current Dream-source verification example:

- Without Dream: **17,964 estimated tokens**
- With Dream: **7,931 estimated tokens**
- Potential reduction: **10,033 estimated tokens / 55.9%**

> **PRE-ASSESSMENT ONLY:** these figures are heuristic estimates from the current Dream source tree, not measured provider usage or a product-performance claim.

The CLI also renders a terminal-friendly bar comparison:

```text
Token context

Without Dream  ██████████████████████████████  naive full-project baseline
With Dream     █████████████                  capsule + relevant task files
               └──────────────────────────────
               lower repeated context is the goal
```

Run:

```bash
dream tokens estimate
dream tokens estimate --type visual
dream tokens estimate --type architecture --json
```

The output always labels itself **PRE-ASSESSMENT ONLY**.

## Collect real A/B data

As soon as we can run matched tasks, record the provider-reported token usage:

```bash
dream tokens record \
  --without 120000 \
  --with 24000 \
  --label landing-page-test-01 \
  --provider openai \
  --model your-model \
  --type visual
```

Then:

```bash
dream tokens report
dream tokens report --json
```

Example measured report shape:

```text
Dream Token Measurement Report

Tests:         3
Without Dream ██████████████████████████████ 110,000 avg. tokens
With Dream    ██████                         22,000 avg. tokens

Average saved: 88,000 tokens (80.0%)
Source: measured values entered from matched A/B tests.
```

## Testing discipline

For a result to count as a meaningful A/B comparison:

1. Use the same repository snapshot.
2. Use the same task description and acceptance criteria.
3. Prefer the same model/provider and similar settings.
4. Measure provider-reported input/context tokens when available.
5. Record retries separately rather than hiding them.
6. Record whether the task actually passed tests and met the user's intent.
7. Compare quality as well as tokens — lower tokens are not valuable if correctness falls.

Over time, Dream should automatically capture usage from supported execution adapters and replace manual records with verified telemetry.
