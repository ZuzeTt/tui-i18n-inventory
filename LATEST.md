# TUI i18n inventory

Upstream commit: `b083f86ea60060b0c450abfdef9dda78c3eb6fb7`  
Updated: 2026-12-14T19:30:10Z

| Metric | Value | vs previous run |
| --- | ---: | ---: |
| unique (surface, string) pairs | 926 | +3 |
| unique strings | 834 | +3 |
| occurrences | 1028 | +3 |
| interpolated templates | 637 | -3 |
| … of which are copy | 142 | -3 |
| inline plural sites | 24 | +1 |
| command ids | 70 | +1 |
| command definitions | 77 | +1 |

## Per surface

| Surface | Unique | Occurrences |
| --- | ---: | ---: |
| Dialog/component | 297 | 335 |
| Session view | 178 | 211 |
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
| `b083f86ea60060b0c450abfdef9dda78c3eb6fb7` | 2026-12-14 | 926 | +3 |

## Last run vs previous commit

No previous report to diff against.

## Raw data

The full report is attached to each workflow run as the `inventory` artifact (90-day retention):
`inventory.json` (every occurrence with file, line and column), `inventory.md`, `templates.md`, `plurals.md`, `commands.md`. Run `node extract.js` locally to regenerate it for any commit.
