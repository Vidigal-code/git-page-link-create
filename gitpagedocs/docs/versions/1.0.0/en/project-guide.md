# git-page-link-create: Project context and workflows

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

## Context

Static app for creating and sharing URL-based content: HTML, Markdown, tables, media, jobs, portfolios, link pages and link-based conversations. Data can travel compressed in the link itself. This repository has no persistence API, authenticated account system or slug database.

## Stack and architecture

Next.js 15.5.29 Pages Router, React 19.2.9, TypeScript 5.9.3 and styled-components 6.3.11 (resolved in pnpm-lock.yaml). `output: "export"` generates `out/`. Pako compresses, Marked parses Markdown, sanitize-html filters rendered Markdown and DOCX, PapaParse/XLSX read tables, Mammoth reads DOCX, JSZip handles archives and qrcode generates codes. `src/pages` contains route entries; `features`, `entities`, `widgets` and `shared` separate workflows, domain contracts, composed UI and reusable utilities.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## End-to-end workflows

1. /create accepts content or a file → validates format → converts to text/bytes → gzip and Base64URL → render URL. /render, /render-all, /r and /ra recover payloads; image, audio, video, PDF and Office routes select their viewers. Linked pages/utilities define each format's parameters.

2. /shorturl-create reversibly encodes a URL. AT2 uses a prefix dictionary, gzip and Base64URL; AT1/AT0 are legacy decimal formats. The decoder rejects non-HTTP/HTTPS destinations. /shorturl reads c/code, hash or path; the 404 fallback recovers deep paths on static hosting. Navigation occurs in the browser, without an API HTTP 302. Compression does not always produce a shorter URL.

   The compact codec uses AT2 for gzip content and AT3 for uncompressed UTF-8 content when `gzip: false`. Both retain the prefix dictionary and Base64URL transport. Existing AT2 links and legacy AT1/AT0 decimal links remain readable. Rejecting malformed payloads or a destination outside HTTP/HTTPS is part of decoding.

3. /create-jobs, /create-portfolio and /create-links collect data and generate HTML with a shareable link. /chat-link keeps a local transcript serialized as v:1/messages and compressed in #d=chat-; new messages require sharing the new snapshot. This page has no chat server or WhatsApp integration. A QR code only represents the URL.

4. buildShortUrlCandidates also generates refcodes, removes duplicate links and sorts by length. Path transport is limited to codes up to 1500 characters; hash transport is available. In instantRenderer mode, a refcode representing a local path may open the renderer directly. The resolver recognizes AT tokens and refcodes.

## Data, security and limitations

Base64URL/gzip do not encrypt data. Do not put credentials or confidential data in links. Third-party HTML, documents and URLs are untrusted input; isolation depends on the renderer and must be reviewed before handling sensitive content. Encoding limits the payload to 999,999 bytes; this is not a decoded-content limit; browsers, messengers and hosts can impose lower URL limits. Remote requests depend on availability and CORS. The production base path is /git-page-link-create.

Markdown and converted DOCX are filtered with a shared sanitize-html policy before HTML insertion. Active markup and unsafe URL schemes are removed while supported document formatting remains. Raw HTML still runs in a sandboxed iframe with scripts allowed and without `allow-same-origin`; it cannot read the parent page DOM or its same-origin storage. This isolation can break HTML that expects access to the host page. Remote resources still depend on network availability and CORS, and compression does not encrypt shared content.

## Setup, testing and operations

Use Node.js 22.20 or Node.js 24 for development; CI uses Node.js 24. The dependency graph requires at least Node.js 22.12.0.

Install with `pnpm install --frozen-lockfile`; use `pnpm run dev` for development and `pnpm run build` for static export. The `export` and `deploy` scripts delegate to the build; they do not upload files. `next export` was removed in Next.js 14, and `next start` does not serve an `output: "export"` application: serve `out/` with a static host at the configured base path. Run `pnpm test`, `pnpm run lint` and `pnpm run type-check`. CI runs these checks before building and publishing; type errors also fail the build. ESLint remains a separate explicit check. A push to `main` triggers `deploy.yml` and republishes the application. Check Unicode, malformed payloads, deep links and untrusted documents before publishing.

