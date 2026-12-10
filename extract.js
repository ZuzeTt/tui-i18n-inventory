// Inventory of hardcoded TUI strings.
//
//   node extract.js <packages/tui/src> <out-dir> [commit]
//
// Outputs: inventory.json, inventory.md, templates.md, plurals.md, commands.md
//
// Unlike the first pass this keeps *every* occurrence, includes strings up to
// 400 chars (flagged as `long`), and exports template literals and plural
// sites as separate datasets so converted call sites can be tracked.

const fs = require("fs")
const path = require("path")
const parser = require("@babel/parser")

const ROOT = process.argv[2] || "."
const OUT = process.argv[3] || "."
const COMMIT = process.argv[4] || ""

const MAX_LENGTH = 400
const LONG_AT = 140

const ATTRS = new Set([
  "title",
  "label",
  "message",
  "description",
  "placeholder",
  "heading",
  "empty",
  "confirm",
  "cancel",
  "hint",
  "alt",
  "searchPlaceholder",
  "placeholderText",
  "summary",
  "tooltip",
  "caption",
])

const PROP_NAMES = new Set([
  "title",
  "label",
  "message",
  "description",
  "placeholder",
  "heading",
  "empty",
  "confirm",
  "cancel",
  "hint",
  "summary",
])

const SKIP = [
  /storybook/,
  /\.fixtures\./,
  /^simulation\//,
  /^devtools\//,
  /spinner/,
  /^theme\//,

  /^config\/v1\//,
  /^merman/,
  /^mini\/demo/,
  /^mini\/runtime/,
  /^mini\/catalog/,
  /^plugin\//,
  /^render-context/,
  /^mount-budget/,
]

const ORDER = [
  "Session view",
  "Session view · grouping",
  "Composer (session)",
  "Prompt input",
  "Mini",
  "Diff viewer",
  "Sidebar plugin · context",
  "Sidebar plugin · limit",
  "Sidebar plugin · mcp",
  "Sidebar plugin · todo",
  "Sidebar plugin · footer",
  "Home screen",
  "Composer plugin · btw",
  "Composer plugin · goal",
  "Composer plugin · footer",
  "Dialog/component",
  "Shared dialog",
  "Command registry",
  "Settings dialog",
  "System",
]

function surfaceOf(rel) {
  const parts = rel.split("/")
  const dir = parts.slice(0, -1).join("/")
  const name = parts[parts.length - 1].replace(/\.tsx?$/, "")

  if (rel === "app.tsx") return "Command registry"
  if (dir.startsWith("feature-plugins/sidebar")) return `Sidebar plugin · ${name}`
  if (dir.startsWith("feature-plugins/prompt")) return `Composer plugin · ${name}`
  if (dir.startsWith("feature-plugins/home")) return "Home screen"
  if (rel.includes("diff-viewer")) return "Diff viewer"
  if (dir.startsWith("feature-plugins/system")) return `System · ${name}`
  if (dir.startsWith("routes/session/composer")) return "Composer (session)"
  if (dir.startsWith("routes/session/grouping")) return "Session view · grouping"
  if (dir.startsWith("routes/session")) return "Session view"
  if (dir === "routes") return "Home screen"
  if (dir === "component") return "Dialog/component"
  if (dir === "ui") return "Shared dialog"
  if (dir.startsWith("mini")) return "Mini"
  if (dir === "prompt") return "Prompt input"
  if (dir === "config") return "Settings dialog"
  return "System"
}

