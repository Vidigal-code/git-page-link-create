import { withBasePath } from './basePath';

const CONFIG_PATH = '/layouts/config.json';
const MAX_REDIRECT_DELAY_SECONDS = 60;

export const URL_LENGTH_KINDS = ['html', 'markdown', 'csv', 'xlsx', 'image', 'pdf', 'video', 'audio', 'office'] as const;
export type UrlLengthKind = (typeof URL_LENGTH_KINDS)[number];
export type ThemeMode = 'light' | 'dark';

export interface ThemeCatalogEntry {
    id: string;
    name: string;
    file: string;
    mode: ThemeMode;
    author?: string;
    description?: string;
    /** Themes sharing a family are the light and dark variants of each other. */
    family?: string;
}

export interface LayoutsConfig {
    hideThemeSelector: boolean;
    defaultLanguage: string;
    defaultTheme: string;
    shortUrlRedirectDelaySeconds: number;
    /** `default` applies to every kind of link without an explicit override. */
    maxUrlLength: { default: number } & Partial<Record<UrlLengthKind, number>>;
    themes: ThemeCatalogEntry[];
}

export const DEFAULT_LAYOUTS_CONFIG: LayoutsConfig = {
    hideThemeSelector: false,
    defaultLanguage: 'en',
    defaultTheme: 'matrix-dark',
    shortUrlRedirectDelaySeconds: 5,
    maxUrlLength: { default: 8000 },
    themes: [],
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim() ? value : undefined;
}

function readPositiveInteger(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : undefined;
}

function parseTheme(value: unknown): ThemeCatalogEntry | null {
    if (!isRecord(value)) return null;
    const id = readString(value.id);
    const name = readString(value.name);
    const file = readString(value.file);
    const { mode } = value;
    if (!id || !name || !file || (mode !== 'light' && mode !== 'dark')) return null;
    return {
        id, name, file, mode,
        author: readString(value.author),
        description: readString(value.description),
        family: readString(value.family),
    };
}

function parseMaxUrlLength(value: unknown): LayoutsConfig['maxUrlLength'] {
    const source = isRecord(value) ? value : {};
    const limits: LayoutsConfig['maxUrlLength'] = {
        default: readPositiveInteger(source.default) ?? DEFAULT_LAYOUTS_CONFIG.maxUrlLength.default,
    };
    for (const kind of URL_LENGTH_KINDS) {
        const limit = readPositiveInteger(source[kind]);
        if (limit) limits[kind] = limit;
    }
    return limits;
}

function parseRedirectDelay(value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_LAYOUTS_CONFIG.shortUrlRedirectDelaySeconds;
    return Math.max(0, Math.min(MAX_REDIRECT_DELAY_SECONDS, Math.floor(value)));
}

/** Validates raw configuration data, replacing missing or invalid fields with defaults. */
export function parseLayoutsConfig(data: unknown): LayoutsConfig {
    if (!isRecord(data)) return DEFAULT_LAYOUTS_CONFIG;
    const themes = Array.isArray(data.themes)
        ? data.themes.map(parseTheme).filter((theme): theme is ThemeCatalogEntry => theme !== null)
        : [];
    return {
        hideThemeSelector: data.hideThemeSelector === true,
        defaultLanguage: readString(data.defaultLanguage) ?? DEFAULT_LAYOUTS_CONFIG.defaultLanguage,
        defaultTheme: readString(data.defaultTheme) ?? DEFAULT_LAYOUTS_CONFIG.defaultTheme,
        shortUrlRedirectDelaySeconds: parseRedirectDelay(data.shortUrlRedirectDelaySeconds),
        maxUrlLength: parseMaxUrlLength(data.maxUrlLength),
        themes,
    };
}

let currentConfig = DEFAULT_LAYOUTS_CONFIG;
let pendingLoad: Promise<LayoutsConfig> | null = null;

async function fetchLayoutsConfig(): Promise<LayoutsConfig> {
    const response = await fetch(withBasePath(CONFIG_PATH));
    if (!response.ok) throw new Error(`Layouts configuration request failed with status ${response.status}`);
    return parseLayoutsConfig(await response.json());
}

/**
 * Loads the layouts configuration once and shares it between callers.
 * When it cannot be loaded the failure is logged and the defaults stay active; the next call retries.
 */
export function loadLayoutsConfig(): Promise<LayoutsConfig> {
    pendingLoad ??= fetchLayoutsConfig()
        .then((config) => {
            currentConfig = config;
            return config;
        })
        .catch((error: unknown) => {
            pendingLoad = null;
            console.error('Could not load the layouts configuration; using defaults.', error);
            return currentConfig;
        });
    return pendingLoad;
}

/** Returns the loaded configuration, or the defaults while it has not been loaded. */
export function getLayoutsConfig(): LayoutsConfig {
    return currentConfig;
}
