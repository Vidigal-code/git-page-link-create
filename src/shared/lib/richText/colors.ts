const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB_COLOR_PATTERN = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i;
const MAX_CHANNEL = 255;

function channelToHex(channel: string): string {
    return Math.min(Number(channel), MAX_CHANNEL).toString(16).padStart(2, '0');
}

function expandShortHex(hex: string): string {
    return `#${Array.from(hex.slice(1), (digit) => digit + digit).join('')}`;
}

/**
 * Normalizes a CSS color to the `#rrggbb` form accepted by `<input type="color">`.
 * Returns an empty string for values that are not plain hex or rgb colors.
 */
export function toHexColor(value: string | undefined): string {
    const color = (value ?? '').trim();
    if (HEX_COLOR_PATTERN.test(color)) {
        return (color.length === 4 ? expandShortHex(color) : color).toLowerCase();
    }
    const rgb = RGB_COLOR_PATTERN.exec(color);
    if (!rgb) return '';
    return `#${channelToHex(rgb[1])}${channelToHex(rgb[2])}${channelToHex(rgb[3])}`;
}
