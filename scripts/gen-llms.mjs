#!/usr/bin/env node
/**
 * Generate the published LLM indexes from the docs and React code graph.
 *
 * Canonical outputs live in docs/public/:
 *   docs/public/llms.txt  curated index served at /llms.txt
 *   docs/public/llm.txt   expanded reference served at /llm.txt
 * Root llms.txt is the checkout copy of the same inventory.
 * Edit this generator, not the generated indexes.
 *
 *   node scripts/gen-llms.mjs
 *   node scripts/gen-llms.mjs --check
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ui.pelagornis.com";
const INDEX = join(ROOT, "packages/react/src/index.ts");
const DOCS = join(ROOT, "docs/src/content/docs");
const PUBLIC_OUT = join(ROOT, "docs/public/llms.txt");
const LLM_OUT = join(ROOT, "docs/public/llm.txt");
const ROOT_OUT = join(ROOT, "llms.txt");
const SKIP_EXPORTS = new Set([
  "SEMANTIC_TEXT",
  "componentColorTokens",
  "componentTypographyTokens",
  "componentTokens",
  "componentTextClass",
  "semanticTextClass",
  "sizedComponentTextClass",
  "componentSizes",
  "componentSizeFoundationKeys",
  "foundationSizes",
]);

class CodeGraph {
  constructor() {
    this.nodes = new Map();
    this.edges = [];
  }

  add(id, attrs) {
    this.nodes.set(id, attrs);
  }

  link(source, relation, target) {
    this.edges.push({ source, relation, target });
  }

  neighbors(source, relation) {
    return this.edges
      .filter((edge) => edge.source === source && edge.relation === relation)
      .map((edge) => this.nodes.get(edge.target))
      .filter(Boolean);
  }

  pages(folder) {
    return [...this.nodes.values()]
      .filter((node) => node.kind === "page" && node.folder === folder)
      .sort((a, b) => {
        if (a.slug === "index") return -1;
        if (b.slug === "index") return 1;
        return a.slug.localeCompare(b.slug);
      });
  }

  exports() {
    return [...this.nodes.values()].filter((node) => node.kind === "export");
  }
}

function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function norm(value) {
  return value.replace(/-/g, "").toLowerCase();
}

function frontmatter(path) {
  const text = readFileSync(path, "utf8");
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  const data = {};
  if (!match) return data;
  for (const line of match[1].split("\n")) {
    const item = line.match(/^(\w+):\s*(.*)$/);
    if (!item) continue;
    data[item[1]] = item[2].replace(/^["']|["']$/g, "");
  }
  return data;
}

function sourceFile(spec) {
  const base = join(ROOT, "packages/react/src", spec.replace(/^\.\//, ""));
  for (const ext of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    if (existsSync(base + ext)) return relative(ROOT, base + ext);
  }
  return relative(ROOT, base);
}

function addDocs(graph, folder) {
  const dir = join(DOCS, folder);
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir).filter((item) => item.endsWith(".mdx"))) {
    const slug = name.replace(/\.mdx$/, "");
    const path = join(dir, name);
    const meta = frontmatter(path);
    const id = `page:${folder}/${slug}`;
    graph.add(id, {
      kind: "page",
      folder,
      slug,
      title: meta.title || slug,
      description: meta.description || "",
      path: relative(ROOT, path),
      url: slug === "index" ? `${SITE}/${folder}/` : `${SITE}/${folder}/${slug}/`,
    });
  }
}

function addExports(graph) {
  const text = readFileSync(INDEX, "utf8");
  const seen = new Set();
  const block = /export\s+(type\s+)?\{([^}]+)\}\s+from\s+"([^"]+)"/g;
  let match;
  while ((match = block.exec(text))) {
    if (match[1]) continue;
    const from = match[3];
    for (const raw of match[2].split(",")) {
      const part = raw.trim();
      if (!part || part.startsWith("type ")) continue;
      const name = part.split(/\s+as\s+/).pop().trim();
      if (!name || seen.has(name) || SKIP_EXPORTS.has(name)) continue;
      if (!/^[A-Z]/.test(name)) continue;
      seen.add(name);
      const id = `export:${name}`;
      const source = sourceFile(from);
      graph.add(id, {
        kind: "export",
        name,
        from,
        source,
        keys: new Set([norm(kebab(name)), norm(from.split("/").pop() || "")]),
      });
      graph.link("index", "exports", id);
      if (existsSync(join(ROOT, source))) {
        const fileId = `file:${source}`;
        if (!graph.nodes.has(fileId)) graph.add(fileId, { kind: "file", path: source });
        graph.link(id, "defined_in", fileId);
      }
    }
  }
}

function buildGraph() {
  const graph = new CodeGraph();
  graph.add("index", { kind: "module", path: "packages/react/src/index.ts" });
  addExports(graph);
  for (const folder of ["components", "foundations", "development", "ai-tools"]) {
    addDocs(graph, folder);
  }
  for (const page of graph.pages("components")) {
    if (page.slug === "index") continue;
    const key = norm(page.slug);
    for (const item of graph.exports()) {
      if (item.keys.has(key)) graph.link(`page:components/${page.slug}`, "documents", `export:${item.name}`);
    }
  }
  return graph;
}

function attachExports(graph, pages) {
  return pages
    .filter((page) => page.slug !== "index")
    .map((page) => {
      const documented = graph.neighbors(`page:components/${page.slug}`, "documents");
      return {
        ...page,
        names: documented.map((item) => item.name),
        sources: [...new Set(documented.map((item) => item.source))],
      };
    });
}

function unmatched(graph, pages) {
  const keys = new Set(pages.filter((page) => page.slug !== "index").map((page) => norm(page.slug)));
  return graph.exports().filter((item) => ![...item.keys].some((key) => keys.has(key)));
}

function linkLine(title, href, description, names) {
  const extra = [];
  if (description) extra.push(description);
  if (names?.length) extra.push(names.map((name) => `\`${name}\``).join(", "));
  return extra.length ? `- [${title}](${href}): ${extra.join(" — ")}` : `- [${title}](${href})`;
}

function renderPublic(components, extras, foundations, development, aiTools) {
  const lines = [
    "# RefineUI",
    "",
    "> Pelagornis design system: `@refineui/tokens` (Foundation variables) and `@refineui/react` (Web Kit components). Docs use real package output, not mockups.",
    "",
    "Generated by `scripts/gen-llms.mjs` from the docs and React code graph. Do not edit this file by hand.",
    "",
    "Install: `bun add @refineui/react @refineui/tokens`. Load `@refineui/tokens/tailwind.css`, `@refineui/web-icons/dist/fonts/refineui-system-icons.css`, and `@refineui/react/refineui.css` at the app root.",
    "",
    "## Guides",
    "",
    `- [Getting started](${SITE}/getting-started/): Architecture, install, stylesheet, first example`,
    `- [AI & Tools](${SITE}/ai-tools/): DESIGN.md, llms.txt, Skill, Doctor, MCP`,
    "",
    "## Foundations",
    "",
  ];
  for (const page of foundations) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push("- [Iconography](https://github.com/pelagornis/refineui-system-icons): System icons (external repo)");
  lines.push("", "## Components", "");
  lines.push(`- [Overview](${SITE}/components/): Catalog and live previews`);
  for (const page of components) {
    lines.push(linkLine(page.title, page.url, page.description, page.names));
  }
  if (extras.length) {
    lines.push("", "## Other public exports", "");
    for (const item of extras) {
      lines.push(`- \`${item.name}\`: \`${item.source}\``);
    }
  }
  lines.push("", "## Development", "");
  for (const page of development) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push("", "## AI & Tools", "");
  for (const page of aiTools) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push(`- [DESIGN.md](${SITE}/DESIGN.md): Stitch-compatible design identity for AI agents`);
  lines.push(`- [llm.txt](${SITE}/llm.txt): Expanded plain-text reference`);
  lines.push("", "## Optional", "");
  lines.push(`- [DESIGN.md](${SITE}/DESIGN.md): Stitch DESIGN.md visual identity for coding agents`);
  lines.push(`- [llm.txt](${SITE}/llm.txt): Expanded plain-text reference for LLM context windows`);
  lines.push("- [GitHub](https://github.com/pelagornis/refineui): Source code and issue tracker");
  lines.push("");
  return lines.join("\n");
}

function renderExpanded(components, extras, foundations, development, aiTools) {
  const lines = [
    "# RefineUI Design System & Component Library",
    "",
    "> RefineUI is Pelagornis's unified design system. Foundation variables ship as `@refineui/tokens`; UI ships as `@refineui/react`. Docs render real components — not mockups.",
    "",
    "Generated by `scripts/gen-llms.mjs` from the docs and React code graph. Published from `docs/public/llm.txt`. Do not edit this file by hand.",
    "",
    "## Installation & Setup",
    "",
    "```bash",
    "bun add @refineui/react @refineui/tokens",
    "# or",
    "npm install @refineui/react @refineui/tokens",
    "```",
    "",
    "Stylesheet (app root):",
    "",
    "```css",
    '@import "@refineui/tokens/tailwind.css";',
    '@import "@refineui/web-icons/dist/fonts/refineui-system-icons.css";',
    '@import "@refineui/react/refineui.css";',
    "```",
    "",
    "Or in JS:",
    "",
    "```tsx",
    'import "@refineui/react/refineui.css";',
    "```",
    "",
    "## Packages",
    "",
    "- `@refineui/react` — Accessible React components (Tailwind + design tokens)",
    "- `@refineui/tokens` — Color, typography, spacing, sizing, radius, elevation, motion, z-index",
    "- `@refineui/utilities` — Helpers and layout algorithms",
    "- `@refineui/web-icons` — RefineUI System Icons font (used by `WebIcon`)",
    "- `@refineui/mcp` — MCP server for docs search, component pages, and design rules",
    "",
    "## Guides",
    "",
    `- [Getting started](${SITE}/getting-started/): Architecture, install, stylesheet, first example`,
    "",
    "## AI & Tools",
    "",
  ];
  for (const page of aiTools) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push(`- [/DESIGN.md](${SITE}/DESIGN.md): Stitch-compatible design identity for AI agents`);
  lines.push(`- [/llms.txt](${SITE}/llms.txt): Curated link index (llmstxt.org)`);
  lines.push(`- [/llm.txt](${SITE}/llm.txt): Expanded plain-text reference`);
  lines.push("", "## Foundations", "");
  for (const page of foundations) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push("- [Iconography](https://github.com/pelagornis/refineui-system-icons): System icons (external repo)");
  lines.push("", "## Components", "");
  lines.push(`Alphabetical catalog — full docs at [/components/](${SITE}/components/).`);
  lines.push("");
  for (const page of components) {
    lines.push(linkLine(page.title, page.url, page.description, page.names));
  }
  if (extras.length) {
    lines.push("", "## Other public exports", "");
    for (const item of extras) {
      lines.push(`- \`${item.name}\`: \`${item.source}\``);
    }
  }
  lines.push("", "## Development", "");
  for (const page of development) {
    const title = page.slug === "index" ? "Overview" : page.title;
    lines.push(linkLine(title, page.url, page.description));
  }
  lines.push(
    "",
    "## AI & machine-readable docs",
    "",
    `- [/DESIGN.md](${SITE}/DESIGN.md) — Stitch-compatible design identity for AI agents`,
    `- [/llms.txt](${SITE}/llms.txt) — Curated link index (llmstxt.org format)`,
    `- [/llm.txt](${SITE}/llm.txt) — Expanded reference for LLM context windows`,
    `- [AI & Tools](${SITE}/ai-tools/) — Overview, DESIGN.md, llms.txt, Skill, Doctor, MCP`,
    "- `@refineui/mcp` — MCP server (`search_docs`, `get_doc_page`, `get_design_rules`, …)",
    "- [GitHub](https://github.com/pelagornis/refineui) — Source and issues",
    "",
    "## Usage notes for LLMs",
    "",
    "- Import components from `@refineui/react` only; do not invent parallel APIs",
    "- Use design tokens (`bg-refineui-alias-*`, `text-refineui-alias-*`, spacing/radius utilities) — no arbitrary px or hex in component styles",
    "- Match Web Kit component scope; do not add variants or convenience props not in Figma Web Kit",
    "- Prefer composition (`Field` + `Input`, `Command` + `CommandDialog`, `Sidebar` + `SidebarLink`, `Collapsible` + `CollapsibleTrigger`/`Content`, `ContextMenu` + portal content) over raw HTML for forms, navigation, and feedback",
    "- `CollapsibleTrigger` is a `Button` `ghost` by default — pass `layout=\"icon\"` for chevron-only; use `asChild` only when merging onto a custom child",
    "- Drawer has no `DrawerClose` / auto header X — close with scrim, Escape, or controlled `onOpenChange` + footer `Button` (unlike Dialog’s `DialogClose`)",
    "- `Slot` / `asChild` merge props onto a child element — use for triggers that should render as a custom host",
    "- **Segmented Control:** sliding brand indicator; until `data-ready`, the selected item keeps a brand fill so SSR/first paint is not blank; transform leads width on slide",
    "- **Breadcrumb:** `BreadcrumbEllipsis` is presentational (square icon chip); interactive collapse uses `BreadcrumbEllipsisTrigger` (`Button` ghost icon sm)",
    "- **Input OTP:** empty slots reuse Skeleton opacity pulse (staggered by index); filled, focused, disabled, and `prefers-reduced-motion` stop the pulse",
    "- **Checkbox** default radius is `roundedLarge`; **Chart** bar tops use `roundedXLarge` (clamped to bar geometry)",
    "- **Menu / Dropdown / Select / Context Menu / SidebarPeek** panels use frosted glass: `surfaceFrosted` fill + `surfaceFrost` blur (`prefers-reduced-transparency` falls back to opaque `backgroundPrimary`). Docked Sidebar stays opaque.",
    "",
  );
  return lines.join("\n");
}

function renderRoot(components, extras, foundations, development, aiTools) {
  const lines = [
    "# RefineUI",
    "",
    "> Pelagornis design system: `@refineui/tokens` and `@refineui/react`. This checkout index is generated from the code graph. The published site index is [docs/public/llms.txt](docs/public/llms.txt).",
    "",
    "Generated by `scripts/gen-llms.mjs`. Do not edit this file by hand. Read it first, then open the matching docs page and React source.",
    "",
    "## Use",
    "",
    "```bash",
    "bun add @refineui/react @refineui/tokens",
    "```",
    "",
    "```css",
    '@import "@refineui/tokens/tailwind.css";',
    '@import "@refineui/web-icons/dist/fonts/refineui-system-icons.css";',
    '@import "@refineui/react/refineui.css";',
    "```",
    "",
    "- Refresh this index: `node scripts/gen-llms.mjs`",
    "- Published index: [docs/public/llms.txt](docs/public/llms.txt)",
    "- Expanded reference: [docs/public/llm.txt](docs/public/llm.txt)",
    "",
    "## Map",
    "",
    "- React exports: `packages/react/src/index.ts`",
    "- Components: `packages/react/src/components/`",
    "- Tokens: `packages/tokens/`",
    "- Docs: `docs/src/content/docs/`",
    "",
    "## Foundations",
    "",
  ];
  for (const page of foundations) {
    lines.push(linkLine(page.slug === "index" ? "Overview" : page.title, page.path, page.description));
  }
  lines.push("", "## Components", "");
  for (const page of components) {
    const names = page.names.length ? page.names.map((name) => `\`${name}\``).join(", ") : page.title;
    const sources = page.sources.length ? page.sources.map((path) => `\`${path}\``).join(", ") : "";
    const detail = [page.description, names, sources].filter(Boolean).join(" — ");
    lines.push(`- [${page.title}](${page.path}): ${detail}`);
  }
  if (extras.length) {
    lines.push("", "## Other public exports", "");
    for (const item of extras) {
      lines.push(`- \`${item.name}\`: \`${item.source}\``);
    }
  }
  lines.push("", "## Development", "");
  for (const page of development) {
    lines.push(linkLine(page.slug === "index" ? "Overview" : page.title, page.path, page.description));
  }
  lines.push("", "## AI & Tools", "");
  for (const page of aiTools) {
    lines.push(linkLine(page.slug === "index" ? "Overview" : page.title, page.path, page.description));
  }
  lines.push("", "## Siblings", "");
  lines.push("- iOS: `../refineui-apple/llms.txt`");
  lines.push("- Android: `../refineui-android/llms.txt`");
  lines.push("- Desktop: `../refineui-gpui/llms.txt`");
  lines.push("");
  return lines.join("\n");
}

function writeOrCheck(path, body, check) {
  const current = existsSync(path) ? readFileSync(path, "utf8") : "";
  if (current === body) return false;
  if (check) {
    console.error(`${relative(ROOT, path)} is out of date; run node scripts/gen-llms.mjs`);
    process.exitCode = 1;
    return true;
  }
  writeFileSync(path, body);
  console.log(`wrote ${relative(ROOT, path)}`);
  return true;
}

const check = process.argv.includes("--check");
const graph = buildGraph();
const componentPages = graph.pages("components");
const components = attachExports(graph, componentPages);
const extras = unmatched(graph, componentPages);
const foundations = graph.pages("foundations");
const development = graph.pages("development");
const aiTools = graph.pages("ai-tools");
const publicBody = renderPublic(components, extras, foundations, development, aiTools);
const expandedBody = renderExpanded(components, extras, foundations, development, aiTools);
const rootBody = renderRoot(components, extras, foundations, development, aiTools);
const stalePublic = writeOrCheck(PUBLIC_OUT, publicBody, check);
const staleLlm = writeOrCheck(LLM_OUT, expandedBody, check);
const staleRoot = writeOrCheck(ROOT_OUT, rootBody, check);
if (check && !stalePublic && !staleLlm && !staleRoot) {
  console.log("LLM indexes are up to date");
} else if (!check && !stalePublic && !staleLlm && !staleRoot) {
  console.log("LLM indexes unchanged");
}
