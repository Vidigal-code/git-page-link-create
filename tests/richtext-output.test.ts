import test from 'node:test';
import assert from 'node:assert/strict';
import linksTemplateJson from '../public/layouts/templateslinks/template-01.json';
import jobTemplateJson from '../public/layouts/templatesjob/template-01.json';
import { buildTemplateLinksHtml } from '../src/shared/lib/templateslinks/buildHtml';
import { buildJobTemplateHtml } from '../src/shared/lib/templatesjob/buildHtml';
import type { LinksTemplate, TemplateLinksFormData } from '../src/shared/lib/templateslinks/types';
import type { JobTemplate, JobTemplateFormData } from '../src/shared/lib/templatesjob/types';
import { buildRichTextContentCss } from '../src/shared/lib/richText/contentCss';

const RICH_HTML = '<h2 style="text-align:center">Role</h2><p><strong>Bold</strong> <span style="font-family:Georgia, serif;color:#ff0000">red</span></p><ul><li><p>item</p></li></ul>';
const UNSAFE_HTML = '<p>ok<script>alert(1)</script><a href="https://x">x</a></p><p></p>';

function linksForm(profileBio: string): TemplateLinksFormData {
    return { profileName: 'Name', profileBio, avatarUrl: '', websiteUrl: '', websiteLabel: '', mode: 'auto', links: [] };
}

function jobForm(jobDescription: string): JobTemplateFormData {
    return {
        mode: 'auto', companyName: 'Company', companyWebsiteUrl: '', recruiterWhatsapp: '', recruiterEmail: '',
        jobTitle: 'Title', jobDescription, workModel: 'remote', customWorkModel: '', contractModel: '', workSchedule: '',
        salary: '', salaryCurrency: 'USD', salaryCustomCurrency: '', applyUrl: 'https://example.com/apply', applyLabel: '',
        coverImageUrl: '', tags: [],
    };
}

test('links pages embed the sanitized bio with the shared rich text styles', () => {
    const html = buildTemplateLinksHtml(linksTemplateJson as LinksTemplate, linksForm(RICH_HTML));

    assert.ok(html.includes(`<div class="bio">${RICH_HTML}</div>`));
    assert.ok(html.includes(buildRichTextContentCss('.bio')));
});

test('links pages omit the bio block when the editor content is empty and strip unsafe markup', () => {
    assert.ok(!buildTemplateLinksHtml(linksTemplateJson as LinksTemplate, linksForm('<p></p>')).includes('class="bio"'));
    const html = buildTemplateLinksHtml(linksTemplateJson as LinksTemplate, linksForm(UNSAFE_HTML));
    assert.ok(html.includes('<div class="bio"><p>okx</p></div>'));
    assert.ok(!html.includes('alert(1)'));
});

test('job pages embed the sanitized description with the shared rich text styles', () => {
    const html = buildJobTemplateHtml(jobTemplateJson as JobTemplate, jobForm(RICH_HTML));

    assert.ok(html.includes(`<div class="desc">${RICH_HTML}</div>`));
    assert.ok(html.includes(buildRichTextContentCss('.desc')));
    assert.ok(!html.includes('rt-font-'));
});

test('job pages strip unsafe description markup', () => {
    const html = buildJobTemplateHtml(jobTemplateJson as JobTemplate, jobForm(UNSAFE_HTML));

    assert.ok(html.includes('<div class="desc"><p>okx</p></div>'));
    assert.ok(!html.includes('alert(1)'));
});
