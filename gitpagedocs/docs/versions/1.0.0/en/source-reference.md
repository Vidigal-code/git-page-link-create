# Source reference — git-page-link-create

Inventory extracted from manifests and code declarations. Versions using `^` or `~` are declared ranges; the lockfile determines the resolved version.

Source reference maintained with the working tree and linked to `main`. GitPageDocs: `0.0.33`.

## Dependencies and tooling

Use Node.js 22.20 or Node.js 24 for development; CI uses Node.js 24. The dependency graph requires at least Node.js 22.12.0.

| Package | Declared version | Source |
| --- | --- | --- |
| `jszip` | `^3.10.1` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `mammoth` | `^1.11.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `marked` | `^15.0.7` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `next` | `~15.5.29` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `pako` | `^2.1.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `papaparse` | `^5.5.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `qrcode` | `^1.5.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react` | `~19.2.9` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react-dom` | `~19.2.9` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react-icons` | `^5.4.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `sanitize-html` | `^2.18.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `styled-components` | `^6.3.11` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `xlsx` | `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `@playwright/test` | `1.60.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/node` | `^22.13.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/pako` | `^2.0.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/papaparse` | `^5.5.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/qrcode` | `^1.5.6` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/react` | `^19.0.8` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/react-dom` | `^19.0.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/sanitize-html` | `^2.16.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `c8` | `12.0.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `eslint` | `^9.39.5` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `eslint-config-next` | `~15.5.29` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `tsx` | `^4.23.15` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `typescript` | `^5.7.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |

The resolved stack is Next.js 15.5.29, React 19.2.9, TypeScript 5.9.3 and styled-components 6.3.11. The lockfile is the source of truth for installed versions.

Next.js and React stay on their current compatible release lines with updated patch versions. SheetJS CE 0.20.3 comes from the [official SheetJS distribution](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), because the public npm `xlsx` package does not carry that release. The pnpm override selects PostCSS 8.5.34 for older PostCSS 8 dependencies, incorporating parser and source-map fixes while preserving PostCSS 8 compatibility; see the [upstream changelog](https://github.com/postcss/postcss/blob/main/CHANGELOG.md). Next.js uses its native styled-components compiler support; no separate Babel plugin is required.

The remaining pnpm overrides are limited to affected versions of globbing dependencies used by coverage and lint. Parent-specific entries for `test-exclude` and `@typescript-eslint/typescript-estree` keep the change scoped; tests preserve include, exclude and negated-pattern behavior. Review these overrides against upstream releases when updating the toolchain.

## Available commands

| File | Script | Command |
| --- | --- | --- |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `dev` | `next dev` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `build` | `next build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `export` | `npm run build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `deploy` | `npm run build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `start` | `next start` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `lint` | `eslint .` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `type-check` | `tsc --noEmit` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `test` | `tsx --tsconfig tests/tsconfig.json --test "tests/**/*.test.ts"` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `test:browser` | `playwright test` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `test:coverage` | `c8 --all --src src --include "src/**/*.{ts,tsx}" --reporter=lcov --reporter=text tsx --tsconfig tests/tsconfig.json --test "tests/**/*.test.ts"` |

`build` creates `out/` using `output: "export"`. `export` and `deploy` delegate to that build and do not publish. `start` still maps to `next start`, which is unsuitable for static export; serve `out/` from a static host at the configured base path. CI uses a frozen lockfile and runs tests, lint and type checking before building and uploading the site.

Run `pnpm run test:coverage` to generate `coverage/lcov.info` with c8. For browser checks, build first, install Chromium with `pnpm exec playwright install chromium`, then run `pnpm run test:browser`. Playwright serves the exported `out/` directory and checks hash navigation, sanitization and local caption handling in Chromium. The deployment workflow runs the unit suite, lint, type checking and build, then installs Chromium with its system dependencies and requires the browser suite to pass before uploading the site. Unit and component tests use the automatic React JSX runtime through `tests/tsconfig.json`.

Browser tests accept `E2E_PORT`, `E2E_OUTPUT_DIR`, `E2E_BASE_PATH` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Defaults are defined in `tests/browser/server-config.ts` and `playwright.config.ts`. Match the test base path to the exported build; a custom browser executable is optional.

## HTTP routes

The application uses Next.js Pages Router and static export. There are no API routes, server-side controllers, database endpoints or HTTP redirect services in this repository.

## UI routes

