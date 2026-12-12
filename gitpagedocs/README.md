# git-page-link-create documentation

The configuration uses the key names checked by GitPageDocs 0.0.53. The application documentation version is **1.0.0**.

Use the official viewer. This repository does not deploy documentation.

The root configuration retains project identity, theme and version history. Official layout assets are pinned to `v0.0.33`. Markdown, route catalogs and interface strings remain in this folder.

## Reading and editing

- Start with [project context](docs/versions/1.0.0/pt/project-guide.md) or the [English guide](docs/versions/1.0.0/en/project-guide.md).
- Check [source reference](docs/versions/1.0.0/pt/source-reference.md) for declared dependencies, scripts, API routes and configuration names.
- Keep Portuguese, English and Spanish routes synchronized in `docs/versions/1.0.0/config.json`. Update the project guide, architecture, source reference and affected feature pages together when behavior changes.
- Validate JSON, Markdown links and route destinations before publishing. Never copy private environment files into documentation.

## Toolchain

The documentation CLI requires Node.js 20 or later. For application development, use Node.js 22.20 or Node.js 24; the deployment workflow uses Node.js 24. Inspect the pinned CLI version without regenerating project content:

```sh
npx --yes --package @gitpagedocs/cli@0.0.53 gitpagedocs version
```

The generic scaffold is a template, not an updater for project-specific prose. Review and merge defaults explicitly. `--push`, `deploy` and `pages deploy` publish changes and are outside this local editing workflow.

See the [GitPageDocs CLI documentation](https://github.com/Vidigal-code/git-page-docs/blob/main/cli/README.md) for configuration and command details.

## Fixed theme family and light/dark mode

`HideThemeSelector: true` hides the full theme picker and keeps the family selected by `ThemeDefault`. It still allows light/dark switching when that family has a valid pair. A different theme from the URL or browser storage cannot replace the fixed family.

`ThemeModeDefault` is the initial fallback. A valid mode from `modetheme=light` or `modetheme=dark` in the URL, a saved mode, or the reader’s toggle can select light/dark within that family. The selected mode survives reloads and document navigation. On narrow screens, open Menu to reach the standard control. Without a valid pair, the control is omitted.

Both entries in the layout catalog must enable `supportsLightAndDarkModes`, share the same nonempty `supportsLightAndDarkModesReference`, and declare opposite `mode` values (`light` and `dark`). This project uses the official paired catalog; keep its family and preferences when updating runtime or layout pins.

## Layout configuration

Layout settings use the official `gitpagelayouts/config.json` catalog, which contains `base`, `layouts` and `fallbackLayoutIds`. The upstream `gitpagelayouts/templates/`, `gitpagelayouts/docs/` and `gitpagelayouts/README.md` remain available. In the upstream GitPageDocs repository, `pnpm run layouts:sync` regenerates templates and layout documentation from that catalog. This application does not define that script.
