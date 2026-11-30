# Arquitectura de la Aplicación

Aplicación estática para crear y compartir contenido en URLs: HTML, Markdown, tablas, medios, empleos, portafolios, páginas de enlaces y conversaciones compartidas. Los datos pueden viajar comprimidos en el enlace. El repositorio no tiene API de persistencia, cuentas autenticadas ni base de slugs.

## Comportamiento implementado

Next.js 15.5.29 con Pages Router, React 19.2.9, TypeScript 5.9.3 y styled-components 6.3.11 (versiones resueltas en pnpm-lock.yaml). `output: "export"` genera `out/`. Pako comprime, Marked interpreta Markdown, sanitize-html filtra Markdown y DOCX renderizados, PapaParse/XLSX leen tablas, Mammoth lee DOCX, JSZip maneja archivos y qrcode genera códigos. `src/pages` contiene las entradas de rutas; `features`, `entities`, `widgets` y `shared` separan flujos, contratos de dominio, interfaz compuesta y utilidades reutilizables.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## Módulos de los flujos

La creación separa la decodificación del contenido recuperado, la lectura de archivos de texto, la validación de WebVTT y el ciclo de vida de URLs de objetos de la composición de la página. Los renderizadores comparten sincronización del hash, resolución de medios y conversión de tablas. El componente de tabla conserva filas y celdas repetidas con identidades estables. La compresión de imágenes libera la memoria del bitmap decodificado y las URLs de objetos tanto al terminar como al fallar. Los generadores de plantillas conservan sus contratos públicos y el resultado generado, organizando las decisiones de formato en funciones pequeñas.

- [src/features/create/lib/readTextFile.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/readTextFile.ts)
- [src/features/create/lib/recoveredContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/recoveredContent.ts)
- [src/features/create/lib/captions.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/captions.ts)
- [src/features/create/model/useObjectUrl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/model/useObjectUrl.ts)
- [src/features/render/model/useContentHash.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/model/useContentHash.ts)
- [src/features/render/lib/mediaContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/mediaContent.ts)
- [src/features/render/lib/tableContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/tableContent.ts)
- [src/shared/ui/DataTableContent/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/ui/DataTableContent/index.tsx)

## Archivos relacionados

- [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/shared/lib/shorturl/shorturl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/shorturl/shorturl.ts)
- [src/pages/404.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/404.tsx)
- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/shorturl.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl.tsx)
- [.github/workflows/deploy.yml](https://github.com/Vidigal-code/git-page-link-create/blob/main/.github/workflows/deploy.yml)
- [src/features/shorturl/model/createCandidates.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/shorturl/model/createCandidates.ts)

## Navegación

- [Project guide](?menu=es&lang=es&id=9)
- [Source reference](?menu=es&lang=es&id=10)
