# Layouts & Themes

This folder stores the theme catalog and template files used by the app.

## Files

- `public/layouts/config.json` — theme catalog, defaults, and limits
- `public/layouts/templates/*.json` — theme definitions

## `config.json`

**Top-level fields**

- `hideThemeSelector` (boolean) — hide the theme selector in the header
- `defaultLanguage` (string) — default language code (e.g., `en`)
- `defaultTheme` (string) — default theme id (must exist in `themes`)
- `shortUrlRedirectDelaySeconds` (number) — countdown before a short URL redirects (0–60)
- `maxUrlLength` (object) — maximum allowed URL length for generated links: `default` applies to every link; optional `html`, `markdown`, `csv`, `xlsx`, `image`, `pdf`, `video`, `audio` and `office` override it per content type
- `themes` (array) — list of available themes

**Theme item fields**

- `id` (string) — unique theme id
- `name` (string) — display name
- `author` (string)
- `file` (string) — path relative to `public/layouts`
- `description` (string) — short description
- `mode` (`"light"` | `"dark"`)
- `family` (string, optional) — themes with the same family are the light and dark variants of each other

## Theme template structure

Each file in `public/layouts/templates/` follows this shape:

- **Metadata**: `id`, `name`, `author`, `version`, `mode`, `supportsLightAndDarkModes`
- **colors**: `background`, `primary`, `secondary`, `text`, `textSecondary`, `cardBackground`, `cardBorder`, `error`, `success`
- **typography**: `fontFamily`, `fontSize` (`small`, `base`, `medium`, `large`, `xlarge`)
- **components**: `header`, `footer`, `card`, `button`, `select`, `checkbox`, `headerControls?`
- **animations**: `enableTypingEffect`, `enableGlow`, `transitionDuration`

## Add a new theme

1. Create a JSON file in `public/layouts/templates/`.
2. Add it to `config.json` under `themes`.
3. Refresh the app and select the new theme.
