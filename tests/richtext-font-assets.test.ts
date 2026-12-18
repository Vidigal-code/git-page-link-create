import test from 'node:test';
import assert from 'node:assert/strict';
import linksTemplatesJson from '../public/layouts/templateslinks/templates.json';
import jobTemplatesJson from '../public/layouts/templatesjob/templates.json';
import { buildTemplateLinksHtml } from '../src/shared/lib/templateslinks/buildHtml';
import { buildJobTemplateHtml } from '../src/shared/lib/templatesjob/buildHtml';
import type { LinksTemplate } from '../src/shared/lib/templateslinks/types';
import type { JobTemplate } from '../src/shared/lib/templatesjob/types';
import { RICH_TEXT_FONT_STYLESHEET, RICH_TEXT_FONT_STYLESHEET_URL } from '../src/shared/lib/richTextFontAssets';

const [linksTemplateJson] = linksTemplatesJson;
const [jobTemplateJson] = jobTemplatesJson;

function assertWebFonts(html: string): void {
    const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
    const stylesheet = /<link rel="stylesheet" href="([^"]+)"\s*\/>/.exec(head)?.[1];
    assert.ok(stylesheet, 'Generated documents need their own font stylesheet');
    const url = new URL(stylesheet.replaceAll('&amp;', '&'));
    assert.equal(url.origin, 'https://fonts.googleapis.com');
    assert.equal(url.pathname, '/css2');
    assert.equal(url.searchParams.get('display'), 'swap');
    assert.deepEqual(url.searchParams.getAll('family').sort(), [
        'Inter:ital,wght@0,400;0,700;1,400;1,700',
        'Montserrat:ital,wght@0,400;0,700;1,400;1,700',
        'Poppins:ital,wght@0,400;0,700;1,400;1,700',
        'Roboto:ital,wght@0,400;0,700;1,400;1,700',
    ]);
}

test('link documents load every web font with bold and italic variants', () => {
    const html = buildTemplateLinksHtml(linksTemplateJson as LinksTemplate, {
        profileName: 'Name', profileBio: '<p>Bio</p>', avatarUrl: '',
        websiteUrl: '', websiteLabel: '', mode: 'auto', links: [],
    });
    assertWebFonts(html);
});

test('job documents load every web font with bold and italic variants', () => {
    const html = buildJobTemplateHtml(jobTemplateJson as JobTemplate, {
        mode: 'auto', companyName: '', companyWebsiteUrl: '', recruiterWhatsapp: '', recruiterEmail: '',
        jobTitle: '', jobDescription: '<p>Description</p>', workModel: 'remote',
        customWorkModel: '', contractModel: '', workSchedule: '', salary: '', salaryCurrency: 'USD',
        salaryCustomCurrency: '', applyUrl: '', applyLabel: '', coverImageUrl: '', tags: [],
    });
    assertWebFonts(html);
});

test('the editor pages share the same web font stylesheet as generated documents', () => {
    const url = new URL(RICH_TEXT_FONT_STYLESHEET_URL);
    assert.equal(url.origin, 'https://fonts.googleapis.com');
    assert.equal(url.searchParams.getAll('family').length, 4);
    assert.equal(RICH_TEXT_FONT_STYLESHEET, `<link rel="stylesheet" href="${RICH_TEXT_FONT_STYLESHEET_URL.replaceAll('&', '&amp;')}" />`);
});