function looksProse(value, kind) {
  const s = value.trim()
  if (s.length < 2 || s.length > MAX_LENGTH) return false
  if (!/[A-Za-z]/.test(s)) return false
  if (kind !== "jsx" && /^[a-z][a-zA-Z0-9_.\-/]*$/.test(s)) return false
  if (/^(https?:|\/|\.\/|~\/)/.test(s)) return false
  if (/^(#|rgb|hsl)/i.test(s)) return false
  if (/^[\d\s.,%:+\-]+$/.test(s)) return false
  if (/^(ctrl|alt|shift|meta|super|cmd|leader)(\+|$)/i.test(s)) return false
  if (/^[{}[\]();<>=+\-*/|&!?:.]+$/.test(s)) return false
  if (s.includes("=>")) return false
  if (/^\w+\.\w+/.test(s) && !/\s/.test(s)) return false
  return /[a-z]{2,}/i.test(s) && (kind === "jsx" || /\s/.test(s) || /^[A-Z]/.test(s))
}

function walk(node, cb, parents = []) {
  if (!node || typeof node !== "object") return
  if (Array.isArray(node)) {
    for (const item of node) walk(item, cb, parents)
    return
  }
  cb(node, parents)
  for (const key of Object.keys(node)) {
    if (key === "loc" || key === "leadingComments" || key === "trailingComments") continue
    walk(node[key], cb, [...parents, node])
  }
}

const files = []
function collect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) collect(full)
    else if (/\.(tsx|ts)$/.test(entry.name)) files.push(full)
  }
}
collect(ROOT)

const strings = new Map() // text -> { text, long, occurrences[] }
const templates = []
const plurals = []
const commands = []

function addOccurrence(text, rel, line, column, kind) {
  if (!strings.has(text)) strings.set(text, { text, long: text.length > LONG_AT, occurrences: [] })
  strings.get(text).occurrences.push({ file: `packages/tui/src/${rel}`, line, column, kind, surface: surfaceOf(rel) })
}

for (const file of files) {
  const rel = file.replace(/^.*?packages\/tui\/src\//, "")
  if (SKIP.some((pattern) => pattern.test(rel))) continue

  const code = fs.readFileSync(file, "utf8")
  let ast
  try {
    ast = parser.parse(code, { sourceType: "module", plugins: ["jsx", "typescript"], errorRecovery: true })
  } catch {
    continue
  }

  walk(ast, (node) => {
    // Commands: keep id separate from display text.
    if (node.type === "ObjectExpression") {
      const props = new Map()
      for (const property of node.properties ?? []) {
        if (property.type !== "ObjectProperty") continue
        const name = property.key?.name ?? property.key?.value
        if (typeof name === "string") props.set(name, property.value)
      }
      const id = props.get("id")
      if (id?.type === "StringLiteral") {
        const title = props.get("title")
        const description = props.get("description")
        const slash = props.get("slash")
        const entry = {
          id: id.value,
          title: title?.type === "StringLiteral" ? title.value : undefined,
          description: description?.type === "StringLiteral" ? description.value : undefined,
          slash:
            slash?.type === "ObjectExpression"
              ? slash.properties?.find((p) => (p.key?.name ?? p.key?.value) === "name")?.value?.value
              : undefined,
          file: `packages/tui/src/${rel}`,
          line: node.loc?.start?.line ?? 0,
        }
        // Keymap command definitions carry a handler (or a binding/slash form);
        // other objects with an id and title are not command metadata.
        const isCommand = ["run", "bind", "slash", "commands"].some((key) => props.has(key))
        if (isCommand && (entry.title || entry.description)) commands.push(entry)
      }
    }

    // Plural sites: `count === 1 ? "step" : "steps"`.
    if (node.type === "ConditionalExpression") {
      const test = node.test
      let countExpr
      let inverted = false
      if (test?.type === "BinaryExpression" && (test.operator === "===" || test.operator === "==")) {
        if (test.right?.type === "NumericLiteral" && test.right.value === 1) countExpr = test.left
        else if (test.left?.type === "NumericLiteral" && test.left.value === 1) countExpr = test.right
      }
      if (countExpr) {
        const one = literalText(node.consequent)
        const other = literalText(node.alternate)
        if (one !== undefined || other !== undefined) {
          const a = one ?? ""
          const b = other ?? ""
          const suffix = (a.length <= 3 && b.startsWith(a)) || (b.length <= 3 && a.startsWith(b))
          plurals.push({
            file: `packages/tui/src/${rel}`,
            line: node.loc?.start?.line ?? 0,
            test: code.slice(countExpr.start, countExpr.end).trim(),
            inverted,
            suffix,
            one: a,
            other: b,
          })
        }
      }
    }

    // Interpolated templates.
    if (node.type === "TemplateLiteral" && node.expressions.length > 0) {
      let text = ""
      node.quasis.forEach((quasi, index) => {
        text += quasi.value.cooked ?? ""
        if (index < node.expressions.length) text += `{${index}}`
      })
      const placeholders = node.expressions.map((expression) => code.slice(expression.start, expression.end).trim().slice(0, 80))
      const plain = node.quasis.map((quasi) => quasi.value.cooked ?? "").join(" ")
      const copy =
        /^[A-Za-z][A-Za-z0-9 ,.:;!?()%/–—-]*$/.test(plain.trim()) &&
        /[A-Za-z]{3,}/.test(plain) &&
        plain.trim().length >= 6 &&
        plain.trim().split(/\s+/).length >= 2
      templates.push({
        file: `packages/tui/src/${rel}`,
        line: node.loc?.start?.line ?? 0,
        text: text.trim(),
        placeholders,
        copy,
      })
    }

    // Rendered copy.
    let value
    let kind
    if (node.type === "JSXText") {
      value = node.value
      kind = "jsx"
    } else if (node.type === "JSXAttribute" && node.value?.type === "StringLiteral") {
      const name = node.name?.name
      if (!ATTRS.has(name)) return
      value = node.value.value
      kind = `attr:${name}`
    } else if (node.type === "ObjectProperty" && node.value?.type === "StringLiteral") {
      const name = node.key?.name ?? node.key?.value
      if (!PROP_NAMES.has(name)) return
      value = node.value.value
      kind = `prop:${name}`
    } else {
      return
    }

    const text = String(value ?? "").replace(/\s+/g, " ").trim()
    if (!looksProse(text, kind)) return
    addOccurrence(text, rel, node.loc?.start?.line ?? 0, node.loc?.start?.column ?? 0, kind)
  })
}

function literalText(node) {
  if (!node) return undefined
  if (node.type === "StringLiteral") return node.value
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) return node.quasis.map((q) => q.value.cooked ?? "").join("")
  return undefined
}

