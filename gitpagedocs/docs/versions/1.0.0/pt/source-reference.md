# Referência do código — git-page-link-create

Inventário extraído dos manifests e das declarações do código. Versões com `^` ou `~` são intervalos declarados; o lockfile determina a versão resolvida.

Referência mantida com a árvore de trabalho e vinculada a `main`. GitPageDocs: `0.0.33`.

## Dependências e ferramentas

Use Node.js 22.20 ou Node.js 24 no desenvolvimento; a CI usa Node.js 24. As dependências exigem pelo menos Node.js 22.12.0.

| Pacote | Versão declarada | Origem |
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

A stack resolvida é Next.js 15.5.29, React 19.2.9, TypeScript 5.9.3 e styled-components 6.3.11. O lockfile é a fonte de verdade das versões instaladas.

Next.js e React permanecem nas linhas de versões compatíveis do projeto, com patches atualizados. SheetJS CE 0.20.3 vem da [distribuição oficial do SheetJS](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), pois o pacote público `xlsx` no npm não oferece essa versão. O override do pnpm seleciona PostCSS 8.5.34 para dependências anteriores de PostCSS 8, incluindo correções do parser e de source maps e preservando a compatibilidade com PostCSS 8; consulte o [changelog oficial](https://github.com/postcss/postcss/blob/main/CHANGELOG.md). O Next.js usa o suporte nativo do compilador a styled-components; não é necessário um plugin Babel separado.

Os demais overrides do pnpm são limitados às versões afetadas das dependências de padrões de arquivos usadas pela cobertura e pelo lint. As entradas específicas de `test-exclude` e `@typescript-eslint/typescript-estree` restringem o alcance da mudança; testes preservam o comportamento de inclusão, exclusão e padrões negados. Revise esses overrides em relação às versões oficiais ao atualizar as ferramentas.

## Comandos disponíveis

| Arquivo | Script | Comando |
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

`build` gera `out/` com `output: "export"`. `export` e `deploy` delegam a esse build e não publicam. `start` ainda aponta para `next start`, inadequado para exportação estática; sirva `out/` em uma hospedagem estática no caminho base configurado. A CI usa lockfile congelado e executa testes, lint e checagem de tipos antes de gerar e enviar o site.

Execute `pnpm run test:coverage` para gerar `coverage/lcov.info` com c8. Para verificar no navegador, gere o build, instale o Chromium com `pnpm exec playwright install chromium` e execute `pnpm run test:browser`. O Playwright serve o diretório exportado `out/` e verifica navegação por hash, sanitização e legendas locais no Chromium. O workflow de publicação executa a suíte unitária, lint, verificação de tipos e build; depois instala o Chromium com as dependências de sistema e exige a aprovação da suíte de navegador antes de enviar o site. Testes unitários e de componentes usam o runtime JSX automático do React por meio de `tests/tsconfig.json`.

Os testes de navegador aceitam `E2E_PORT`, `E2E_OUTPUT_DIR`, `E2E_BASE_PATH` e `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Os padrões estão em `tests/browser/server-config.ts` e `playwright.config.ts`. Use a mesma rota base do build exportado; o caminho de um executável de navegador personalizado é opcional.

## Rotas HTTP

A aplicação usa Next.js Pages Router e exportação estática. Este repositório não possui rotas de API, controllers de servidor, endpoints de banco de dados nem serviços de redirecionamento HTTP.

## Rotas da interface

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

## Configuração de ambiente

A configuração pública de build é definida por `next.config.js` e consumida por variáveis `NEXT_PUBLIC_` no código do navegador. Não coloque credenciais nesses valores.

| Variable | Origem |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | [src/shared/lib/basePath.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/basePath.ts) |
| `NEXT_PUBLIC_SITE_URL` | [src/pages/_app.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/_app.tsx), [src/pages/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/index.tsx) |
| `NODE_ENV` | [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js) |

## Testes existentes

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

## Manutenção da documentação e MCP local

O conteúdo funcional acima descreve este projeto. A configuração do visualizador acompanha o GitPageDocs **0.0.33**; ela não altera a versão da aplicação nem o diretório documental `1.0.0`.

Com `@gitpagedocs/cli` 0.0.33 instalado, execute na raiz deste repositório:

```sh
gitpagedocs mcp start
```

O cliente MCP inicia um processo stdio; não há porta HTTP nem opção `--cwd`. Configure o diretório de trabalho do processo como a raiz do projeto. `list_files`, `read_file` e os recursos `project://readme` e `project://structure` permitem inspecionar o conteúdo sem provedor externo. `write_file` grava o conteúdo completo do arquivo indicado, após revisão.

`update_documentation` chama um provedor e só substitui a região entre `gitpagedocs:start` e `gitpagedocs:end`; sem os marcadores, acrescenta uma região. Não use esse fluxo para substituir automaticamente estas páginas completas. `validate_docs` é uma revisão por provedor, não uma verificação determinística de todos os links. O comando `gitpagedocs docs` atualiza regiões de README/CONTRIBUTING/SECURITY com conteúdo padrão do GitPageDocs; não atualiza estas páginas específicas.

Antes de publicar, valide o JSON, os caminhos de todos os idiomas, o índice e os links no visualizador. A publicação usa o workflow do repositório; o pin do runtime precisa ser atualizado separadamente para uma release disponível. Preserve os menus, temas, ícones, caminhos públicos e a versão documental existentes.

O workflow `.github/workflows/deploy.yml` publica a aplicação Git Page Link Create. Ele não deve ser substituído por um workflow de documentação. Estas páginas GitPageDocs precisam de um destino de visualização próprio ou do visualizador de repositórios.
