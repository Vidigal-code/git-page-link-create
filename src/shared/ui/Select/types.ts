export interface SelectOption {
    value: string;
    label: string;
    /** Renders the option in its own typeface, e.g. for font pickers. */
    fontFamily?: string;
}

/** Options whose value starts with this prefix are placeholders: shown as the current value, never offered as a choice. */
export const PLACEHOLDER_OPTION_PREFIX = '__';
