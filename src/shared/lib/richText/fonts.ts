export interface RichTextFontOption {
    id: string;
    label: string;
    cssFontFamily: string;
}

export const RICH_TEXT_FONTS: readonly RichTextFontOption[] = [
    { id: '1', label: 'Arial', cssFontFamily: 'Arial, Helvetica, sans-serif' },
    { id: '2', label: 'Verdana', cssFontFamily: 'Verdana, Geneva, sans-serif' },
    { id: '3', label: 'Tahoma', cssFontFamily: 'Tahoma, Geneva, sans-serif' },
    { id: '4', label: 'Trebuchet MS', cssFontFamily: '"Trebuchet MS", Helvetica, sans-serif' },
    { id: '5', label: 'Georgia', cssFontFamily: 'Georgia, "Times New Roman", serif' },
    { id: '6', label: 'Times New Roman', cssFontFamily: '"Times New Roman", Times, serif' },
    { id: '7', label: 'Courier New', cssFontFamily: '"Courier New", Courier, monospace' },
    { id: '8', label: 'Segoe UI', cssFontFamily: '"Segoe UI", Tahoma, Geneva, sans-serif' },
    { id: '9', label: 'Roboto', cssFontFamily: 'Roboto, Arial, sans-serif' },
    { id: '10', label: 'Poppins', cssFontFamily: 'Poppins, Arial, sans-serif' },
    { id: '11', label: 'Montserrat', cssFontFamily: 'Montserrat, Arial, sans-serif' },
    { id: '12', label: 'Inter', cssFontFamily: 'Inter, "Segoe UI", Arial, sans-serif' },
];

export const RICH_TEXT_FONT_SIZES: readonly string[] = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '40px'];

function primaryFamily(cssFontFamily: string): string {
    return cssFontFamily.split(',')[0].replaceAll('"', '').trim().toLowerCase();
}

/**
 * Finds the catalog font whose primary family matches a CSS font-family value.
 * Browsers may drop quotes when they serialize the value, so only the first family is compared.
 */
export function findRichTextFont(cssFontFamily: string): RichTextFontOption | undefined {
    if (!cssFontFamily) return undefined;
    const family = primaryFamily(cssFontFamily);
    return RICH_TEXT_FONTS.find((font) => primaryFamily(font.cssFontFamily) === family);
}
