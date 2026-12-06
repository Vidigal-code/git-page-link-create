# Layouts e temas

Esta pasta guarda o catálogo de temas e os arquivos de template usados pela aplicação.

## Arquivos

- `public/layouts/config.json` — catálogo de temas, padrões e limites
- `public/layouts/templates/*.json` — definições dos temas

## `config.json`

**Campos de nível superior**

- `hideThemeSelector` (boolean) — oculta o seletor de temas no cabeçalho
- `defaultLanguage` (string) — código do idioma padrão (ex.: `en`)
- `defaultTheme` (string) — id do tema padrão (deve existir em `themes`)
- `shortUrlRedirectDelaySeconds` (number) — contagem regressiva antes do redirecionamento de uma URL curta (0–60)
- `maxUrlLength` (object) — tamanho máximo da URL dos links gerados: `default` vale para todos os links; `html`, `markdown`, `csv`, `xlsx`, `image`, `pdf`, `video`, `audio` e `office` são opcionais e o substituem por tipo de conteúdo
- `themes` (array) — lista de temas disponíveis

**Campos de cada tema**

- `id` (string) — id único do tema
- `name` (string) — nome de exibição
- `author` (string)
- `file` (string) — caminho relativo a `public/layouts`
- `description` (string) — descrição curta
- `mode` (`"light"` | `"dark"`)
- `family` (string, opcional) — temas com a mesma família são as variantes clara e escura um do outro

## Estrutura do tema (templates)

Cada arquivo em `public/layouts/templates/` segue esta forma:

- **Metadados**: `id`, `name`, `author`, `version`, `mode`, `supportsLightAndDarkModes`
- **colors**: `background`, `primary`, `secondary`, `text`, `textSecondary`, `cardBackground`, `cardBorder`, `error`, `success`
- **typography**: `fontFamily`, `fontSize` (`small`, `base`, `medium`, `large`, `xlarge`)
- **components**: `header`, `footer`, `card`, `button`, `select`, `checkbox`, `headerControls?`
- **animations**: `enableTypingEffect`, `enableGlow`, `transitionDuration`

## Adicionar um tema

1. Crie um JSON em `public/layouts/templates/`.
2. Registre-o em `config.json` dentro de `themes`.
3. Recarregue a app e selecione o tema.
