# Layouts y temas

Esta carpeta guarda el catálogo de temas y los archivos de plantilla usados por la app.

## Archivos

- `public/layouts/config.json` — catálogo de temas, valores por defecto y límites
- `public/layouts/templates/*.json` — definiciones de los temas

## `config.json`

**Campos de nivel superior**

- `hideThemeSelector` (boolean) — oculta el selector de temas en el encabezado
- `defaultLanguage` (string) — código del idioma por defecto (p. ej., `en`)
- `defaultTheme` (string) — id del tema por defecto (debe existir en `themes`)
- `shortUrlRedirectDelaySeconds` (number) — cuenta regresiva antes de redirigir una URL corta (0–60)
- `maxUrlLength` (object) — longitud máxima de la URL de los enlaces generados: `default` se aplica a todos los enlaces; `html`, `markdown`, `csv`, `xlsx`, `image`, `pdf`, `video`, `audio` y `office` son opcionales y lo reemplazan por tipo de contenido
- `themes` (array) — lista de temas disponibles

**Campos de cada tema**

- `id` (string) — id único del tema
- `name` (string) — nombre visible
- `author` (string)
- `file` (string) — ruta relativa a `public/layouts`
- `description` (string) — descripción corta
- `mode` (`"light"` | `"dark"`)
- `family` (string, opcional) — los temas con la misma familia son las variantes clara y oscura entre sí

## Estructura del tema (templates)

Cada archivo en `public/layouts/templates/` sigue esta forma:

- **Metadatos**: `id`, `name`, `author`, `version`, `mode`, `supportsLightAndDarkModes`
- **colors**: `background`, `primary`, `secondary`, `text`, `textSecondary`, `cardBackground`, `cardBorder`, `error`, `success`
- **typography**: `fontFamily`, `fontSize` (`small`, `base`, `medium`, `large`, `xlarge`)
- **components**: `header`, `footer`, `card`, `button`, `select`, `checkbox`, `headerControls?`
- **animations**: `enableTypingEffect`, `enableGlow`, `transitionDuration`

## Añadir un tema

1. Crea un JSON en `public/layouts/templates/`.
2. Regístralo en `config.json` dentro de `themes`.
3. Recarga la app y selecciona el tema.
