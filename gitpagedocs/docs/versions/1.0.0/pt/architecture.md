# Arquitetura da Aplicação

Aplicação estática para criar e compartilhar conteúdo em URLs: HTML, Markdown, tabelas, mídia, vagas, portfólios, páginas de links e conversas compartilhadas por link. Os dados podem viajar compactados no próprio link. Não existe API de persistência, conta autenticada ou banco de slugs neste repositório.

## Comportamento implementado

Next.js 15.5.29 com Pages Router, React 19.2.9, TypeScript 5.9.3 e styled-components 6.3.11 (versões resolvidas em pnpm-lock.yaml). `output: "export"` gera `out/`. Pako comprime, Marked interpreta Markdown, sanitize-html filtra Markdown e DOCX renderizados, PapaParse/XLSX leem tabelas, Mammoth interpreta DOCX, JSZip trabalha com arquivos compactados e qrcode gera códigos. `src/pages` contém as entradas das rotas; `features`, `entities`, `widgets` e `shared` separam fluxos, contratos de domínio, interface composta e utilitários reutilizáveis.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## Módulos dos fluxos

A criação separa a decodificação de conteúdo recuperado, a leitura de arquivos de texto, a validação de WebVTT e o ciclo de vida de URLs de objetos da composição da página. Os renderizadores compartilham sincronização do hash, resolução de mídia e conversão de tabelas. O componente de tabela mantém linhas e células repetidas com identidades estáveis. A compressão de imagens libera a memória do bitmap decodificado e as URLs de objetos tanto no sucesso quanto em falhas. Os geradores de templates preservam os contratos públicos e o resultado gerado, organizando as decisões de formatação em funções pequenas.

- [src/features/create/lib/readTextFile.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/readTextFile.ts)
- [src/features/create/lib/recoveredContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/recoveredContent.ts)
- [src/features/create/lib/captions.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/lib/captions.ts)
- [src/features/create/model/useObjectUrl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/create/model/useObjectUrl.ts)
- [src/features/render/model/useContentHash.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/model/useContentHash.ts)
- [src/features/render/lib/mediaContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/mediaContent.ts)
- [src/features/render/lib/tableContent.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render/lib/tableContent.ts)
- [src/shared/ui/DataTableContent/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/ui/DataTableContent/index.tsx)

## Arquivos relacionados

- [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/shared/lib/shorturl/shorturl.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/shorturl/shorturl.ts)
- [src/pages/404.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/404.tsx)
- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/shorturl.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/shorturl.tsx)
- [.github/workflows/deploy.yml](https://github.com/Vidigal-code/git-page-link-create/blob/main/.github/workflows/deploy.yml)
- [src/features/shorturl/model/createCandidates.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/shorturl/model/createCandidates.ts)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=9)
- [Source reference](?menu=pt&lang=pt&id=10)
