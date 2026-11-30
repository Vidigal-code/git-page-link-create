# git-page-link-create: Contexto e fluxos do projeto

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

## Contexto

Aplicação estática para criar e compartilhar conteúdo em URLs: HTML, Markdown, tabelas, mídia, vagas, portfólios, páginas de links e conversas compartilhadas por link. Os dados podem viajar compactados no próprio link. Não existe API de persistência, conta autenticada ou banco de slugs neste repositório.

## Stack e arquitetura

Next.js 15.5.29 com Pages Router, React 19.2.9, TypeScript 5.9.3 e styled-components 6.3.11 (versões resolvidas em pnpm-lock.yaml). `output: "export"` gera `out/`. Pako comprime, Marked interpreta Markdown, sanitize-html filtra Markdown e DOCX renderizados, PapaParse/XLSX leem tabelas, Mammoth interpreta DOCX, JSZip trabalha com arquivos compactados e qrcode gera códigos. `src/pages` contém as entradas das rotas; `features`, `entities`, `widgets` e `shared` separam fluxos, contratos de domínio, interface composta e utilitários reutilizáveis.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## Fluxos completos

1. /create recebe conteúdo ou arquivo → valida o formato → converte para texto ou bytes → gzip e Base64URL → URL de renderização. /render, /render-all, /r e /ra recuperam o payload; rotas de imagem, áudio, vídeo, PDF e Office escolhem a visualização apropriada. Consulte as páginas e utilitários vinculados para os parâmetros específicos de cada formato.

2. /shorturl-create codifica a URL reversivelmente. O token AT2 usa dicionário de prefixos, gzip e Base64URL; AT1/AT0 são formatos decimais legados. O decoder rejeita destinos fora de HTTP/HTTPS. /shorturl lê c/code, hash ou caminho; o fallback 404 recupera caminhos profundos no hosting estático. A navegação ocorre no navegador, sem resposta HTTP 302 de uma API. Compressão não garante URL menor em todos os casos.

   O codec compacto usa AT2 para conteúdo gzip e AT3 para conteúdo UTF-8 sem compressão quando `gzip: false`. Ambos mantêm o dicionário de prefixos e o transporte Base64URL. Links AT2 existentes e links decimais legados AT1/AT0 continuam legíveis. A decodificação rejeita payloads malformados e destinos fora de HTTP/HTTPS.

3. /create-jobs, /create-portfolio e /create-links coletam dados e geram HTML com link compartilhável. /chat-link mantém uma conversa local (transcript) serializada em payload v:1/messages e compactada no hash #d=chat-; novas mensagens exigem compartilhar o novo snapshot. Não há servidor de chat nem integração WhatsApp nessa página. QR Code apenas representa a URL.

4. buildShortUrlCandidates também gera refcodes, elimina links repetidos e ordena pelo comprimento. Transporte por caminho é limitado a códigos de até 1500 caracteres; há alternativa por hash. No modo instantRenderer, um refcode que representa caminho local pode abrir diretamente o renderizador. O resolvedor reconhece tokens AT e refcodes.

## Dados, segurança e limites

Base64URL/gzip não criptografam dados. Não coloque credenciais ou informação confidencial em links. HTML, documentos e URLs de terceiros são entrada não confiável; o comportamento de isolamento depende do renderizador e deve ser revisado antes de aceitar conteúdo sensível. A codificação limita o payload a 999.999 bytes; esse não é um limite do conteúdo descompactado; navegador, mensageiro e hospedagem podem impor limites menores à URL. Requisições remotas dependem de disponibilidade e CORS. O caminho de produção é /git-page-link-create.

Markdown e DOCX convertido passam por uma política compartilhada de sanitize-html antes da inserção de HTML. Marcações ativas e esquemas de URL inseguros são removidos, preservando a formatação de documento suportada. HTML bruto continua em um iframe com sandbox, scripts permitidos e sem `allow-same-origin`; ele não consegue ler o DOM da página principal nem seu armazenamento de mesma origem. Esse isolamento pode impedir HTML que espera acessar a página hospedeira. Recursos remotos ainda dependem de disponibilidade de rede e CORS, e a compressão não criptografa o conteúdo compartilhado.

## Execução, testes e operação

Use Node.js 22.20 ou Node.js 24 no desenvolvimento; a CI usa Node.js 24. As dependências exigem pelo menos Node.js 22.12.0.

Instale com `pnpm install --frozen-lockfile`; use `pnpm run dev` para desenvolvimento e `pnpm run build` para exportação estática. Os scripts `export` e `deploy` delegam ao build; eles não enviam arquivos à hospedagem. `next export` foi removido no Next.js 14 e `next start` não serve uma aplicação com `output: "export"`: sirva `out/` em uma hospedagem estática no caminho base configurado. Rode `pnpm test`, `pnpm run lint` e `pnpm run type-check`. A CI executa essas verificações antes de gerar e publicar o site; erros de tipos também interrompem o build. ESLint permanece uma verificação explícita separada. Um push para `main` aciona `deploy.yml` e republica a aplicação. Verifique Unicode, payloads inválidos, links profundos e documentos não confiáveis antes de publicar.

