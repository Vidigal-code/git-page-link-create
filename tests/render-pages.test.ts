import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ComponentProps, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import type { NextRouter } from 'next/router';
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime';
import theme from '../public/layouts/templates/matrix-dark.json';
import { I18nProvider } from '../src/shared/lib/i18n';
import { BASE_PATH } from '../src/shared/lib/basePath';
import { useContentHash } from '../src/features/render/model/useContentHash';
import Render from '../src/pages/render/[hash]';
import RenderAll from '../src/pages/render-all/[hash]';
import RenderAudio from '../src/pages/render/audio';
import RenderVideo from '../src/pages/render/video';
import RenderImage from '../src/pages/render/image';
import RenderPdf from '../src/pages/render/pdf';
import RenderOffice from '../src/pages/render/office';
import Home from '../src/pages/index';
import NotFound from '../src/pages/404';
import Create from '../src/pages/create';
import { CreatePageLayout } from '../src/widgets/create-page/ui/CreatePageLayout';

function createRouter(query: NextRouter['query']): NextRouter {
    return {
        pathname: '/', route: '/', query, asPath: '/', basePath: '',
        isReady: false, isFallback: false, isPreview: false, isLocaleDomain: false,
        push: async () => true, replace: async () => true, prefetch: async () => undefined,
        reload: mock.fn(), back: mock.fn(), forward: mock.fn(), beforePopState: mock.fn(),
        events: { on: mock.fn(), off: mock.fn(), emit: mock.fn() },
    };
}

function renderPage(Page: ComponentType, query: NextRouter['query'] = {}): string {
    const localized = createElement(I18nProvider, { children: createElement(Page) });
    const styled = createElement(ThemeProvider, { theme: { ...theme, mode: 'dark' as const }, children: localized });
    return renderToStaticMarkup(createElement(RouterContext.Provider, { value: createRouter(query), children: styled }));
}

for (const Page of [Render, RenderAudio, RenderVideo, RenderImage, RenderPdf]) {
    test(`${Page.name} renders a stable loading state before browser payload decoding`, () => {
        const html = renderPage(Page, { data: 'invalid', fullscreen: '1' });
        assert.match(html, /Loading\.\.\./);
        assert.doesNotMatch(html, /<(?:iframe|audio|video|img)\b/);
    });
}

test('the fullscreen renderer waits for hydration before exposing a document', () => {
    const html = renderPage(RenderAll, { data: 'invalid' });
    assert.match(html, /^<div\b/);
    assert.doesNotMatch(html, /<(?:iframe|table|audio|video|img)\b/);
});

test('content hash consumers have an empty server snapshot without browser globals', () => {
    function HashOutput() {
        return createElement('output', null, useContentHash());
    }
    assert.equal(renderPage(HashOutput), '<output></output>');
});

test('home and missing-page navigation render native links without nested buttons', () => {
    const home = renderPage(Home);
    for (const destination of ['/shorturl-create', '/chat-link', '/create']) {
        assert.ok(home.includes(`href="${destination}"`));
    }
    const missing = renderPage(NotFound);
    assert.match(missing, />404<\/h1>/);
    assert.match(missing, /<a[^>]+href="\/"/);
    assert.doesNotMatch(home + missing, /<a\b[^>]*>\s*<button\b/);
});

test('office previews encode external source URLs and fullscreen hides surrounding controls', () => {
    const source = 'https://example.test/report.docx?label=A&B=2';
    const expectedSource = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(source)}`;
    const standard = renderPage(RenderOffice, { source });
    assert.ok(standard.includes(`src="${expectedSource}"`));
    assert.match(standard, /<button\b/);
    for (const fullscreen of ['1', 'true']) {
        const fullscreenView = renderPage(RenderOffice, { source, fullscreen });
        assert.ok(fullscreenView.includes(`src="${expectedSource}"`));
        assert.doesNotMatch(fullscreenView, /<button\b/);
    }
});

function renderMissingLocation(url: string): string {
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: new URL(url) } });
    try {
        return renderPage(NotFound);
    } finally {
        if (previous) Object.defineProperty(globalThis, 'window', previous);
        else Reflect.deleteProperty(globalThis, 'window');
    }
}

test('missing-page recovery recognizes content and short-link paths before showing an error', () => {
    const recoverable = [
        '/r/m-content', '/render/m-content', '/ra/c-content', '/render-all/c-content/',
        '/shorturl/AT123', '/s/AT123', '/s/@reference', '/s/custom-reference',
    ];
    for (const pathname of recoverable) {
        const html = renderMissingLocation(`https://example.test${BASE_PATH}${pathname}?z=0`);
        assert.doesNotMatch(html, />404<\/h1>/, pathname);
        assert.match(html, /<h1\b/, pathname);
        assert.equal(renderMissingLocation(`https://example.test${BASE_PATH}${pathname}?z=1`), '');
    }
});

