import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRichTextHtml } from '../src/shared/lib/richTextFormatting';
import { buildTemplateLinksHtml } from '../src/shared/lib/templateslinks/buildHtml';
import { buildJobTemplateHtml } from '../src/shared/lib/templatesjob/buildHtml';
import type { LinksTemplate } from '../src/shared/lib/templateslinks/types';
import type { JobTemplate } from '../src/shared/lib/templatesjob/types';

test('single selected font applies to whole content', () => {
    const html = formatRichTextHtml('hello **world**', ['3']);
    assert.equal(html, '<span class="rt-font-3">hello <strong>world</strong></span>');
});

test('font markers override the selected default font', () => {
    const html = formatRichTextHtml('A /*3*chunk*/ B', ['4']);
    assert.equal(html, '<span class="rt-font-4">A <span class="rt-font-3">chunk</span> B</span>');
});

test('font and bold markers work together in the compact syntax', () => {
    assert.equal(formatRichTextHtml('/*1**OI**/'), '<span class="rt-font-1"><strong>OI</strong></span>');
    assert.equal(formatRichTextHtml('/*12**fontes**/'), '<span class="rt-font-12"><strong>fontes</strong></span>');
    assert.equal(formatRichTextHtml('**bold**/'), '<strong>bold</strong>/');
});

test('multiple selected fonts allow per-chunk font markers', () => {
    const html = formatRichTextHtml('A /*3*chunk*/ and /*12*next*/', ['3', '12']);
    assert.ok(html.includes('<span class="rt-font-3">chunk</span>'));
    assert.ok(html.includes('<span class="rt-font-12">next</span>'));
});

test('inline bold and italic still work', () => {
    const html = formatRichTextHtml('**bold** and /*italic*/', []);
    assert.equal(html, '<strong>bold</strong> and <em>italic</em>');
});

test('bold, italic and font markers compose without breaking their nesting', () => {
    const html = formatRichTextHtml('**Bold /*12*Inter /*italic*/ text*/ end**');
    assert.equal(html, '<strong>Bold <span class="rt-font-12">Inter <em>italic</em> text</span> end</strong>');
});

test('font selections accept only catalog IDs and deduplicate the default', () => {
    assert.equal(formatRichTextHtml('safe', ['3', '3', '13', '" onclick="alert(1)']), '<span class="rt-font-3">safe</span>');
    assert.equal(formatRichTextHtml('safe', ['" onclick="alert(1)']), 'safe');
});

test('unknown and incomplete font markers remain visible as text', () => {
    assert.equal(formatRichTextHtml('/*13*unknown*/ /*0*zero*/ /*01*zero prefix*/'), '/*13*unknown*/ /*0*zero*/ /*01*zero prefix*/');
    assert.equal(formatRichTextHtml('**open /*12*unfinished'), '**open /*12*unfinished');
    assert.equal(formatRichTextHtml('/*1**unfinished'), '/*1**unfinished');
});

for (let fontId = 1; fontId <= 12; fontId += 1) {
    test(`font ${fontId} works as a default and as a marker with any selection`, () => {
        const id = String(fontId);
        assert.equal(formatRichTextHtml('Text', [id]), `<span class="rt-font-${id}">Text</span>`);
        for (const selection of [[], ['1'], ['2', '12']]) {
            const content = `<span class="rt-font-${id}"><strong>Bold</strong> <em>italic</em></span>`;
            const expected = selection.length === 1 ? `<span class="rt-font-1">${content}</span>` : content;
            assert.equal(formatRichTextHtml(`/*${id}***Bold** /*italic*/*/`, selection), expected);
        }
    });
}

test('formatting escapes HTML and preserves line breaks and unpaired delimiters', () => {
    assert.equal(formatRichTextHtml('/*12*<script>"&\'</script>*/\r\n**bold**\n/*italic*/\r*/'),
        '<span class="rt-font-12">&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;</span><br /><strong>bold</strong><br /><em>italic</em><br />*/');
    assert.equal(formatRichTextHtml(''), '');
    assert.equal(formatRichTextHtml('/*a **b*/ c**'), '/*a <strong>b*/ c</strong>');
});

const palette = {
    background: '#111',
    surface: '#222',
    text: '#fff',
    mutedText: '#ccc',
    primary: '#09f',
    primaryText: '#fff',
    border: '#444',
    chip: '#333',
    shadow: '0 0 0 rgba(0,0,0,0)',
};

const linksTemplate: LinksTemplate = {
    id: 't1',
    name: 't1',
    description: 'template',
    layout: { style: 'stacked', containerMaxWidth: 900, avatarShape: 'rounded' },
    modes: { light: palette, dark: palette },
};

const jobTemplate: JobTemplate = {
    id: 'j1',
    name: 'j1',
    description: 'template',
    layout: { style: 'stacked', containerMaxWidth: 900, imageShape: 'rounded' },
    modes: { light: palette, dark: palette },
};

test('links builder renders rich text output correctly', () => {
    const html = buildTemplateLinksHtml(linksTemplate, {
        locale: 'en',
        profileName: 'Name',
        profileBio: 'Bio **bold** /*ital*/',
        bioFonts: ['2'],
        avatarUrl: '',
        websiteUrl: '',
        websiteLabel: '',
        mode: 'auto',
        links: [],
    });
    assert.ok(html.includes('class="bio"'));
    assert.ok(html.includes('<strong>bold</strong>'));
    assert.ok(html.includes('<em>ital</em>'));
    assert.ok(html.includes('rt-font-2'));
});

test('jobs builder renders rich text output correctly', () => {
    const html = buildJobTemplateHtml(jobTemplate, {
        locale: 'en',
        mode: 'auto',
        companyName: 'Company',
        companyWebsiteUrl: '',
        recruiterWhatsapp: '',
        recruiterEmail: '',
        jobTitle: 'Title',
        jobDescription: 'Desc **bold** /*ital*/',
        descriptionFonts: ['2'],
        workModel: 'remote',
        customWorkModel: '',
        contractModel: '',
        workSchedule: '',
        salary: '',
        salaryCurrency: 'USD',
        salaryCustomCurrency: '',
        applyUrl: 'https://example.com/apply',
        applyLabel: '',
        coverImageUrl: '',
        tags: [],
    });
    assert.ok(html.includes('class="desc"'));
    assert.ok(html.includes('<strong>bold</strong>'));
    assert.ok(html.includes('<em>ital</em>'));
    assert.ok(html.includes('rt-font-2'));
});