Run `pnpm run test:coverage` to generate `coverage/lcov.info` with c8. For browser checks, build first, install Chromium with `pnpm exec playwright install chromium`, then run `pnpm run test:browser`. Playwright serves the exported `out/` directory and checks hash navigation, sanitization and local caption handling in Chromium. The deployment workflow runs the unit suite, lint, type checking and build, then installs Chromium with its system dependencies and requires the browser suite to pass before uploading the site. Unit and component tests use the automatic React JSX runtime through `tests/tsconfig.json`.

Next.js and React stay on their current compatible release lines with updated patch versions. SheetJS CE 0.20.3 comes from the [official SheetJS distribution](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), because the public npm `xlsx` package does not carry that release. The pnpm override selects PostCSS 8.5.34 for older PostCSS 8 dependencies, incorporating parser and source-map fixes while preserving PostCSS 8 compatibility; see the [upstream changelog](https://github.com/postcss/postcss/blob/main/CHANGELOG.md). Next.js uses its native styled-components compiler support; no separate Babel plugin is required.

## Complete reference

Dependencies, commands, endpoints, variables, contracts and tests are in the [source reference](?menu=en&lang=en&id=10).

## Verifiable sources

- [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js)

- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)

- [src/shared/lib/shorturl/shorturl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/shorturl/shorturl.ts)

- [src/pages/404.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/404.tsx)

- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)

- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)

- [src/pages/shorturl.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl.tsx)