- [src/pages/404.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/404.tsx)
- [src/pages/chat-link.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/chat-link.tsx)
- [src/pages/create-jobs.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create-jobs.tsx)
- [src/pages/create-links.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create-links.tsx)
- [src/pages/create-portfolio.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create-portfolio.tsx)
- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/pages/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/index.tsx)
- [src/pages/r.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/r.tsx)
- [src/pages/ra.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/ra.tsx)
- [src/pages/render-all/[hash].tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render-all/[hash].tsx)
- [src/pages/render-all/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render-all/index.tsx)
- [src/pages/render/[hash].tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/[hash].tsx)
- [src/pages/render/audio.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/audio.tsx)
- [src/pages/render/image.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/image.tsx)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/render/office.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/office.tsx)
- [src/pages/render/pdf.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/pdf.tsx)
- [src/pages/render/video.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/video.tsx)
- [src/pages/s/v.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/s/v.tsx)
- [src/pages/shorturl-create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl-create.tsx)
- [src/pages/shorturl.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl.tsx)

## Environment configuration

Public build-time configuration is defined by `next.config.js` and consumed through `NEXT_PUBLIC_` variables in browser code. Do not put credentials in these values.

| Variable | Source |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | [src/shared/lib/basePath.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/basePath.ts) |
| `NEXT_PUBLIC_SITE_URL` | [src/pages/_app.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/_app.tsx), [src/pages/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/index.tsx) |
| `NODE_ENV` | [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js) |

## Existing tests

- [tests/binary-codecs.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/binary-codecs.test.ts)
- [tests/browser/media-captions.spec.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/browser/media-captions.spec.ts)
- [tests/browser/office-document.spec.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/browser/office-document.spec.ts)
- [tests/browser/renderer-navigation.spec.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/browser/renderer-navigation.spec.ts)
- [tests/chat-validation.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/chat-validation.test.ts)
- [tests/content-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/content-contracts.test.ts)
- [tests/content-html.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/content-html.test.ts)
- [tests/content-preview.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/content-preview.test.ts)
- [tests/create-captions.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/create-captions.test.ts)
- [tests/create-file-reading.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/create-file-reading.test.ts)
- [tests/create-recovery.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/create-recovery.test.ts)
- [tests/data-table.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/data-table.test.ts)
- [tests/data-url-types.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/data-url-types.test.ts)
- [tests/hashing.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/hashing.test.ts)
- [tests/image-compression.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/image-compression.test.ts)
- [tests/input-accessibility.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/input-accessibility.test.ts)
- [tests/link-button.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/link-button.test.ts)
- [tests/media-content.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/media-content.test.ts)
- [tests/media-preview.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/media-preview.test.ts)
- [tests/office-document-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/office-document-contracts.test.ts)
- [tests/office-rendering.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/office-rendering.test.ts)
- [tests/recovery-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/recovery-contracts.test.ts)
- [tests/reference-links.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/reference-links.test.ts)
- [tests/render-pages.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/render-pages.test.ts)
- [tests/richtext-formatting.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/richtext-formatting.test.ts)
- [tests/select-accessibility.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/select-accessibility.test.ts)
- [tests/shorturl-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/shorturl-contracts.test.ts)
- [tests/table-content.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/table-content.test.ts)
- [tests/template-output.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/template-output.test.ts)
- [tests/template-preview.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/template-preview.test.ts)

## Documentation maintenance and local MCP

The functional content above describes this project. Viewer configuration targets GitPageDocs **0.0.33**; it does not change the application version or the `1.0.0` documentation directory.

With `@gitpagedocs/cli` 0.0.33 installed, run from this repository's root:

```sh
gitpagedocs mcp start
```

The MCP client starts a stdio process; there is no HTTP port or `--cwd` option. Set the process working directory to the project root. `list_files`, `read_file` and the `project://readme` and `project://structure` resources inspect content without an external provider. `write_file` writes the complete target file after review.

`update_documentation` calls a provider and only replaces the region between `gitpagedocs:start` and `gitpagedocs:end`; without those markers, it appends a region. Do not use that flow to automatically replace these complete pages. `validate_docs` is a provider review, not a deterministic check of every link. The `gitpagedocs docs` command updates README/CONTRIBUTING/SECURITY regions with standard GitPageDocs content; it does not update these project-specific pages.

Before publishing, validate JSON, paths for every language, the contents list and links in the viewer. Publication uses the repository workflow; its runtime pin must be updated separately to an available release. Preserve existing menus, themes, icons, public paths and the documentation version.

The `.github/workflows/deploy.yml` workflow publishes the Git Page Link Create application. Do not replace it with a documentation workflow. These GitPageDocs pages require a separate viewer destination or the repository viewer.