// Group by surface, keeping every occurrence.
const groups = new Map()
for (const entry of strings.values()) {
  for (const occurrence of entry.occurrences) {
    if (!groups.has(occurrence.surface)) groups.set(occurrence.surface, new Map())
    const bucket = groups.get(occurrence.surface)
    if (!bucket.has(entry.text)) bucket.set(entry.text, { text: entry.text, long: entry.long, occurrences: [] })
    bucket.get(entry.text).occurrences.push(occurrence)
  }
}

const rank = (surface) => {
  const index = ORDER.findIndex((prefix) => surface === prefix || surface.startsWith(prefix))
  return index === -1 ? ORDER.length : index
}

const surfaces = [...groups.entries()]
  .map(([surface, bucket]) => {
    const list = [...bucket.values()]
      .map((item) => ({
        text: item.text,
        long: item.long,
        occurrences: item.occurrences.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line),
      }))
      .sort((a, b) => a.text.localeCompare(b.text))
    return {
      surface,
      unique: list.length,
      occurrences: list.reduce((sum, item) => sum + item.occurrences.length, 0),
      strings: list,
    }
  })
  .sort((a, b) => rank(a.surface) - rank(b.surface) || b.unique - a.unique || a.surface.localeCompare(b.surface))

const unique = strings.size
const occurrences = [...strings.values()].reduce((sum, entry) => sum + entry.occurrences.length, 0)

const data = {
  commit: COMMIT,
  unique,
  occurrences,
  surfaces,
  templates,
  plurals,
  commands,
}

fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, "inventory.json"), JSON.stringify(data, null, 2))

