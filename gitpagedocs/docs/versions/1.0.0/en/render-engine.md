# Content, files and rendering

/create transforms text/files into renderer payloads. The type contract lives in entities/content; compression uses UTF-8 bytes, gzip and Base64URL. /render and /render-all have /r and /ra aliases plus dedicated audio, video, image, PDF and Office pages.

Markdown uses Marked; CSV/spreadsheets use their parsers; Office separates payload/document modules. Representation depends on detected type and page options. Binary content must not be indiscriminately decoded as text.

Failures include malformed tokens, unknown types, invalid files, long URLs and CORS-blocked remote resources. Compressed content is not encrypted. Inspect each renderer's isolation behavior; Base64 does not imply universal sanitization.

## Rendering boundaries

Markdown and converted DOCX are filtered with a shared sanitize-html policy before HTML insertion. Active markup and unsafe URL schemes are removed while supported document formatting remains. Raw HTML still runs in a sandboxed iframe with scripts allowed and without `allow-same-origin`; it cannot read the parent page DOM or its same-origin storage. This isolation can break HTML that expects access to the host page. Remote resources still depend on network availability and CORS, and compression does not encrypt shared content.

Links allow HTTP, HTTPS, mailto and tel schemes, plus relative URLs. Images retain HTTP/HTTPS and relative sources; inline data images are limited to base64 PNG, JPEG, GIF, WebP, AVIF and BMP. Inline SVG and HTML data images are removed. Template previews run their scripts in a sandbox with same-origin access, so they follow the page's device metrics; the sandbox still blocks popups, forms, downloads and top-level navigation.

## Navigation and accessible media previews

The `/r` and `/ra` viewers respond to hash changes and browser back/forward navigation. Replacing or removing a payload clears stale content. Table values render as text, including repeated rows and HTML-like cell content.

Audio and video previews on `/create` accept a local `.vtt` caption file. Choose its language, replace it or remove it without changing the media. The browser loads the track; invalid files and load failures show an error. Audio previews also display the active cue as text. Captions belong only to the local preview and are not included in generated links. Object URLs are released when replaced or removed.

## Code and navigation

- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/shared/lib/contentHtml.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/contentHtml.ts)
- [src/entities/content/lib/contracts.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/entities/content/lib/contracts.ts)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/render-all/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render-all/index.tsx)
- [src/features/render-office/lib/officeDocument.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render-office/lib/officeDocument.ts)

- [Project guide](?menu=en&lang=en&id=9)
- [Source reference](?menu=en&lang=en&id=10)
