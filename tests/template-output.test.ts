import test from 'node:test';
import assert from 'node:assert/strict';
import jobTemplatesJson from '../public/layouts/templatesjob/templates.json';
import portfolioTemplatesJson from '../public/layouts/templatesportfolio/templates.json';
import { buildJobTemplateHtml } from '../src/shared/lib/templatesjob/buildHtml';
import { buildPortfolioTemplateHtml } from '../src/shared/lib/templatesportfolio/buildHtml';
import type { JobTemplate, JobTemplateFormData } from '../src/shared/lib/templatesjob/types';
import type { PortfolioTemplate, PortfolioTemplateFormData } from '../src/shared/lib/templatesportfolio/types';

const [jobTemplateJson] = jobTemplatesJson;
const [portfolioTemplateJson] = portfolioTemplatesJson;

const JOB_TEMPLATE = jobTemplateJson as JobTemplate;
const PORTFOLIO_TEMPLATE = portfolioTemplateJson as PortfolioTemplate;

function jobForm(overrides: Partial<JobTemplateFormData> = {}): JobTemplateFormData {
    return {
        mode: 'auto', companyName: '', companyWebsiteUrl: '', recruiterWhatsapp: '', recruiterEmail: '',
        jobTitle: '', jobDescription: '', workModel: 'remote', customWorkModel: '', contractModel: '',
        workSchedule: '', salary: '', salaryCurrency: 'USD', salaryCustomCurrency: '', applyUrl: '',
        applyLabel: '', coverImageUrl: '', tags: [], ...overrides,
    };
}

function portfolioForm(overrides: Partial<PortfolioTemplateFormData> = {}): PortfolioTemplateFormData {
    return {
        mode: 'auto', heroName: '', heroImageUrl: '', heroDescription: '', socialLinks: [],
        educationItems: [], skills: [], experienceItems: [], footerText: '',
        contact: { email: '', phone: '', location: '', website: '', websiteLabel: '' }, ...overrides,
    };
}

test('job output escapes user text and URL attributes while preserving supported rich text', () => {
    const html = buildJobTemplateHtml(JOB_TEMPLATE, jobForm({
        jobTitle: '<img src=x onerror="boom">', companyName: 'Research & Development',
        jobDescription: '<p><strong>Strong</strong> <em>Emphasis</em><script>unsafe</script><span onclick="boom">x</span></p>',
        applyUrl: 'https://example.test/apply?q="quoted"&x=<value>', applyLabel: 'Apply <now>',
        coverImageUrl: 'https://example.test/photo?q="photo"', tags: ['TypeScript', '<unsafe>'],
    }));

    assert.ok(html.includes('<h1 class="title">&lt;img src=x onerror=&quot;boom&quot;&gt;</h1>'));
    assert.ok(html.includes('Research &amp; Development'));
    assert.ok(html.includes('<div class="desc"><p><strong>Strong</strong> <em>Emphasis</em><span>x</span></p></div>'));
    assert.ok(html.includes('href="https://example.test/apply?q=&quot;quoted&quot;&amp;x=&lt;value&gt;"'));
    assert.ok(html.includes('>Apply &lt;now&gt;</a>'));
    assert.ok(html.includes('src="https://example.test/photo?q=&quot;photo&quot;"'));
    assert.ok(html.includes('<span class="tag-item">&lt;unsafe&gt;</span>'));
    assert.ok(!html.includes('<script>unsafe</script>'));
});

test('job output omits invalid optional links and blank sections', () => {
    const html = buildJobTemplateHtml(JOB_TEMPLATE, jobForm({
        applyUrl: 'javascript:alert(1)', companyWebsiteUrl: 'file:///private',
        coverImageUrl: 'data:image/png;base64,AA==', recruiterEmail: 'missing-domain',
        recruiterWhatsapp: 'invalid', tags: ['', '   '], mode: 'light',
    }));

    assert.ok(html.includes('<title>Job Opportunity</title>'));
    assert.ok(html.includes('<p class="company">Company</p>'));
    for (const fragment of ['<a class="apply-link"', '<a class="company-site"', '<img class="cover-image"', '<section class="contact"', '<section class="tags"', 'id="theme-toggle-btn"']) {
        assert.ok(!html.includes(fragment), fragment);
    }
});