const md = []
md.push(`# TUI strings inventory`)
md.push(``)
md.push(`Source: \`packages/tui/src\` at \`${COMMIT}\`.`)
md.push(``)
md.push(`- ${unique} unique strings, ${occurrences} occurrences (every call site is listed)`)
md.push(`- ${templates.length} interpolated templates (${templates.filter((t) => t.copy).length} look like copy)`)
md.push(`- ${plurals.length} plural sites`)
md.push(`- ${commands.length} command definitions with an id and display text`)
md.push(``)
md.push(`| Surface | Unique strings | Occurrences |`)
md.push(`| --- | --- | --- |`)
for (const group of surfaces) md.push(`| ${group.surface} | ${group.unique} | ${group.occurrences} |`)
md.push(``)
for (const group of surfaces) {
  md.push(`## ${group.surface} (${group.unique} strings / ${group.occurrences} occurrences)`)
  md.push(``)
  for (const item of group.strings) {
    const where = item.occurrences.map((o) => `\`${o.file}:${o.line}\``).join(", ")
    md.push(`- ${item.long ? "**[long]** " : ""}\`${item.text.replace(/`/g, "'")}\` — ${where}`)
  }
  md.push(``)
}
fs.writeFileSync(path.join(OUT, "inventory.md"), md.join("\n"))

const tmd = [`# Interpolated templates`, ``, `Source: \`packages/tui/src\` at \`${COMMIT}\`.`, ``]
tmd.push(`| Template | Placeholders | Location | Copy |`)
tmd.push(`| --- | --- | --- | --- |`)
for (const item of templates.sort((a, b) => Number(b.copy) - Number(a.copy) || a.text.localeCompare(b.text))) {
  const text = item.text.replace(/\|/g, "\\|").replace(/`/g, "'")
  const holes = item.placeholders.map((p) => `\`${p.replace(/\|/g, "\\|")}\``).join(", ")
  tmd.push(`| \`${text}\` | ${holes} | \`${item.file}:${item.line}\` | ${item.copy ? "yes" : ""} |`)
}
fs.writeFileSync(path.join(OUT, "templates.md"), tmd.join("\n"))

const pmd = [`# Plural sites`, ``, `Source: \`packages/tui/src\` at \`${COMMIT}\`.`, ``]
pmd.push(`| Location | Count | One | Other | Kind |`)
pmd.push(`| --- | --- | --- | --- | --- |`)
for (const item of plurals) {
  pmd.push(
    `| \`${item.file}:${item.line}\` | \`${item.test.replace(/\|/g, "\\|")}\` | \`${item.one}\` | \`${item.other}\` | ${item.suffix ? "suffix" : "word"} |`,
  )
}
fs.writeFileSync(path.join(OUT, "plurals.md"), pmd.join("\n"))

const cmd = [`# Command definitions`, ``, `Source: \`packages/tui/src\` at \`${COMMIT}\`.`, ``]
cmd.push(`Ids and bindings must not change; only the display text is localizable.`, ``)
cmd.push(`| Id | Title | Description | Slash | Location |`)
cmd.push(`| --- | --- | --- | --- | --- |`)
const byId = new Map()
for (const item of commands) {
  if (!byId.has(item.id)) byId.set(item.id, [])
  byId.get(item.id).push(item)
}
for (const [id, list] of [...byId.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const titles = [...new Set(list.map((item) => item.title).filter(Boolean))]
  const descriptions = [...new Set(list.map((item) => item.description).filter(Boolean))]
  const locations = list.map((item) => `\`${item.file}:${item.line}\``)
  const clean = (value) => value.replace(/\|/g, "\\|").replace(/`/g, "'")
  cmd.push(
    `| \`${id}\` | ${titles.map(clean).join(" / ")} | ${descriptions.map(clean).join(" / ")} | ${
      list.some((item) => item.slash) ? "yes" : ""
    } | ${locations.join(", ")} |`,
  )
}
fs.writeFileSync(path.join(OUT, "commands.md"), cmd.join("\n"))

console.log("files:", files.length)
console.log("unique strings:", unique, "| occurrences:", occurrences)
console.log("templates:", templates.length, "| copy-like:", templates.filter((t) => t.copy).length)
console.log("plurals:", plurals.length)
console.log("commands:", commands.length)
for (const group of surfaces) console.log(String(group.unique).padStart(4), String(group.occurrences).padStart(5), group.surface)
