# Contenido, archivos y renderizado

/create transforma texto/archivos en payloads. El contrato de tipos está en entities/content; compresión usa bytes UTF-8, gzip y Base64URL. /render y /render-all tienen alias /r y /ra, más páginas audio/vídeo/imagen/PDF/Office.

Markdown usa Marked; CSV/hojas sus parsers; Office separa payload/documento. Representación depende del tipo/opciones. No decodifique binarios indiscriminadamente como texto.

Fallos: tokens malformados, tipos desconocidos, archivos inválidos, URLs largas y CORS. Compresión no cifra. Revise aislamiento por renderizador; Base64 no implica sanitización universal.

## Límites de renderizado

Markdown y DOCX convertido pasan por una política compartida de sanitize-html antes de insertar HTML. Se eliminan el marcado activo y los esquemas de URL inseguros, conservando el formato de documento admitido. El HTML sin procesar sigue en un iframe con sandbox, scripts permitidos y sin `allow-same-origin`; no puede leer el DOM de la página principal ni su almacenamiento del mismo origen. Este aislamiento puede impedir HTML que espera acceder a la página anfitriona. Los recursos remotos siguen dependiendo de la disponibilidad de red y CORS, y la compresión no cifra el contenido compartido.

Los enlaces admiten los esquemas HTTP, HTTPS, mailto y tel, además de URLs relativas. Las imágenes conservan fuentes HTTP/HTTPS y relativas; las imágenes data inline se limitan a PNG, JPEG, GIF, WebP, AVIF y BMP en base64. Se eliminan imágenes data de SVG y HTML. Las vistas previas de plantillas ejecutan sus scripts en un sandbox con acceso del mismo origen, para seguir las métricas de dispositivo de la página; el sandbox sigue bloqueando ventanas emergentes, formularios, descargas y navegación de nivel superior.

## Navegación y vistas previas accesibles

Los visores `/r` y `/ra` responden a cambios del hash y a la navegación atrás/adelante del navegador. Sustituir o eliminar un payload borra el contenido anterior. Los valores de las tablas se muestran como texto, incluidas filas repetidas y celdas con contenido parecido a HTML.

Las vistas previas de audio y vídeo en `/create` aceptan un archivo local de subtítulos `.vtt`. Se puede elegir el idioma, sustituirlo o eliminarlo sin cambiar el medio. El navegador carga la pista; los archivos inválidos y los fallos de carga muestran un error. La vista previa de audio también presenta el subtítulo activo como texto. Los subtítulos pertenecen solo a la vista previa local y no se incluyen en los enlaces generados. Las URLs de objetos se liberan al sustituir o eliminar el recurso.

## Código y navegación

- [src/pages/create.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/create.tsx)
- [src/shared/lib/contentHtml.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/contentHtml.ts)
- [src/entities/content/lib/contracts.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/entities/content/lib/contracts.ts)
- [src/shared/lib/compression.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/compression.ts)
- [src/pages/render/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render/index.tsx)
- [src/pages/render-all/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/render-all/index.tsx)
- [src/features/render-office/lib/officeDocument.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/features/render-office/lib/officeDocument.ts)

- [Project guide](?menu=es&lang=es&id=9)
- [Source reference](?menu=es&lang=es&id=10)
