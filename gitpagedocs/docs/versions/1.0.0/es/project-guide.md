# git-page-link-create: Contexto y flujos del proyecto

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

## Contexto

Aplicación estática para crear y compartir contenido en URLs: HTML, Markdown, tablas, medios, empleos, portafolios, páginas de enlaces y conversaciones compartidas. Los datos pueden viajar comprimidos en el enlace. El repositorio no tiene API de persistencia, cuentas autenticadas ni base de slugs.

## Stack y arquitectura

Next.js 15.5.29 con Pages Router, React 19.2.9, TypeScript 5.9.3 y styled-components 6.3.11 (versiones resueltas en pnpm-lock.yaml). `output: "export"` genera `out/`. Pako comprime, Marked interpreta Markdown, sanitize-html filtra Markdown y DOCX renderizados, PapaParse/XLSX leen tablas, Mammoth lee DOCX, JSZip maneja archivos y qrcode genera códigos. `src/pages` contiene las entradas de rutas; `features`, `entities`, `widgets` y `shared` separan flujos, contratos de dominio, interfaz compuesta y utilidades reutilizables.

```mermaid
flowchart LR
  Input[Content or file] --> Encode[gzip and Base64URL]
  Encode --> Link[Shareable URL or QR]
  Link --> Decode[Browser decoder]
  Decode --> Render[Viewer]
  Decode --> Navigate[HTTP or HTTPS destination]
```

## Flujos completos

1. /create recibe contenido o archivo → valida formato → convierte a texto/bytes → gzip y Base64URL → URL de renderizado. /render, /render-all, /r y /ra recuperan el payload; rutas de imagen, audio, vídeo, PDF y Office seleccionan el visor. Las páginas y utilidades enlazadas definen sus parámetros.

2. /shorturl-create codifica la URL reversiblemente. AT2 usa diccionario de prefijos, gzip y Base64URL; AT1/AT0 son formatos decimales antiguos. El decoder rechaza destinos ajenos a HTTP/HTTPS. /shorturl lee c/code, hash o ruta; el fallback 404 recupera rutas profundas. La navegación ocurre en el navegador, sin HTTP 302 de una API. Comprimir no siempre reduce la URL.

   El codec compacto usa AT2 para contenido gzip y AT3 para contenido UTF-8 sin compresión cuando `gzip: false`. Ambos mantienen el diccionario de prefijos y el transporte Base64URL. Los enlaces AT2 existentes y los enlaces decimales antiguos AT1/AT0 siguen siendo legibles. La decodificación rechaza payloads malformados y destinos ajenos a HTTP/HTTPS.

3. /create-jobs, /create-portfolio y /create-links recogen datos y generan HTML compartible. /chat-link mantiene transcript local serializado como v:1/messages y comprimido en #d=chat-; mensajes nuevos requieren compartir el nuevo snapshot. No tiene servidor de chat ni integración WhatsApp. Un QR solo representa la URL.

4. buildShortUrlCandidates también genera refcodes, elimina duplicados y ordena por longitud. Transporte por ruta limita códigos a 1500 caracteres; hay alternativa por hash. En instantRenderer un refcode de ruta local puede abrir directamente el renderizador. El resolvedor reconoce AT y refcodes.

## Datos, seguridad y límites

Base64URL/gzip no cifran datos. No incluya credenciales ni información confidencial en enlaces. HTML, documentos y URLs externos son entrada no confiable; el aislamiento depende del renderizador. La codificación limita el payload a 999.999 bytes; no es un límite del contenido descomprimido; navegador, mensajería y hosting pueden imponer límites menores. Solicitudes remotas dependen de disponibilidad y CORS. La base de producción es /git-page-link-create.

Markdown y DOCX convertido pasan por una política compartida de sanitize-html antes de insertar HTML. Se eliminan el marcado activo y los esquemas de URL inseguros, conservando el formato de documento admitido. El HTML sin procesar sigue en un iframe con sandbox, scripts permitidos y sin `allow-same-origin`; no puede leer el DOM de la página principal ni su almacenamiento del mismo origen. Este aislamiento puede impedir HTML que espera acceder a la página anfitriona. Los recursos remotos siguen dependiendo de la disponibilidad de red y CORS, y la compresión no cifra el contenido compartido.

## Ejecución, pruebas y operación

Use Node.js 22.20 o Node.js 24 para desarrollo; CI usa Node.js 24. Las dependencias requieren al menos Node.js 22.12.0.

Instale con `pnpm install --frozen-lockfile`; use `pnpm run dev` para desarrollo y `pnpm run build` para exportación estática. Los scripts `export` y `deploy` delegan al build; no suben archivos al alojamiento. `next export` se eliminó en Next.js 14 y `next start` no sirve una aplicación con `output: "export"`: sirva `out/` en un alojamiento estático bajo la ruta base configurada. Ejecute `pnpm test`, `pnpm run lint` y `pnpm run type-check`. CI ejecuta estas comprobaciones antes de generar y publicar el sitio; los errores de tipos también interrumpen el build. ESLint sigue siendo una comprobación explícita separada. Un push a `main` activa `deploy.yml` y vuelve a publicar la aplicación. Compruebe Unicode, payloads inválidos, rutas profundas y documentos no confiables antes de publicar.

