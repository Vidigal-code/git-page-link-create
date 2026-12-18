# Conteúdo, arquivos e renderização

/create transforma entrada textual ou arquivos em payloads reconhecidos pelos renderizadores. O contrato de tipos fica em entities/content; compressão trabalha com bytes UTF-8, gzip e Base64URL. /render e /render-all têm atalhos /r e /ra, além das páginas específicas de áudio, vídeo, imagem, PDF e Office.

Markdown passa pelo parser Marked; CSV/planilhas usam os parsers correspondentes; Office tem módulos separados para payload/documento. A representação apropriada depende do tipo detectado e das opções da página. Conteúdo binário não deve passar por decodificação textual indiscriminada.

Falhas possíveis: token malformado, tipo não reconhecido, arquivo inválido, URL longa e recurso remoto bloqueado por CORS. Conteúdo compactado não é criptografado. Para analisar isolamento de HTML e outros formatos, consulte o renderizador específico; não assuma sanitização universal por usar Base64.

## Limites de renderização

Markdown e DOCX convertido passam por uma política compartilhada de sanitize-html antes da inserção de HTML. Marcações ativas e esquemas de URL inseguros são removidos, preservando a formatação de documento suportada. HTML bruto continua em um iframe com sandbox, scripts permitidos e sem `allow-same-origin`; ele não consegue ler o DOM da página principal nem seu armazenamento de mesma origem. Esse isolamento pode impedir HTML que espera acessar a página hospedeira. Recursos remotos ainda dependem de disponibilidade de rede e CORS, e a compressão não criptografa o conteúdo compartilhado.

Links aceitam os esquemas HTTP, HTTPS, mailto e tel, além de URLs relativas. Imagens preservam fontes HTTP/HTTPS e relativas; imagens data inline ficam limitadas a PNG, JPEG, GIF, WebP, AVIF e BMP em base64. Imagens data de SVG e HTML são removidas. As prévias de templates executam seus scripts em um sandbox com acesso de mesma origem, para seguir as métricas de dispositivo da página; o sandbox continua bloqueando pop-ups, formulários, downloads e navegação de nível superior.

## Navegação e prévias de mídia acessíveis

Os visualizadores `/r` e `/ra` respondem a mudanças do hash e à navegação de voltar/avançar do navegador. Substituir ou remover um payload limpa o conteúdo anterior. Valores de tabelas aparecem como texto, inclusive linhas repetidas e células com conteúdo parecido com HTML.

As prévias de áudio e vídeo em `/create` aceitam um arquivo local de legendas `.vtt`. É possível escolher o idioma, substituir ou remover as legendas sem alterar a mídia. O navegador carrega a faixa; arquivos inválidos e falhas de carregamento exibem um erro. A prévia de áudio também mostra a legenda ativa em texto. As legendas pertencem somente à prévia local e não entram nos links gerados. As URLs de objetos são liberadas ao substituir ou remover o recurso.

## Código e navegação

- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/shared/lib/contentHtml.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/contentHtml.ts)
- [src/entities/content/lib/contracts.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/entities/content/lib/contracts.ts)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/render-all/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render-all/index.tsx)
- [src/features/render-office/lib/officeDocument.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render-office/lib/officeDocument.ts)

- [Project guide](?menu=pt&lang=pt&id=9)
- [Source reference](?menu=pt&lang=pt&id=10)
