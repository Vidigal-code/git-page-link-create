import { Theme } from '../styles/theme.d';
import { withBasePath } from './basePath';
import {
    getLayoutsConfig,
    loadLayoutsConfig,
    type ThemeCatalogEntry,
    type UrlLengthKind,
} from './layoutsConfig';

const STORAGE_KEY = 'git-page-link-create-theme';
const LAYOUTS_PATH = '/layouts';

const cachedThemes: Record<string, Theme> = {};

/**
 * Load the list of available themes
 */
export async function loadAvailableThemes(): Promise<ThemeCatalogEntry[]> {
    return (await loadLayoutsConfig()).themes;
}

async function fetchTheme(themeId: string): Promise<Theme> {
    const { themes } = await loadLayoutsConfig();
    const file = themes.find((theme) => theme.id === themeId)?.file ?? `templates/${themeId}.json`;
    const response = await fetch(withBasePath(`${LAYOUTS_PATH}/${file}`));
    if (!response.ok) throw new Error(`Theme "${themeId}" request failed with status ${response.status}`);
    return response.json() as Promise<Theme>;
}

/**
 * Load a specific theme by ID, falling back to the default theme when it is unavailable
 */
export async function loadTheme(themeId: string): Promise<Theme> {
    if (cachedThemes[themeId]) {
        return cachedThemes[themeId];
    }

    try {
        const theme = await fetchTheme(themeId);
        cachedThemes[themeId] = theme;
        return theme;
    } catch (error) {
        const fallbackThemeId = getDefaultThemeId();
        if (themeId === fallbackThemeId) throw error;
        console.error(`Could not load theme "${themeId}"; falling back to "${fallbackThemeId}".`, error);
        return loadTheme(fallbackThemeId);
    }
}

/**
 * Resolve the initial theme ID, honoring the configured default.
 */
export async function getInitialThemeId(): Promise<string> {
    const { defaultTheme } = await loadLayoutsConfig();
    if (typeof window === 'undefined') return defaultTheme;
    return localStorage.getItem(STORAGE_KEY) || defaultTheme;
}

/**
 * Save the theme ID to localStorage
 */
export function saveThemeId(themeId: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, themeId);
}

/**
 * Get the configured default theme ID
 */
export function getDefaultThemeId(): string {
    return getLayoutsConfig().defaultTheme;
}

/**
 * Get the ID of the theme in the same family with the opposite mode (light <-> dark).
 * Returns null when the theme has no counterpart.
 */
export function getOppositeModeThemeId(currentThemeId: string): string | null {
    const { themes } = getLayoutsConfig();
    const current = themes.find((theme) => theme.id === currentThemeId);
    if (!current?.family) return null;
    return themes.find((theme) => theme.family === current.family && theme.mode !== current.mode)?.id ?? null;
}

/**
 * Get whether the theme selector should be hidden
 */
export function getHideThemeSelector(): boolean {
    return getLayoutsConfig().hideThemeSelector;
}

/**
 * Get the maximum allowed URL length for a kind of link, or the general limit
 * when no kind is given or the kind has no specific limit.
 */
export function getMaxUrlLength(kind?: UrlLengthKind): number {
    const { maxUrlLength } = getLayoutsConfig();
    return (kind && maxUrlLength[kind]) || maxUrlLength.default;
}

/**
 * Get the redirect delay (seconds) used by `/shorturl` when the shared link requests
 * non-silent mode (`?z=0`).
 */
export function getShortUrlRedirectDelaySeconds(): number {
    return getLayoutsConfig().shortUrlRedirectDelaySeconds;
}