Ejecute `pnpm run test:coverage` para generar `coverage/lcov.info` con c8. Para comprobar el navegador, genere el build, instale Chromium con `pnpm exec playwright install chromium` y ejecute `pnpm run test:browser`. Playwright sirve el directorio exportado `out/` y comprueba navegación por hash, sanitización y subtítulos locales en Chromium. El workflow de publicación ejecuta la suite unitaria, lint, comprobación de tipos y build; después instala Chromium con sus dependencias del sistema y exige que la suite de navegador pase antes de subir el sitio. Las pruebas unitarias y de componentes usan el runtime JSX automático de React mediante `tests/tsconfig.json`.

Next.js y React permanecen en las líneas de versiones compatibles del proyecto, con parches actualizados. SheetJS CE 0.20.3 procede de la [distribución oficial de SheetJS](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/), porque el paquete público `xlsx` de npm no ofrece esa versión. El override de pnpm selecciona PostCSS 8.5.34 para dependencias anteriores de PostCSS 8, incorporando correcciones del parser y de source maps y conservando la compatibilidad con PostCSS 8; consulte el [changelog oficial](https://github.com/postcss/postcss/blob/main/CHANGELOG.md). Next.js usa el soporte nativo del compilador para styled-components; no se requiere un plugin Babel separado.

## Referencia completa

Dependencias, comandos, endpoints, variables, contratos y pruebas están en la [referencia del código](?menu=es&lang=es&id=10).

## Fuentes verificables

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

## Navegación de la documentación con GitPageDocs 0.0.33

Esta guía describe el runtime GitPageDocs **0.0.33**. La versión documental de este proyecto sigue siendo **1.0.0**. El visor oficial de GitPageDocs proporciona el runtime; este repositorio almacena el contenido y la configuración de la documentación.

### Índice por etiquetas

En `gitpagedocs/docs/versions/1.0.0/config.json`, cada elemento de `routes-md` utiliza `RouteguideBrand: true` y `RouteGuideTags: ["h1", "h2", "h3"]`. El índice incluye los tres primeros niveles de encabezados; los demás permanecen en el documento. Los nombres de propiedades distinguen mayúsculas y minúsculas.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitir `RouteGuideTags` conserva el comportamiento anterior, de `h1` a `h6`. Una lista vacía (`[]`) elimina las entradas automáticas por etiqueta; los marcadores explícitos configurados en `markdownMarkers.items` todavía pueden formar parte del índice.

Para incluir otros elementos, añada nombres de etiquetas permitidas por el sanitizador, como `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` o `"summary"`. No hay comodines: `"*"`, las etiquetas peligrosas y las entradas inválidas se ignoran con un diagnóstico. Incluir `p`, `li`, `div` o `span` puede generar muchas entradas; seleccione solo las etiquetas útiles para la lectura.

Los rótulos usan título, texto alternativo o texto del elemento. Los elementos vacíos como `br`, `hr`, `img` e `input` pueden usar el nombre de la etiqueta. Los IDs automáticos son estables, únicos y separados por bloque. Utilice `markdownMarkers.items` para elegir una ocurrencia, definir un rótulo propio o aplicar un resaltado específico.

### Desplazamiento, pantallas pequeñas y plegables

Con el desplazamiento del índice desbloqueado, la entrada activa queda centrada, incluso al navegar con Anterior/Siguiente. El candado conserva la posición elegida manualmente en el índice. Esto permite consultar otra parte del índice sin que el seguimiento automático desplace la lista.

Al validar en un móvil, revise el menú contraído, las áreas táctiles, el foco del teclado, las tablas y los bloques de código con desplazamiento horizontal. En dispositivos plegables, repita la navegación con la pantalla plegada y abierta, en ambas orientaciones, y compruebe que la entrada activa siga accesible tras cambiar el ancho. Utilice el control de pausa cuando haya efectos animados y respete la preferencia de movimiento reducido.

GitPageDocs 0.0.33 utiliza `performance.mode: "auto"` para los efectos de los temas: reduce moderadamente la densidad en escritorio y utiliza un presupuesto menor por debajo de 768px, conservando las capas del tema. Las partículas ocultas se pausan y retoman la misma fase al cambiar el ancho. Para mantener la densidad completa, combine `site.backgroundEffects.overrides.performance: { "mode": "full" }` con `gitpagedocs/config.json`; la misma opción está disponible en `site.backgroundEffects.themes[themeId].performance`. Un override explícito de `layers` conserva la cantidad completa cuando no se define mode en los overrides. Seleccione `"auto"` explícitamente para aplicar el presupuesto también a las capas personalizadas.

## Familia de tema fija y modo claro/oscuro

`HideThemeSelector: true` oculta el selector completo de temas y mantiene la familia elegida por `ThemeDefault`. La alternancia claro/oscuro sigue disponible cuando esa familia tiene un par válido. Un tema diferente procedente de la URL o del almacenamiento del navegador no sustituye la familia fija.

`ThemeModeDefault` es el valor inicial de respaldo. Un modo válido en `modetheme=light` o `modetheme=dark` de la URL, un modo guardado o el botón del lector puede seleccionar claro/oscuro dentro de esa familia. El modo elegido se conserva al recargar y navegar entre documentos. En pantallas estrechas, abra Menu para acceder al control estándar. Sin un par válido, el control no aparece.

Las dos entradas del catálogo de layouts deben habilitar `supportsLightAndDarkModes`, compartir el mismo `supportsLightAndDarkModesReference` no vacío y declarar valores opuestos de `mode` (`light` y `dark`). Este proyecto utiliza el catálogo oficial con pares; conserve su familia y preferencias al actualizar los pins del runtime o de los layouts.

## Altura de la guía lateral de escritorio

En pantallas de escritorio con más de 1024 píxeles CSS, la guía lateral termina después de su última entrada, sin extenderse hasta el final del artículo. Desde 0.0.25, puede crecer hasta la altura disponible de la ventana debajo de la cabecera antes de necesitar desplazamiento interno. Este diseño lateral tiene prioridad sobre `TocScrollMaxHeightDesktop`; la guía centrada encima del contenido y los diseños de hasta 1024 píxeles mantienen sus reglas de tamaño anteriores. Una pequeña barra con el color de la entrada activa sigue la sección marcada al desplazarse. El indicador utiliza el seguimiento de secciones existente, sin animación continua. En GitPageDocs 0.0.26, las guías laterales ganan 0.5rem adicionales de espacio debajo de la cabecera (8px con la fuente raíz predeterminada) y conservan 1rem debajo de la tarjeta en el límite de la ventana. Este ajuste se aplica solo por encima de 1024 píxeles CSS; los diseños menores se mantienen.

## Controles de lectura en GitPageDocs 0.0.29

Desde 0.0.27, Código fuente limita su área de contenido a la altura disponible de la ventana y desplaza internamente las listas largas de archivos y las vistas previas, cuando esta vista está habilitada. Desde 0.0.28, la guía del documento reserva 1.5rem (24 píxeles CSS con la fuente raíz predeterminada) entre las entradas y la barra de desplazamiento. Chromium/WebKit usan una barra de 4px cuando existe soporte; otros navegadores conservan la barra fina nativa. La pista transparente y el indicador translúcido siguen el tema, y el modo de alto contraste mantiene los controles nativos.

En 0.0.29, Anterior, Siguiente y Volver arriba quedan dentro de la tarjeta Markdown, después del contenido, con 8px de espacio en el flujo normal para no cubrir texto, tablas ni código. Los botones con iconos siguen el aspecto compacto de copiar, descargar y pantalla completa, con 36px en escritorio y controles táctiles preservados en móvil. Configura `site.documentNavigation.position` como `left`, `center` o `right`; el valor predeterminado es `center`. Los botones de los límites siguen deshabilitados, y `site.backToTop.enabled` y `minPageHeightViewports` todavía controlan la aparición de Volver arriba.

El icono predeterminado del modo de enfoque es `LuScanEye`, distinto del icono de pantalla completa. Las opciones explícitas de icono o texto siguen disponibles en `site.icons.FocusMode`. Se conservan el foco por teclado, la preferencia de movimiento reducido, las traducciones y las reglas de acceso al contenido. Al cambiar la configuración, comprueba las tres alineaciones, el último párrafo y los límites de navegación en escritorio y móvil.

## Archivos de código fuente y navegación del árbol en GitPageDocs 0.0.33

Desde 0.0.30, Código fuente reconoce archivos UTF-16LE y UTF-16BE por su marca de orden de bytes (BOM). El visor elimina la marca inicial y conserva acentos, texto de alfabetos no latinos y emoji. Los archivos sin BOM de UTF-16 siguen decodificándose como UTF-8, incluidos los archivos UTF-8 con BOM. Esto corrige la visualización de archivos como un `.gitignore` en UTF-16 sin modificar el archivo del repositorio.

El árbol de archivos permite desplazarse horizontal y verticalmente y muestra los nombres completos de archivos y carpetas. Al hacer clic en la fila de una carpeta se expanden o contraen sus elementos sin sustituir el archivo abierto ni cambiar la dirección actual. La lista central, las rutas de navegación y los resultados filtrados de carpetas siguen permitiendo navegar por los directorios. Comprueba nombres largos y carpetas con varios niveles en ambas direcciones de desplazamiento; abrir y cerrar una carpeta repetidamente debe conservar el archivo seleccionado y la dirección.

El visor no intenta adivinar la codificación de archivos UTF-16 sin BOM ni añade rutas de Código fuente automáticamente. Donde esté configurada esta vista, abre un `.gitignore` UTF-16 válido desde la lista de directorios y comprueba que `node_modules/` sea legible. Comprueba también nombres o contenidos de archivo con acentos, emoji y la vuelta al directorio en escritorio y móvil. La versión documental sigue siendo `1.0.0`.