Execute `pnpm run test:coverage` para gerar `coverage/lcov.info` com c8. Para verificar no navegador, gere o build, instale o Chromium com `pnpm exec playwright install chromium` e execute `pnpm run test:browser`. O Playwright serve o diretório exportado `out/` e verifica navegação por hash, sanitização e legendas locais no Chromium. O workflow de publicação executa a suíte unitária, lint, verificação de tipos e build; depois instala o Chromium com as dependências de sistema e exige a aprovação da suíte de navegador antes de enviar o site. Testes unitários e de componentes usam o runtime JSX automático do React por meio de `tests/tsconfig.json`.

Next.js e React permanecem nas linhas de versões compatíveis do projeto, com patches atualizados. SheetJS CE 0.20.3 vem da [distribuição oficial do SheetJS](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), pois o pacote público `xlsx` no npm não oferece essa versão. O override do pnpm seleciona PostCSS 8.5.34 para dependências anteriores de PostCSS 8, incluindo correções do parser e de source maps e preservando a compatibilidade com PostCSS 8; consulte o [changelog oficial](https://github.com/postcss/postcss/blob/main/CHANGELOG.md). O Next.js usa o suporte nativo do compilador a styled-components; não é necessário um plugin Babel separado.

## Referência completa

Dependências, comandos, endpoints, variáveis, contratos e testes estão na [referência do código](?menu=pt&lang=pt&id=10).

## Fontes verificáveis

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

## Navegação da documentação com GitPageDocs 0.0.33

Este guia descreve o runtime GitPageDocs **0.0.33**. A versão documental deste projeto continua **1.0.0**. O visualizador oficial do GitPageDocs fornece o runtime; este repositório armazena o conteúdo e a configuração da documentação.

### Índice por tags

Em `gitpagedocs/docs/versions/1.0.0/config.json`, cada item de `routes-md` usa `RouteguideBrand: true` e `RouteGuideTags: ["h1", "h2", "h3"]`. O índice mantém os três primeiros níveis de títulos; os demais títulos continuam no documento. A grafia das propriedades diferencia maiúsculas e minúsculas.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitir `RouteGuideTags` preserva o comportamento legado, com `h1` até `h6`. Uma lista vazia (`[]`) remove as entradas automáticas por tag; marcadores explícitos configurados em `markdownMarkers.items` ainda podem compor o índice.

Para incluir outros elementos, acrescente nomes de tags permitidas pelo sanitizador, por exemplo `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` ou `"summary"`. Não existe curinga: `"*"`, tags perigosas e entradas inválidas são ignorados com diagnóstico. Incluir `p`, `li`, `div` ou `span` pode gerar muitas entradas; prefira somente as tags úteis para a leitura.

Os rótulos usam título, texto alternativo ou texto do elemento. Elementos vazios como `br`, `hr`, `img` e `input` podem usar o nome da tag. IDs automáticos são estáveis, únicos e separados por bloco. Use `markdownMarkers.items` quando precisar escolher uma ocorrência, definir rótulo próprio ou aplicar um destaque específico.

### Rolagem, telas pequenas e dobráveis

Com a rolagem do índice desbloqueada, o item ativo é centralizado, inclusive ao navegar por Anterior/Próximo. O cadeado preserva a posição escolhida manualmente no índice. Isso permite consultar outra parte do índice sem que o acompanhamento automático reposicione a lista.

Ao validar em celular, confira o menu recolhido, alvos de toque, foco por teclado, tabelas e blocos de código com rolagem horizontal. Em dispositivos dobráveis, repita a navegação com a tela dobrada e aberta, nas duas orientações, e confirme que o item ativo permanece acessível após a mudança de largura. Use o controle de pausa quando houver efeitos animados e respeite a preferência de movimento reduzido.

O GitPageDocs 0.0.33 usa `performance.mode: "auto"` nos efeitos dos temas: reduz moderadamente a densidade no desktop e usa um orçamento menor abaixo de 768px, mantendo as camadas do tema. Partículas ocultas ficam pausadas e retomam a mesma fase ao mudar a largura. Para manter a densidade completa, mescle `site.backgroundEffects.overrides.performance: { "mode": "full" }` em `gitpagedocs/config.json`; a mesma opção pode ser definida em `site.backgroundEffects.themes[themeId].performance`. Um override explícito de `layers` mantém a contagem completa quando não há mode definido nos overrides. Use `"auto"` explicitamente para aplicar o orçamento também às camadas personalizadas.

## Família de tema fixa e modo claro/escuro

`HideThemeSelector: true` oculta o seletor completo de temas e mantém a família escolhida por `ThemeDefault`. A alternância claro/escuro continua disponível quando essa família possui um par válido. Um tema diferente vindo da URL ou do armazenamento do navegador não substitui a família fixa.

`ThemeModeDefault` é o fallback inicial. Um modo válido em `modetheme=light` ou `modetheme=dark` na URL, um modo salvo ou o botão do leitor pode selecionar claro/escuro dentro dessa família. O modo escolhido permanece após recarregar e navegar entre documentos. Em telas estreitas, abra Menu para acessar o controle padrão. Sem um par válido, o controle não aparece.

As duas entradas do catálogo de layouts devem habilitar `supportsLightAndDarkModes`, compartilhar o mesmo `supportsLightAndDarkModesReference` não vazio e declarar valores opostos de `mode` (`light` e `dark`). Este projeto usa o catálogo oficial com pares; preserve sua família e preferências ao atualizar os pins do runtime ou dos layouts.

## Altura do guia lateral desktop

Em telas desktop com mais de 1024 pixels CSS, o guia lateral termina após o último item, sem se estender até o fim do artigo. Desde a 0.0.25, ele pode crescer até a altura disponível da janela abaixo do cabeçalho antes de precisar de rolagem interna. Esse layout lateral tem prioridade sobre `TocScrollMaxHeightDesktop`; o guia centralizado acima do conteúdo e os layouts de até 1024 pixels mantêm suas regras anteriores de dimensionamento. Uma pequena barra na cor do item ativo acompanha a seção marcada durante a rolagem. O indicador usa o acompanhamento de seções existente, sem animação contínua. No GitPageDocs 0.0.26, os guias laterais ganham mais 0.5rem de espaço abaixo do cabeçalho (8px com a fonte raiz padrão) e mantêm 1rem abaixo do cartão no limite da viewport. Esse ajuste vale somente acima de 1024 pixels CSS; os layouts menores são preservados.

## Controles de leitura no GitPageDocs 0.0.29

Desde a 0.0.27, Código fonte limita sua área de conteúdo à altura disponível da janela e mantém listas longas de arquivos e prévias com rolagem interna, quando essa visualização está habilitada. Desde a 0.0.28, o guia do documento reserva 1.5rem (24 pixels CSS com a fonte raiz padrão) entre os itens e a barra de rolagem. Chromium/WebKit usam uma barra de 4px onde há suporte; outros navegadores mantêm a barra fina nativa. O trilho transparente e o indicador translúcido acompanham o tema, e o modo de alto contraste preserva os controles nativos.

Na 0.0.29, Anterior, Próximo e Voltar ao topo ficam dentro do cartão Markdown, depois do conteúdo, com 8px de espaço no fluxo normal para não cobrir textos, tabelas ou código. Os botões com ícones seguem o visual compacto de copiar, baixar e tela cheia, com 36px no desktop e controles de toque preservados no celular. Configure `site.documentNavigation.position` como `left`, `center` ou `right`; o padrão é `center`. Os botões dos limites continuam desabilitados, e `site.backToTop.enabled` e `minPageHeightViewports` ainda controlam a exibição de Voltar ao topo.

O ícone padrão do modo foco é `LuScanEye`, diferente do ícone de tela cheia. Configurações explícitas de ícone ou texto continuam disponíveis em `site.icons.FocusMode`. Foco por teclado, preferência de movimento reduzido, traduções e regras de acesso ao conteúdo são preservados. Ao alterar a configuração, confira os três alinhamentos, o último parágrafo e os limites da navegação no desktop e no celular.

## Arquivos de código fonte e navegação da árvore no GitPageDocs 0.0.33

Desde a 0.0.30, Código fonte reconhece arquivos UTF-16LE e UTF-16BE pela marca de ordem de bytes (BOM). O visualizador remove a marca inicial e preserva acentos, texto de alfabetos não latinos e emoji. Arquivos sem BOM de UTF-16 continuam sendo decodificados como UTF-8, incluindo arquivos UTF-8 com BOM. Isso corrige a exibição de arquivos como um `.gitignore` em UTF-16 sem alterar o arquivo do repositório.

A árvore de arquivos permite rolagem horizontal e vertical e exibe os nomes completos de arquivos e pastas. Clicar na linha de uma pasta expande ou recolhe seus itens sem trocar o arquivo aberto nem o endereço atual. A listagem central, os caminhos de navegação e os resultados de pastas filtrados continuam permitindo navegar pelos diretórios. Confira nomes longos e pastas com vários níveis nas duas direções de rolagem; abrir e fechar uma pasta repetidamente deve preservar o arquivo selecionado e o endereço.

O visualizador não tenta adivinhar a codificação de arquivos UTF-16 sem BOM nem adiciona rotas de Código fonte automaticamente. Onde essa visualização estiver configurada, abra um `.gitignore` UTF-16 válido pela lista de diretórios e confira se `node_modules/` está legível. Confira também nomes ou conteúdos de arquivo com acentos, emoji e a volta ao diretório no desktop e no celular. A versão documental continua `1.0.0`.
