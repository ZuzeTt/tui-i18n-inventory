# TUI i18n inventory

Upstream commit: `abe58486108b6112f0089965a1e696ce82ae693f`  
Updated: 2026-12-13T17:55:19Z

| Metric | Value | vs previous run |
| --- | ---: | ---: |
| unique (surface, string) pairs | 923 | 0 |
| unique strings | 831 | 0 |
| occurrences | 1025 | 0 |
| interpolated templates | 640 | 0 |
| … of which are copy | 145 | 0 |
| inline plural sites | 23 | 0 |
| command ids | 69 | 0 |
| command definitions | 76 | 0 |

## Per surface

| Surface | Unique | Occurrences |
| --- | ---: | ---: |
| Dialog/component | 295 | 333 |
| Session view | 177 | 210 |
| Settings dialog | 74 | 74 |
| Diff viewer | 62 | 64 |
| Mini | 61 | 74 |
| System | 60 | 64 |
| Shared dialog | 59 | 66 |
| Command registry | 49 | 50 |
| Composer (session) | 28 | 29 |
| Composer plugin · goal | 12 | 12 |
| Sidebar plugin · mcp | 7 | 7 |
| Composer plugin · btw | 7 | 8 |
| System · stats | 7 | 7 |
| Sidebar plugin · context | 4 | 4 |
| Sidebar plugin · footer | 4 | 4 |
| Home screen | 4 | 4 |
| Composer plugin · footer | 3 | 3 |
| System · plugins | 3 | 5 |
| Sidebar plugin · limit | 2 | 2 |
| Sidebar plugin · todo | 2 | 2 |
| System · stats-data | 2 | 2 |
| System · notifications | 1 | 1 |

## Conversion progress

The pair count falls when a string is extracted into a catalog. A tick means the count went down between runs.

| Commit | Date | Pairs | Δ |
| --- | --- | ---: | ---: |
| `1f95d087a6eea968c4a8600d30c950bb3105b783` | 2026-12-10 | 921 | — |
| `6498423965ea362eb36fd79be710119194095739` | 2026-12-11 | 922 | +1 |
| `b4b1e53ba13fa24c4c24ce63146ff8657c0f8bf3` | 2026-12-12 | 923 | +1 |
| `abe58486108b6112f0089965a1e696ce82ae693f` | 2026-12-13 | 923 | 0 |

## Last run vs previous commit

No previous report to diff against.

## Raw data

The full report is attached to each workflow run as the `inventory` artifact (90-day retention):
`inventory.json` (every occurrence with file, line and column), `inventory.md`, `templates.md`, `plurals.md`, `commands.md`. Run `node extract.js` locally to regenerate it for any commit.