test('missing-page recovery preserves the ordinary fallback for incomplete or unrelated paths', () => {
    for (const pathname of ['/r/', '/ra/', '/s/', '/shorturl/', '/unknown', '/git-page-link-create-other/r/m-content']) {
        const html = renderMissingLocation(`https://example.test${pathname}`);
        assert.match(html, />404<\/h1>/, pathname);
        assert.match(html, /<a[^>]+href="\/"/, pathname);
    }
});

test('the creation page initially offers native editing and file-upload controls without an active preview', () => {
    const html = renderPage(Create);
    assert.match(html, /<textarea\b/);
    assert.match(html, /<input[^>]+type="file"/);
    assert.match(html, /<button[^>]+role="combobox"[^>]+data-value="html"/);
    assert.match(html, /<button[^>]+disabled=""/);
    assert.doesNotMatch(html, /<(?:iframe|audio|video)\b/);
});

function renderCreationLayout(overrides: Partial<ComponentProps<typeof CreatePageLayout>>): string {
    const props: ComponentProps<typeof CreatePageLayout> = {
        selectLabel: 'Content type', previewTitle: 'Preview', generatedTitle: 'Generated link',
        generatedLabel: 'Standard link', fullScreenLabel: 'Fullscreen link', copyLabel: 'Copy',
        openLabel: 'Open', downloadOriginalLabel: 'Download original', contentType: 'html',
        options: [{ value: 'html', label: 'HTML' }], onChangeType: mock.fn(),
        showPreview: false, isCreateTool: true, generatedLink: '', isFullScreen: false,
        onCopyGenerated: mock.fn(), onDownloadOriginal: mock.fn(),
        toolNode: createElement('textarea', { 'aria-label': 'Content' }),
        previewNode: createElement('article', null, 'Previewed content'),
        ...overrides,
    };
    return renderPage(() => createElement(CreatePageLayout, props));
}

test('creation layout associates its selector label and hides unavailable preview and link actions', () => {
    const html = renderCreationLayout({});
    const selectorId = /<button[^>]+id="([^"]+)"[^>]+role="combobox"/.exec(html)?.[1];
    assert.ok(selectorId);
    assert.ok(html.includes(`for="${selectorId}"`));
    assert.match(html, /aria-label="Content"/);
    assert.doesNotMatch(html, /Previewed content|Generated link|Download original/);
});

test('creation layout exposes generated-link actions and the requested preview', () => {
    const link = 'https://example.test/r/#d=example';
    const standard = renderCreationLayout({ generatedLink: link, showPreview: true });
    assert.ok(standard.includes(link));
    assert.match(standard, />Standard link:/);
    assert.match(standard, />Previewed content<\/article>/);
    for (const label of ['Copy', 'Open', 'Download original']) assert.ok(standard.includes(`>${label}</button>`));

    const fullscreen = renderCreationLayout({ generatedLink: link, isFullScreen: true });
    assert.match(fullscreen, />Fullscreen link:/);
    assert.doesNotMatch(fullscreen, /Previewed content/);
    const otherTool = renderCreationLayout({ generatedLink: link, showPreview: true, isCreateTool: false });
    assert.doesNotMatch(otherTool, /Previewed content|Generated link|Download original/);
});

test('missing-page recovery without a silent flag still recognizes coded, custom and reference short links', () => {
    for (const pathname of ['/s/h-abc', '/s/zz-abc', '/s/AT9x', '/shorturl/AT123', '/ra/c-content']) {
        const html = renderMissingLocation(`https://example.test${BASE_PATH}${pathname}`);
        assert.doesNotMatch(html, />404<\/h1>/, pathname);
        assert.match(html, /<h1\b/, pathname);
    }
});
