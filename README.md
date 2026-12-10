# tui-i18n-inventory

[![inventory](https://github.com/ZuzeTt/tui-i18n-inventory/actions/workflows/inventory.yml/badge.svg)](https://github.com/ZuzeTt/tui-i18n-inventory/actions/workflows/inventory.yml)

A nightly inventory of hardcoded user-facing strings in [opencode](https://github.com/anomalyco/opencode)'s
terminal UI (`packages/tui`), tracked across commits.

Background: [#37216 — i18n support for TUI](https://github.com/anomalyco/opencode/issues/37216).
The TUI compiles its copy into the binary, so any localization work starts with knowing
exactly what has to move. This repository keeps that number honest:

- **one-off snapshots rot.** An inventory pinned to a commit stops matching the source within days,
  because `packages/tui` changes constantly. This one re-runs daily against upstream `dev`.
- **"extracted" is measurable.** A pair is one unique `(surface, string)`. When a string moves into a
  catalog it disappears from the report, so the pair count goes down as conversion progresses —
  and `CHANGES.md` lists which strings moved.
- **it catches what a JSX text sweep misses.** 562 interpolated templates, 21 inline plural sites
  (`x === 1 ? …`), and 71 command definitions whose ids must not change.

## Latest

See [`LATEST.md`](LATEST.md) and [`CHANGES.md`](CHANGES.md).
[`metrics.json`](metrics.json) is the full run history.

## What it counts

| Dataset | Meaning |
| --- | --- |
| `unique` | distinct `(surface, string)` pairs — the headline number |
| `strings` | distinct text values, ignoring which surface they appear on |
| `occurrences` | every call site, with file, line and column |
| `templates` | interpolated template literals; `copy: true` marks the ones that read as UI text |
| `plurals` | sites branching English plurals inline |
| `commands` | keymap `title`/`description` — display text, ids and bindings unchanged |

Excluded on purpose: `storybook`, `*.fixtures.*`, `simulation/`, `devtools/`, `theme/`,
`config/v1/`, `plugin/` internals. The skip list is explicit in `extract.js`.

## Run locally

```sh
git clone --depth 1 https://github.com/anomalyco/opencode /tmp/opencode-upstream
npm ci
node extract.js /tmp/opencode-upstream/packages/tui/src latest "$(git -C /tmp/opencode-upstream rev-parse HEAD)"
node summarize.js latest - metrics.json LATEST.md CHANGES.md
```

Pass an existing previous report directory instead of `-` to get a string-level diff.
Omit the third argument of `extract.js` and the commit is recorded as empty.

## Caveats

- Deduplication is by `(surface, string)`, so one key serving several call sites is a naming
  decision, not a counting one. Use the occurrence list when a string repeats.
- Strings split around expressions (`"tokens"`, `"% used"`, `"remaining)"`) show up as fragments.
  The useful key is the whole sentence, which is a call-site change per site.
- The heuristic in `looksProse()` is deliberately conservative: it will miss copy that looks like
  an identifier and include some non-copy that looks like prose. Treat counts as a coverage signal,
  not as a spec.
- Command ids are reused with different display text (`app.exit`), so ids must stay out of the
  catalog keys.
