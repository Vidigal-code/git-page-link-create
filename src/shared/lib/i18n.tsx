import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import { withBasePath } from './basePath';

export type Locale = 'pt' | 'en' | 'es';

type Translations = Record<string, unknown>;

interface I18nContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string) => string;
    isLoading: boolean;
}

const STORAGE_KEY = 'git-page-link-create-locale';
const DEFAULT_LOCALE: Locale = 'en';
let cachedDefaultLocale: Locale | null = null;

const cachedTranslations: Record<Locale, Translations> = {} as Record<Locale, Translations>;

/**
 * Load translations from JSON files
 */
async function loadTranslations(locale: Locale): Promise<Translations> {
    if (cachedTranslations[locale]) {
        return cachedTranslations[locale];
    }

    try {
        const url = withBasePath(`/locales/${locale}.json`);
        const response = await fetch(url);
        const translations = await response.json();
        cachedTranslations[locale] = translations;
        return translations;
    } catch {
        return {};
    }
}

async function loadDefaultLocale(): Promise<Locale> {
    if (cachedDefaultLocale) {
        return cachedDefaultLocale;
    }

    try {
        const url = withBasePath('/layouts/layoutsConfig.json');
        const response = await fetch(url);
        const data = await response.json();
        const lang = data?.LangDefault as Locale | undefined;
        cachedDefaultLocale = lang && ['pt', 'en', 'es'].includes(lang) ? lang : DEFAULT_LOCALE;
        return cachedDefaultLocale;
    } catch {
        cachedDefaultLocale = DEFAULT_LOCALE;
        return cachedDefaultLocale;
    }
}

/**
 * Get a nested translation value by key path
 */
function getNestedValue(obj: Record<string, unknown>, path: string): string {
    const keys = path.split('.');
    let value: unknown = obj;

    for (const key of keys) {
        if (value && typeof value === 'object' && key in value) {
            value = (value as Record<string, unknown>)[key];
        } else {
            return path; // Return key if not found
        }
    }

    return typeof value === 'string' ? value : path;
}

// Create Context
const I18nContext = createContext<I18nContextType | undefined>(undefined);

/**
 * I18n Provider Component
 */
export function I18nProvider({ children }: { readonly children: ReactNode }): React.ReactElement {
    const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
    const [translations, setTranslations] = useState<Translations>({});
    const [isLoading, setIsLoading] = useState(true);

    // Load locale from localStorage on mount
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const savedLocale = localStorage.getItem(STORAGE_KEY) as Locale | null;
        if (savedLocale && ['pt', 'en', 'es'].includes(savedLocale)) {
            setLocale(savedLocale);
            return;
        }

        loadDefaultLocale().then((defaultLocale) => {
            setLocale(defaultLocale);
        });
    }, []);

    // Load translations when locale changes
    useEffect(() => {
        setIsLoading(true);
        loadTranslations(locale).then((trans) => {
            setTranslations(trans);
            setIsLoading(false);
        });
    }, [locale]);

    const changeLocale = useCallback((newLocale: Locale): void => {
        setLocale(newLocale);
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, newLocale);
        }
    }, []);

    const t = useCallback((key: string): string => {
        // Avoid flashing raw keys in the UI while translations are still loading.
        if (isLoading) return '';
        return getNestedValue(translations, key);
    }, [isLoading, translations]);

    const contextValue = useMemo(() => ({ locale, setLocale: changeLocale, t, isLoading }), [locale, changeLocale, t, isLoading]);

    return (
        <I18nContext.Provider value={contextValue}>
            {children}
        </I18nContext.Provider>
    );
}

/**
 * Hook for internationalization - now uses context
 */
export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
}

/**
 * Get available locales
 */
export function getAvailableLocales(): { code: Locale; name: string }[] {
    return [
        { code: 'pt', name: 'Português' },
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Español' },
    ];
}
