# TUI i18n inventory

Upstream commit: `87b7b9c13c5fe29f24dbd8081ad3172e3389f97e`  
Updated: 2026-12-15T23:19:54Z

| Metric | Value | vs previous run |
| --- | ---: | ---: |
| unique (surface, string) pairs | 930 | +4 |
| unique strings | 838 | +4 |
| occurrences | 1033 | +5 |
| interpolated templates | 655 | +18 |
| … of which are copy | 141 | -1 |
| inline plural sites | 24 | 0 |
| command ids | 70 | 0 |
| command definitions | 77 | 0 |

## Per surface

| Surface | Unique | Occurrences |
| --- | ---: | ---: |
| Dialog/component | 299 | 337 |
| Session view | 178 | 212 |
| Settings dialog | 74 | 74 |
| Mini | 63 | 76 |
| Diff viewer | 62 | 64 |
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
| `87b7b9c13c5fe29f24dbd8081ad3172e3389f97e` | 2026-12-15 | 930 | +4 |

## Last run vs previous commit

No previous report to diff against.

## Raw data

The full report is attached to each workflow run as the `inventory` artifact (90-day retention):
`inventory.json` (every occurrence with file, line and column), `inventory.md`, `templates.md`, `plurals.md`, `commands.md`. Run `node extract.js` locally to regenerate it for any commit.
