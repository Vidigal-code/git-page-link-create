import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nProvider } from '../src/shared/lib/i18n';
import { MediaPreview } from '../src/features/create/ui/MediaPreview';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';

test('media preview offers a caption upload without inventing a caption source', () => {
    const preview = createElement(MediaPreview, { source: 'blob:example', type: 'video' });
    const content = createElement(I18nProvider, { children: preview });
    const html = renderToStaticMarkup(createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const }, children: content,
    }));

    assert.match(html, /type="file"[^>]+accept="\.vtt,text\/vtt"/);
    assert.match(html, /<video[^>]+src="blob:example"/);
    assert.match(html, /<track[^>]+kind="captions"/);
    assert.doesNotMatch(html, /<track[^>]+src="/);
    assert.match(html, /<button[^>]+role="combobox"[^>]+aria-haspopup="dialog"/);
});