test('job output formats salary inputs across locales and preserves nonnumeric descriptions', () => {
    const cases: ReadonlyArray<{ salary: string; currency: JobTemplateFormData['salaryCurrency']; expected: string }> = [
        { salary: '1.234,56', currency: 'BRL', expected: 'R$ 1.234,56' },
        { salary: '1,234.56', currency: 'USD', expected: '$1,234.56' },
        { salary: '1,234', currency: 'USD', expected: '$1,234.00' },
        { salary: '1234,5', currency: 'EUR', expected: '1234,50 €' },
        { salary: '1234.5', currency: 'custom', expected: '1,234.5 points' },
        { salary: 'Negotiable <range>', currency: 'USD', expected: 'Negotiable &lt;range&gt;' },
    ];
    for (const item of cases) {
        const html = buildJobTemplateHtml(JOB_TEMPLATE, jobForm({ salary: item.salary, salaryCurrency: item.currency, salaryCustomCurrency: 'points', locale: 'en' }));
        assert.ok(html.includes(`Salary: ${item.expected}`), item.salary);
    }
});

test('job output includes normalized recruiter links and limits visible tags', () => {
    const html = buildJobTemplateHtml(JOB_TEMPLATE, jobForm({
        recruiterWhatsapp: '+55 (11) 99999-0000', recruiterEmail: ' recruiter@example.test ',
        companyWebsiteUrl: 'https://example.test', applyUrl: 'https://example.test/apply',
        workModel: 'custom', customWorkModel: 'Flexible', contractModel: 'Permanent', workSchedule: '40h',
        tags: Array.from({ length: 35 }, (_, index) => `Skill ${index}`),
    }), { recruiterEmailLabel: 'Email recruiter', applyNowLabel: 'Apply today' });

    assert.ok(html.includes('href="https://wa.me/5511999990000"'));
    assert.ok(html.includes('href="mailto:recruiter%40example.test">Email recruiter</a>'));
    assert.ok(html.includes('>Apply today</a>'));
    assert.ok(html.includes('Work model: Flexible'));
    assert.ok(html.includes('Contract: Permanent'));
    assert.ok(html.includes('Schedule: 40h'));
    assert.equal([...html.matchAll(/class="tag-item"/g)].length, 30);
});

test('portfolio output escapes personal text, links, image attributes and searchable records', () => {
    const html = buildPortfolioTemplateHtml(PORTFOLIO_TEMPLATE, portfolioForm({
        heroName: 'Ana <Developer>', heroDescription: '<p><strong>About</strong> me<script>unsafe()</script></p>',
        heroImageUrl: 'https://example.test/photo?q="portrait"', footerText: 'Copyright & rights',
        socialLinks: [{ id: 'web', label: 'Portfolio & work', url: 'https://example.test/?q="project"' }],
        educationItems: [{ id: 'education', title: 'Degree <A>', institution: 'School & Co', period: '2020', description: '<p>Details <em>"quoted"</em></p><ul><li><p>R&amp;D</p></li></ul>', imageUrl: 'https://example.test/certificate' }],
        experienceItems: [{ id: 'experience', role: 'Engineer <Lead>', company: 'Company & Co', period: '2021', description: '<p style="text-align:center">Built <span style="font-size:18px;color:#ff0000" onclick="boom()">systems</span></p>', current: true }],
        skills: ['TypeScript', '<script>unsafe</script>'],
        contact: { email: 'ana@example.test', phone: '+55 11', location: '<City>', website: 'https://example.test', websiteLabel: 'My <site>' },
    }));

    assert.ok(html.includes('<h1>Ana &lt;Developer&gt;</h1>'));
    assert.ok(html.includes('<div class="about"><p><strong>About</strong> me</p></div>'));
    assert.ok(!html.includes('unsafe()'));
    assert.ok(html.includes('<div class="item-desc"><p>Details <em>"quoted"</em></p><ul><li><p>R&amp;D</p></li></ul></div>'));
    assert.ok(html.includes('<div class="item-desc"><p style="text-align:center">Built <span style="font-size:18px;color:#ff0000">systems</span></p></div>'));
    assert.ok(html.includes('data-search="engineer &lt;lead&gt; company &amp; co 2021 built systems"'));
    assert.ok(html.includes('src="https://example.test/photo?q=&quot;portrait&quot;" alt="Ana &lt;Developer&gt;"'));
    assert.ok(html.includes('href="https://example.test/?q=&quot;project&quot;"'));
    assert.ok(html.includes('data-search="degree &lt;a&gt; school &amp; co 2020 details &quot;quoted&quot; r&amp;d"'));
    assert.ok(html.includes('2021 • Current'));
    assert.ok(html.includes('<span class="chip">&lt;script&gt;unsafe&lt;/script&gt;</span>'));
    assert.ok(html.includes('>My &lt;site&gt;</a>'));
    assert.ok(html.includes('Copyright &amp; rights'));
});

