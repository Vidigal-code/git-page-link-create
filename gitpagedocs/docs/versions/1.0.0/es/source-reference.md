# Referencia del código — git-page-link-create

Inventario extraído de manifests y declaraciones del código. Las versiones con `^` o `~` son rangos declarados; el lockfile determina la versión resuelta.

Referencia mantenida con el árbol de trabajo y enlazada a `main`. GitPageDocs: `0.0.33`.

## Dependencias y herramientas

Use Node.js 22.20 o Node.js 24 para desarrollo; CI usa Node.js 24. Las dependencias requieren al menos Node.js 22.12.0.

| Paquete | Versión declarada | Origen |
| --- | --- | --- |
| `jszip` | `^3.10.1` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `mammoth` | `^1.11.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `marked` | `^15.0.7` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `next` | `^15.1.7` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `pako` | `^2.1.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `papaparse` | `^5.5.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `qrcode` | `^1.5.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react` | `^19.0.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react-dom` | `^19.0.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `react-icons` | `^5.4.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `sanitize-html` | `^2.18.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `styled-components` | `^6.3.11` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `xlsx` | `^0.18.5` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / dependencies |
| `@types/node` | `^22.13.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/pako` | `^2.0.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/papaparse` | `^5.5.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/qrcode` | `^1.5.6` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/react` | `^19.0.8` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/react-dom` | `^19.0.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `@types/sanitize-html` | `^2.16.2` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `babel-plugin-styled-components` | `^2.1.4` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `eslint` | `^9.20.1` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `eslint-config-next` | `^15.1.7` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `tsx` | `^4.21.0` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |
| `typescript` | `^5.7.3` | [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) / devDependencies |

La stack resuelta es Next.js 15.5.12, React 19.2.4, TypeScript 5.9.3 y styled-components 6.3.11. El lockfile es la fuente de verdad de las versiones instaladas.

## Comandos disponibles

| Archivo | Script | Comando |
| --- | --- | --- |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `dev` | `next dev` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `build` | `next build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `export` | `npm run build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `deploy` | `npm run build` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `start` | `next start` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `lint` | `eslint .` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `type-check` | `tsc --noEmit` |
| [package.json](https://github.com/Vidigal-code/git-page-link-create/blob/main/package.json) | `test` | `node --import tsx --test "tests/**/*.test.ts"` |

`build` genera `out/` con `output: "export"`. `export` y `deploy` delegan a ese build y no publican. `start` todavía apunta a `next start`, inadecuado para exportación estática; sirva `out/` en un alojamiento estático bajo la ruta base configurada. CI usa un lockfile congelado y ejecuta pruebas, lint y comprobación de tipos antes de generar y subir el sitio.

## Rutas HTTP

La aplicación usa Next.js Pages Router y exportación estática. Este repositorio no tiene rutas de API, controllers de servidor, endpoints de base de datos ni servicios de redirección HTTP.

## Rutas de interfaz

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

## Configuración del entorno

La configuración pública de build se define en `next.config.js` y se consume mediante variables `NEXT_PUBLIC_` en el código del navegador. No incluya credenciales en estos valores.

| Variable | Origen |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | [src/shared/lib/basePath.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/shared/lib/basePath.ts) |
| `NEXT_PUBLIC_SITE_URL` | [src/pages/_app.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/_app.tsx), [src/pages/index.tsx](https://github.com/Vidigal-code/git-page-link-create/blob/main/src/pages/index.tsx) |
| `NODE_ENV` | [next.config.js](https://github.com/Vidigal-code/git-page-link-create/blob/main/next.config.js) |

## Pruebas existentes

- [tests/content-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/content-contracts.test.ts)
- [tests/content-html.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/content-html.test.ts)
- [tests/office-rendering.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/office-rendering.test.ts)
- [tests/richtext-formatting.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/richtext-formatting.test.ts)
- [tests/shorturl-contracts.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/shorturl-contracts.test.ts)
- [tests/template-preview.test.ts](https://github.com/Vidigal-code/git-page-link-create/blob/main/tests/template-preview.test.ts)

## Mantenimiento de la documentación y MCP local

El contenido funcional anterior describe este proyecto. La configuración del visor corresponde a GitPageDocs **0.0.33**; no cambia la versión de la aplicación ni el directorio documental `1.0.0`.

Con `@gitpagedocs/cli` 0.0.33 instalado, ejecute desde la raíz de este repositorio:

```sh
gitpagedocs mcp start
```

El cliente MCP inicia un proceso stdio; no hay puerto HTTP ni opción `--cwd`. Configure el directorio de trabajo del proceso como la raíz del proyecto. `list_files`, `read_file` y los recursos `project://readme` y `project://structure` permiten inspeccionar contenido sin proveedor externo. `write_file` escribe el contenido completo del archivo indicado, después de revisarlo.

`update_documentation` llama a un proveedor y solo sustituye la región entre `gitpagedocs:start` y `gitpagedocs:end`; sin esos marcadores, añade una región. No utilice ese flujo para sustituir automáticamente estas páginas completas. `validate_docs` es una revisión por proveedor, no una verificación determinística de todos los enlaces. El comando `gitpagedocs docs` actualiza regiones de README/CONTRIBUTING/SECURITY con contenido estándar de GitPageDocs; no actualiza estas páginas específicas.

Antes de publicar, valide el JSON, las rutas de todos los idiomas, el índice y los enlaces en el visor. La publicación utiliza el workflow del repositorio; el pin del runtime debe actualizarse por separado a una release disponible. Conserve los menús, temas, iconos, rutas públicas y la versión documental existentes.

El workflow `.github/workflows/deploy.yml` publica la aplicación Git Page Link Create. No debe sustituirse por un workflow de documentación. Estas páginas GitPageDocs requieren un destino de visualización propio o el visor de repositorios.
