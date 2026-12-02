# @refineui/tokens

## 2.3.0

### Minor Changes

- Add extra-small and extra-large control sizes and refine segmented controls, floating surfaces, and icon alignment.

## 2.2.1

### Patch Changes

- Refresh NavigationMenu layouts and interaction behavior, complete the Tailwind-backed component styling migration, and update generated MCP documentation data.

## 2.2.0

### Minor Changes

- 4c609a6: ScrollArea: picker-style edge blur, always on. Rows marked `data-scroll-edge-item` blur progressively across the outer quarter of the scrollport on each side; size and opacity never change. The blur applies only toward an edge that actually hides content — ScrollArea publishes `--refineui-scroll-edge-top` / `--refineui-scroll-edge-bottom` (0 → 1 as content hides past that edge) — so lists that do not scroll, and the edge you are parked at, are untouched, and the blur fades in as you scroll away. Unmarked content is never affected. Scroll-driven via `animation-timeline: view()`; no effect where unsupported or under `prefers-reduced-motion`.

  Command, Select, and Dropdown mark their rows (items and group labels); Command's selection plate is marked too, so it blurs with its row. `CommandGroup` uses `overflow: clip` so the viewport stays the scroll container. Command's forced-colors root rule is restored.

  Tokens: semantic blur role `scrollEdge` → `blur2` (`--refineui-blur-scroll-edge`).

## 2.1.0

### Minor Changes

- a67965c: Draw Popover and Tooltip panels and their beaks as one shape so the beak shares the frosted fill, blur, stroke, and floating shadow. The beak tip is rounded, keeps clear space from the trigger, and the Popover beak is larger. Tokens add beak sizes for Popover and Tooltip, `toDropShadowFilter`, and `--refineui-elevation-*-filter` variables.

## 2.0.0

### Major Changes

- Remove the Toast minimum-width token and refine overlay, Dialog, and Toast presentation.

## 1.0.4

### Patch Changes

- 83e530f: Align Navigation Menu, Menu, Tooltip, and Popover surface styling; improve portal-based blur behavior; match floating-panel beaks to their content surfaces; and preserve readable menu titles and descriptions.

## 1.0.3

### Patch Changes

- Add Collapsible and Context Menu, frosted floating panels with blur tokens, SidebarPeek glass, and control polish (SegmentedControl, Breadcrumb, InputOTP).

## 1.0.2

### Patch Changes

- Skip Segmented Control/Tabs mount animation, align Toast/Tooltip/PopOver with Menu semantic colors, and match Tooltip beak to the PopOver SVG pattern.

## 1.0.1

### Patch Changes

- b240e67: Scope ScrollArea overflow per axis so a horizontal-only area no longer swallows vertical wheel gestures, and give every published package a README with install steps for npm, yarn, pnpm, and bun.