test('portfolio empty lists and invalid URLs omit optional content and pagination', () => {
    const html = buildPortfolioTemplateHtml(PORTFOLIO_TEMPLATE, portfolioForm({
        mode: 'dark', heroImageUrl: 'javascript:alert(1)', skills: ['', '  '],
        socialLinks: [{ id: 'invalid', label: 'Unsafe', url: 'javascript:alert(1)' }],
        heroDescription: '<p></p>',
        educationItems: [{ id: 'empty', title: '', institution: '', period: '', description: '<p></p>', imageUrl: '' }],
        experienceItems: [{ id: 'empty', role: '', company: '', period: '', description: '<p>&nbsp;</p>', current: false }],
    }), { footerDefault: 'Default <footer>' });

    assert.ok(html.includes('<h1>Portfolio</h1>'));
    assert.ok(html.includes('Default &lt;footer&gt;'));
    for (const fragment of ['<h2>About</h2>', 'class="about"', 'class="item-desc"', 'data-section=', 'class="hero-image"', 'class="social-link"', '<h2>Contact</h2>', '<input id=', 'id="theme-toggle-btn"']) {
        assert.ok(!html.includes(fragment), fragment);
    }
});

test('portfolio adds filters and pagination only when its visible section spans pages', () => {
    const educationItems = [
        { id: 'one', title: 'First degree', institution: '', period: '', description: '', imageUrl: '' },
        { id: 'two', title: 'Second degree', institution: 'School', period: '', description: '', imageUrl: '' },
    ];
    const experienceItems = [
        { id: 'one', role: 'First role', company: '', period: '', description: '', current: false },
        { id: 'two', role: 'Second role', company: 'Company', period: '', description: '', current: true },
    ];
    const html = buildPortfolioTemplateHtml(PORTFOLIO_TEMPLATE, portfolioForm({
        educationItems, experienceItems, skills: Array.from({ length: 13 }, (_, index) => `Skill ${index}`),
    }), { previousLabel: 'Previous page', nextLabel: 'Next page', pageLabel: 'Page number' });

    for (const section of ['education', 'skills', 'experience']) assert.ok(html.includes(`id="${section}-search"`));
    assert.equal([...html.matchAll(/data-page="2"/g)].length, 3);
    assert.equal([...html.matchAll(/class="pager-controls"/g)].length, 3);
    assert.ok(html.includes('>Previous page</button>'));
    assert.ok(html.includes('>Next page</button>'));
    assert.ok(html.includes('Page number:'));
});

test('template modes and image shapes preserve their rendered style choices', () => {
    const shapes: ReadonlyArray<{ shape: JobTemplate['layout']['imageShape']; radius: string }> = [
        { shape: 'circle', radius: '50%' }, { shape: 'square', radius: '12px' }, { shape: 'rounded', radius: '20px' },
    ];
    for (const { shape, radius } of shapes) {
        const jobTemplate = { ...JOB_TEMPLATE, effects: undefined, layout: { ...JOB_TEMPLATE.layout, imageShape: shape } };
        const portfolioTemplate = { ...PORTFOLIO_TEMPLATE, effects: undefined, layout: { ...PORTFOLIO_TEMPLATE.layout, imageShape: shape } };
        for (const html of [buildJobTemplateHtml(jobTemplate, jobForm({ locale: 'es', mode: 'auto' })), buildPortfolioTemplateHtml(portfolioTemplate, portfolioForm({ locale: 'pt', mode: 'auto' }))]) {
            assert.ok(html.includes(`border-radius:${radius}`));
            assert.ok(html.includes('data-theme="auto"'));
            assert.ok(html.includes('class="page hover-lift"'));
            assert.ok(html.includes('class="bg bg-mesh"'));
            assert.ok(html.includes('id="theme-toggle-btn"'));
        }
    }
});
