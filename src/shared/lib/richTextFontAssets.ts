const WEB_FONT_FAMILIES = ['Inter', 'Montserrat', 'Poppins', 'Roboto'];
const WEB_FONT_VARIANTS = 'ital,wght@0,400;0,700;1,400;1,700';
const WEB_FONT_STYLESHEET_ENDPOINT = 'https://fonts.googleapis.com/css2';
const webFontQuery = WEB_FONT_FAMILIES
    .map((family) => `family=${family}:${WEB_FONT_VARIANTS}`)
    .join('&');

export const RICH_TEXT_FONT_STYLESHEET_URL = `${WEB_FONT_STYLESHEET_ENDPOINT}?${webFontQuery}&display=swap`;

export const RICH_TEXT_FONT_STYLESHEET = `<link rel="stylesheet" href="${RICH_TEXT_FONT_STYLESHEET_URL.replaceAll('&', '&amp;')}" />`;
