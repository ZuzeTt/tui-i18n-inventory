// Summarize one inventory report and diff it against the previous one.
//
//   node summarize.js <report-dir> <previous-report-dir|-> <metrics.json> <LATEST.md> <CHANGES.md>
//
// A "pair" is one unique (surface, string) entry. When a string is moved into a
// catalog, its pair disappears from the report, so the pair count tracks
// conversion progress. Everything else is descriptive context.

const fs = require("fs")
const path = require("path")

const [, , dir, prevDir, metricsFile, latestFile, changesFile] = process.argv

function readReport(d) {
  const file = path.join(d, "inventory.json")
  if (!fs.existsSync(file)) throw new Error(`no inventory.json in ${d}`)
  return JSON.parse(fs.readFileSync(file, "utf8"))
}

function metrics(inv) {
  const pairs = new Set()
  const newlines = new Set()
  let occurrences = 0
  for (const s of inv.surfaces) {
    for (const entry of s.strings) {
      newlines.add(entry.text)
      pairs.add(`${s.surface}\u0000${entry.text}`)
      occurrences += entry.occurrences.length
    }
  }
  const templateCopy = inv.templates.filter((t) => t.copy).length
  return {
    unique: pairs.size,
    strings: newlines.size,
    occurrences,
    templates: inv.templates.length,
    templateCopy,
    plurals: inv.plurals.length,
    commands: new Set(inv.commands.map((c) => c.id)).size,
    commandDefs: inv.commands.length,
    surfaces: inv.surfaces.length,
    pairs,
  }
}

function bySurface(inv) {
  const out = {}
  for (const s of inv.surfaces) {
    out[s.surface] = {
      unique: s.strings.length,
      occurrences: s.strings.reduce((n, e) => n + e.occurrences.length, 0),
    }
  }
  return out
}

const inv = readReport(dir)
const m = metrics(inv)
const date = new Date().toISOString().replace(/\.\d+Z$/, "Z")

// --- history -------------------------------------------------------------
let history = []
if (fs.existsSync(metricsFile)) history = JSON.parse(fs.readFileSync(metricsFile, "utf8"))
const prev = history.length ? history[history.length - 1] : null
if (!prev || prev.commit !== inv.commit) {
  history.push({
    commit: inv.commit || "unknown",
    date,
    unique: m.unique,
    strings: m.strings,
    occurrences: m.occurrences,
    templates: m.templates,
    templateCopy: m.templateCopy,
    plurals: m.plurals,
    commands: m.commands,
    commandDefs: m.commandDefs,
    surfaces: bySurface(inv),
  })
  fs.writeFileSync(metricsFile, JSON.stringify(history, null, 2) + "\n")
}

const delta = (cur, before) => {
  if (before === null || before === undefined) return "—"
  const d = cur - before
  return d === 0 ? "0" : d > 0 ? `+${d}` : `${d}`
}

// --- diff vs previous report ---------------------------------------------
let added = []
let removed = []
let unchanged = 0
let prevCommit = ""
if (prevDir && prevDir !== "-" && fs.existsSync(path.join(prevDir, "inventory.json"))) {
  const before = metrics(readReport(prevDir))
  prevCommit = readReport(prevDir).commit || ""
  for (const p of m.pairs) {
    if (before.pairs.has(p)) unchanged++
    else added.push(p)
  }
  for (const p of before.pairs) if (!m.pairs.has(p)) removed.push(p)
}

const show = (p) => {
  const [surface, text] = p.split("\u0000")
  return `| ${surface} | ${text.replace(/\|/g, "\\|")} |`
}

// --- LATEST.md -----------------------------------------------------------
const rows = [
  ["unique (surface, string) pairs", m.unique, prev?.unique],
  ["unique strings", m.strings, prev?.strings],
  ["occurrences", m.occurrences, prev?.occurrences],
  ["interpolated templates", m.templates, prev?.templates],
  ["… of which are copy", m.templateCopy, prev?.templateCopy],
  ["inline plural sites", m.plurals, prev?.plurals],
  ["command ids", m.commands, prev?.commands],
  ["command definitions", m.commandDefs, prev?.commandDefs],
]

let md = `# TUI i18n inventory\n\n`
md += `Upstream commit: \`${inv.commit || "unknown"}\`${prevCommit ? ` (previous: \`${prevCommit}\`)` : ""}  \n`
md += `Updated: ${date}\n\n`
md += `| Metric | Value | vs previous run |\n| --- | ---: | ---: |\n`
for (const [label, cur, before] of rows) md += `| ${label} | ${cur} | ${delta(cur, before)} |\n`

md += `\n## Per surface\n\n| Surface | Unique | Occurrences |\n| --- | ---: | ---: |\n`
const surf = bySurface(inv)
for (const [name, v] of Object.entries(surf).sort((a, b) => b[1].unique - a[1].unique)) {
  md += `| ${name} | ${v.unique} | ${v.occurrences} |\n`
}

md += `\n## Conversion progress\n\n`
md += `The pair count falls when a string is extracted into a catalog. `
md += `A tick means the count went down between runs.\n\n`
md += `| Commit | Date | Pairs | Δ |\n| --- | --- | ---: | ---: |\n`
let last = null
for (const h of history.slice(-15)) {
  md += `| \`${h.commit}\` | ${h.date.slice(0, 10)} | ${h.unique} | ${last === null ? "—" : delta(h.unique, last)} |\n`
  last = h.unique
}

md += `\n## Last run vs previous commit\n\n`
if (!prevCommit) {
  md += `No previous report to diff against.\n`
} else {
  md += `- unchanged: ${unchanged}\n- added: ${added.length}\n- removed (extracted or reworded): ${removed.length}\n`
  if (removed.length) {
    md += `\n### Removed\n\n| Surface | String |\n| --- | --- |\n`
    for (const p of removed.slice(0, 200)) md += show(p) + "\n"
    if (removed.length > 200) md += `\n…and ${removed.length - 200} more (see CHANGES.md)\n`
  }
}

md += `\n## Raw data\n\n`
md += `The full report is attached to each workflow run as the \`inventory\` artifact (90-day retention):\n`
md += `\`inventory.json\` (every occurrence with file, line and column), \`inventory.md\`, `
md += `\`templates.md\`, \`plurals.md\`, \`commands.md\`. Run \`node extract.js\` locally to regenerate it for any commit.\n`
fs.writeFileSync(latestFile, md)

// --- CHANGES.md ----------------------------------------------------------
let ch = `# Changes: ${prevCommit || "?"} → ${inv.commit || "?"}\n\n`
ch += `Generated ${date}.\n\n`
ch += `- unchanged: ${unchanged}\n- added: ${added.length}\n- removed: ${removed.length}\n`
if (added.length) {
  ch += `\n## Added\n\n| Surface | String |\n| --- | --- |\n`
  for (const p of added) ch += show(p) + "\n"
}
if (removed.length) {
  ch += `\n## Removed\n\n| Surface | String |\n| --- | --- |\n`
  for (const p of removed) ch += show(p) + "\n"
}
fs.writeFileSync(changesFile, ch)

console.log(
  JSON.stringify(
    { commit: inv.commit, unique: m.unique, strings: m.strings, occurrences: m.occurrences, added: added.length, removed: removed.length },
    null,
    2,
  ),
)
