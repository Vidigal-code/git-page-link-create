# Application Architecture

Static app for creating and sharing URL-based content: HTML, Markdown, tables, media, jobs, portfolios, link pages and link-based conversations. Data can travel compressed in the link itself. This repository has no persistence API, authenticated account system or slug database.

## Implemented behavior

Next.js 15.5.29 Pages Router, React 19.2.9, TypeScript 5.9.3 and styled-components 6.3.11 (resolved in pnpm-lock.yaml). `output: "export"` generates `out/`. Pako compresses, Marked parses Markdown, sanitize-html filters rendered Markdown and DOCX, PapaParse/XLSX read tables, Mammoth reads DOCX, JSZip handles archives and qrcode generates codes. `src/pages` contains route entries; `features`, `entities`, `widgets` and `shared` separate workflows, domain contracts, composed UI and reusable utilities.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## Workflow modules

Creation separates recovered-content decoding, text-file reading, WebVTT validation and object-URL lifetime from page composition. Renderers share hash synchronization, media payload resolution and table conversion. The shared table component preserves repeated rows and cells with stable identities. Image compression releases decoded bitmap memory and object URLs on success or failure. Template builders retain their public data contracts and generated output while keeping formatting decisions in small helpers.

- [src/features/create/lib/readTextFile.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/readTextFile.ts)
- [src/features/create/lib/recoveredContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/recoveredContent.ts)
- [src/features/create/lib/captions.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/captions.ts)
- [src/features/create/model/useObjectUrl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/model/useObjectUrl.ts)
- [src/features/render/model/useContentHash.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/model/useContentHash.ts)
- [src/features/render/lib/mediaContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/mediaContent.ts)
- [src/features/render/lib/tableContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/tableContent.ts)
- [src/shared/ui/DataTableContent/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/ui/DataTableContent/index.tsx)

## Related files

- [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/shared/lib/shorturl/shorturl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/shorturl/shorturl.ts)
- [src/pages/404.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/404.tsx)
- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/shorturl.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl.tsx)
- [.github/workflows/deploy.yml](https://github.com/Vidigal-code/git-page-link-create/blob/main/.github/workflows/deploy.yml)
- [src/features/shorturl/model/createCandidates.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/shorturl/model/createCandidates.ts)

## Navigation

- [Project guide](?menu=en&lang=en&id=9)
- [Source reference](?menu=en&lang=en&id=10)