- [.github/workflows/deploy.yml](https://github.com/Vidigal-code/git-page-link-create/blob/main/.github/workflows/deploy.yml)

- [src/features/shorturl/model/createCandidates.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/shorturl/model/createCandidates.ts)

- [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)

## Documentation navigation with GitPageDocs 0.0.33

This guide describes the GitPageDocs **0.0.33** runtime. This project's documentation version remains **1.0.0**. The official GitPageDocs viewer supplies the runtime; this repository stores the documentation content and configuration.

### Tag-based contents

In `gitpagedocs/docs/versions/1.0.0/config.json`, each `routes-md` item uses `RouteguideBrand: true` and `RouteGuideTags: ["h1", "h2", "h3"]`. The contents list includes the first three heading levels; other headings remain in the document. Property names are case-sensitive.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitting `RouteGuideTags` preserves the legacy behavior, from `h1` through `h6`. An empty list (`[]`) removes automatic tag entries; explicit markers configured in `markdownMarkers.items` can still populate the contents list.

To include other elements, add tag names allowed by the sanitizer, such as `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` or `"summary"`. There is no wildcard: `"*"`, dangerous tags and invalid entries are ignored with a diagnostic. Including `p`, `li`, `div` or `span` may produce many entries; select only tags useful for reading.

Labels use a title, alternative text or element text. Empty elements such as `br`, `hr`, `img` and `input` can use the tag name. Automatic IDs are stable, unique and scoped to each block. Use `markdownMarkers.items` to select an occurrence, supply a custom label or apply a specific highlight.

### Scrolling, small screens and foldables

With contents scrolling unlocked, the active entry is centered, including navigation through Previous/Next. The lock preserves the position selected manually in the contents list. This lets readers inspect another part of the list without automatic tracking repositioning it.

When validating on a phone, check the collapsed menu, touch targets, keyboard focus, tables and horizontally scrollable code blocks. On foldable devices, repeat navigation folded and unfolded, in both orientations, and confirm the active entry remains accessible after the width changes. Use the pause control when animated effects are present and respect reduced-motion preferences.

GitPageDocs 0.0.33 uses `performance.mode: "auto"` for theme effects: it moderately reduces density on desktop and uses a smaller budget below 768px while retaining the theme's layers. Hidden particles pause and resume the same phase when the width changes. To keep full density, merge `site.backgroundEffects.overrides.performance: { "mode": "full" }` into `gitpagedocs/config.json`; the same option is available in `site.backgroundEffects.themes[themeId].performance`. An explicit `layers` override keeps the complete count when no mode is set in the overrides. Select `"auto"` explicitly to apply the budget to custom layers too.

## Fixed theme family and light/dark mode

`HideThemeSelector: true` hides the full theme picker and keeps the family selected by `ThemeDefault`. It still allows light/dark switching when that family has a valid pair. A different theme from the URL or browser storage cannot replace the fixed family.

`ThemeModeDefault` is the initial fallback. A valid mode from `modetheme=light` or `modetheme=dark` in the URL, a saved mode, or the reader’s toggle can select light/dark within that family. The selected mode survives reloads and document navigation. On narrow screens, open Menu to reach the standard control. Without a valid pair, the control is omitted.

Both entries in the layout catalog must enable `supportsLightAndDarkModes`, share the same nonempty `supportsLightAndDarkModesReference`, and declare opposite `mode` values (`light` and `dark`). This project uses the official paired catalog; keep its family and preferences when updating runtime or layout pins.

## Desktop side-guide height

On desktop screens wider than 1024 CSS pixels, the side guide ends after its last entry instead of stretching to the article height. Since 0.0.25, it can grow to the available viewport height below the header before its entries need internal scrolling. This side layout takes precedence over `TocScrollMaxHeightDesktop`; centered guides above the content and layouts at 1024 pixels and below retain their previous sizing rules. A small bar in the active entry's theme color follows the section marked while scrolling. The indicator uses the existing section tracking without continuous animation. In GitPageDocs 0.0.26, side guides have an extra 0.5rem of space below the header (8px at the default root font size) and retain 1rem below the card at the viewport limit. This adjustment applies only above 1024 CSS pixels; smaller layouts are unchanged.

## Reading controls in GitPageDocs 0.0.29

Since 0.0.27, Source code limits its content area to the available viewport height and scrolls long file lists and previews internally, when this view is enabled. Since 0.0.28, the document guide leaves 1.5rem (24 CSS pixels at the default root font size) between entries and its scrollbar. Chromium/WebKit use a 4px scrollbar where supported; other browsers retain native thin scrollbars. The transparent track and translucent thumb follow the theme, and high-contrast mode retains native controls.

In 0.0.29, Previous, Next and Back to top sit inside the Markdown card after the content, with an 8px gap in the normal flow so they do not cover text, tables or code. Icon buttons follow the compact copy, download and fullscreen appearance, at 36px on desktop, while preserving mobile touch controls. Set `site.documentNavigation.position` to `left`, `center` or `right`; the default is `center`. Boundary buttons remain disabled, and `site.backToTop.enabled` and `minPageHeightViewports` still control whether Back to top appears.

The default focus-mode icon is `LuScanEye`, visually distinct from fullscreen. Explicit icon or text settings remain supported through `site.icons.FocusMode`. Keyboard focus, reduced-motion preferences, language labels and content access rules are preserved. Check all three alignments, the final paragraph and document boundaries on desktop and mobile when changing the configuration.

## Source files and tree navigation in GitPageDocs 0.0.33

Since 0.0.30, Source code recognizes UTF-16LE and UTF-16BE files by their byte-order mark (BOM). The viewer removes the initial mark and preserves accents, non-Latin text and emoji. Files without a UTF-16 BOM continue through UTF-8 decoding, including UTF-8 files with a BOM. This fixes displays such as a UTF-16 `.gitignore` without changing the repository file.

The Files tree supports horizontal and vertical scrolling and displays complete file and folder names. Clicking a folder row expands or collapses its children without replacing the open file or changing the current URL. The central directory listing, breadcrumbs and filtered folder results continue to navigate directories. Check long names and deeply nested folders in both scroll directions; repeatedly opening and closing a folder must preserve the selected file and URL.

The viewer does not guess the encoding of UTF-16 files without a BOM or add Source code routes automatically. Where this view is configured, open a valid UTF-16 `.gitignore` through the directory list and check that `node_modules/` is readable. Also check an accented filename or file content, emoji and navigation back to the directory on desktop and mobile. The documentation version remains `1.0.0`.
