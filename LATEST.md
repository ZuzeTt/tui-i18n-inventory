# TUI i18n inventory

Upstream commit: `8610528310d1033fefdaa2a27bd6b7443680229b`  
Updated: 2026-12-31T11:09:50Z

| Metric | Value | vs previous run |
| --- | ---: | ---: |
| unique (surface, string) pairs | 956 | +12 |
| unique strings | 861 | +11 |
| occurrences | 1062 | +13 |
| interpolated templates | 682 | +1 |
| … of which are copy | 144 | +1 |
| inline plural sites | 24 | 0 |
| command ids | 72 | 0 |
| command definitions | 80 | 0 |

## Per surface

| Surface | Unique | Occurrences |
| --- | ---: | ---: |
| Dialog/component | 312 | 352 |
| Session view | 183 | 217 |
| Settings dialog | 74 | 74 |
| Mini | 63 | 76 |
| Diff viewer | 62 | 64 |
| System | 62 | 66 |
| Shared dialog | 59 | 66 |
| Command registry | 49 | 50 |
| Composer (session) | 27 | 28 |
| Composer plugin · goal | 12 | 12 |
| Composer plugin · btw | 9 | 11 |
| Sidebar plugin · mcp | 7 | 7 |
| System · stats | 7 | 7 |
| Home screen | 6 | 6 |
| Sidebar plugin · context | 5 | 5 |
| Sidebar plugin · footer | 4 | 4 |
| Composer plugin · footer | 3 | 3 |
| System · plugins | 3 | 5 |
| Sidebar plugin · limit | 2 | 2 |
| Sidebar plugin · todo | 2 | 2 |
| Composer plugin · btw-threads | 2 | 2 |
| System · stats-data | 2 | 2 |
| System · notifications | 1 | 1 |

## Conversion progress

The pair count falls when a string is extracted into a catalog. A tick means the count went down between runs.

| Commit | Date | Pairs | Δ |
| --- | --- | ---: | ---: |
| `fead71077ddd264ac396a46078ce43313c7ddc6f` | 2026-12-17 | 930 | — |
| `8a15345b62f6835851b24a97665c5d17a2cd584d` | 2026-12-18 | 930 | 0 |
| `b7600c4ea139d1081ed2ecc5a22a5d0b9755e4f9` | 2026-12-19 | 930 | 0 |
| `925b042095baf27a67111522656bcb6a6e6865f6` | 2026-12-20 | 930 | 0 |
| `c48422cab9d3c018a274ff31ec1d6ab786f60927` | 2026-12-21 | 930 | 0 |
| `96ca123f6bef3572aeb723b63a512eb772f99c93` | 2026-12-22 | 930 | 0 |
| `a258b4aceb3fbf8db1320445545d0a7ebd911a4b` | 2026-12-23 | 930 | 0 |
| `e654298e91eaaa9c7f85722807dbd5a3b9f2ac2d` | 2026-12-24 | 930 | 0 |
| `371df757f506a14f817f5ff2ebb46105b1ab7d3d` | 2026-12-25 | 930 | 0 |
| `d269e018b63f88a500da36ce01fa4a122088e4e6` | 2026-12-26 | 930 | 0 |
| `e80852923c7100e0f845af60b4cbf7845d042dd8` | 2026-12-27 | 932 | +2 |
| `cf6bfbec0186e4b57db2475bb3fc27cb890477e1` | 2026-12-28 | 937 | +5 |
| `6a9f2e229eab04fd25035db2f973cf59d4f80dbc` | 2026-12-29 | 944 | +7 |
| `b2341e803bb07db31d87a351d131602e20e38488` | 2026-12-30 | 944 | 0 |
| `8610528310d1033fefdaa2a27bd6b7443680229b` | 2026-12-31 | 956 | +12 |

## Last run vs previous commit

No previous report to diff against.

## Raw data

The full report is attached to each workflow run as the `inventory` artifact (90-day retention):
`inventory.json` (every occurrence with file, line and column), `inventory.md`, `templates.md`, `plurals.md`, `commands.md`. Run `node extract.js` locally to regenerate it for any commit.
