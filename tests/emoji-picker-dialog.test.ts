import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ReactElement } from 'react';
import type { Root } from 'react-dom/client';
import { ThemeProvider } from 'styled-components';
import theme from '../public/layouts/templates/matrix-dark.json';
import { installDomEnvironment } from './helpers/headlessEditor';
import { emojibaseResponseBody } from './helpers/emojiData';
import type { EmojiPickerLabels } from '../src/shared/ui/EmojiPicker';

const LABELS: EmojiPickerLabels = {
    title: 'Insert emoji', search: 'Search emoji', skinTone: 'Skin tone',
    loading: 'Loading emoji', empty: 'No emoji found', close: 'Close',
};
const EXTRA_DOM_GLOBALS = ['HTMLDialogElement', 'HTMLInputElement', 'HTMLIFrameElement', 'Event', 'MouseEvent'] as const;
const DATA_LOAD_TIMEOUT_MS = 5000;
const POLL_INTERVAL_MS = 10;

let compactViewport = false;
let root: Root;
let act: typeof import('react').act;
let I18nProvider: typeof import('../src/shared/lib/i18n').I18nProvider;
let EmojiToolbarButton: typeof import('../src/shared/ui/RichTextEditor/EmojiToolbarButton').EmojiToolbarButton;
const originalFetch = globalThis.fetch;
const selected: string[] = [];

/** jsdom has no modal dialogs, layout observers, media queries or storage here; these cover what the picker asks of the browser. */
function installBrowserStubs(window: Window & typeof globalThis): void {
    const globals = globalThis as unknown as Record<string, unknown>;
    for (const key of EXTRA_DOM_GLOBALS) globals[key] = window[key];
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement): void {
        this.setAttribute('open', '');
    };
    window.HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement): void {
        if (!this.hasAttribute('open')) return;
        this.removeAttribute('open');
        this.dispatchEvent(new window.Event('close'));
    };
    class ResizeObserverStub {
        observe(): void { /* jsdom performs no layout, so there is nothing to observe */ }
        disconnect(): void { /* nothing was observed */ }
    }
    globals.ResizeObserver = ResizeObserverStub;
    const stored = new Map<string, string>();
    globals.localStorage = {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => { stored.set(key, value); },
        removeItem: (key: string) => { stored.delete(key); },
    };
    window.matchMedia = ((query: string) => ({ matches: compactViewport, media: query })) as typeof window.matchMedia;
    window.HTMLCanvasElement.prototype.getContext = (() => null) as typeof window.HTMLCanvasElement.prototype.getContext;
    globals.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.fetch = async (input) => {
        const body = emojibaseResponseBody(String(input));
        return body === null ? new Response(null, { status: 404 }) : new Response(body, { headers: { etag: 'fixture' } });
    };
}

function trigger(): HTMLButtonElement {
    const button = document.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]');
    assert.ok(button, 'the emoji button is rendered');
    return button;
}

function dialog(): HTMLDialogElement | null {
    return document.querySelector('dialog');
}

async function click(element: Element, position: { clientX?: number; clientY?: number } = {}): Promise<void> {
    await act(async () => {
        element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...position }));
    });
}

async function openPicker(): Promise<HTMLDialogElement> {
    await click(trigger());
    const opened = dialog();
    assert.ok(opened, 'the picker opens as a dialog');
    assert.ok(opened.hasAttribute('open'), 'the dialog is shown');
    return opened;
}

async function waitFor<T>(read: () => T | null | undefined): Promise<T> {
    const deadline = Date.now() + DATA_LOAD_TIMEOUT_MS;
    while (Date.now() < deadline) {
        const value = read();
        if (value) return value;
        await act(async () => { await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS)); });
    }
    throw new Error('The picker did not reach the expected state');
}

function findEmoji(label: string): Promise<HTMLButtonElement> {
    return waitFor(() => document.querySelector<HTMLButtonElement>(`dialog button[aria-label="${label}"]`));
}

/** Types into the search field the way React expects from a real keystroke. */
async function search(opened: HTMLDialogElement, text: string): Promise<void> {
    const input = opened.querySelector('input') as HTMLInputElement;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    await act(async () => {
        setValue?.call(input, text);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

function render(element: ReactElement): ReactElement {
    return createElement(ThemeProvider, {
        theme: { ...theme, mode: 'dark' as const },
        children: createElement(I18nProvider, { children: element }),
    });
}

before(async () => {
    const dom = installDomEnvironment();
    installBrowserStubs(dom.window as unknown as Window & typeof globalThis);
    ({ act } = await import('react'));
    ({ I18nProvider } = await import('../src/shared/lib/i18n'));
    ({ EmojiToolbarButton } = await import('../src/shared/ui/RichTextEditor/EmojiToolbarButton'));
    const { createRoot } = await import('react-dom/client');
    const container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
});

beforeEach(async () => {
    compactViewport = false;
    selected.length = 0;
    await act(async () => root.render(null));
    await act(async () => {
        root.render(render(createElement(EmojiToolbarButton, {
            labels: LABELS, disabled: false, onSelect: (emoji: string) => { selected.push(emoji); },
        })));
    });
});

after(async () => {
    await act(async () => root.unmount());
    globalThis.fetch = originalFetch;
});

test('the emoji button opens a labelled modal picker and locks the page behind it', async () => {
    assert.equal(trigger().getAttribute('aria-expanded'), 'false');
    assert.equal(dialog(), null);

    const opened = await openPicker();

    assert.equal(trigger().getAttribute('aria-expanded'), 'true');
    assert.equal(trigger().getAttribute('aria-controls'), opened.id);
    assert.equal(document.getElementById(opened.getAttribute('aria-labelledby') ?? '')?.textContent, LABELS.title);
    assert.equal(document.body.style.overflow, 'hidden');
    assert.ok(opened.querySelector(`input[aria-label="${LABELS.search}"][placeholder="${LABELS.search}"]`));
    assert.ok(opened.querySelector(`button[aria-label^="${LABELS.skinTone}"]`));
    assert.equal(opened.querySelector('[frimousse-loading]')?.textContent, LABELS.loading);

    await click(opened.querySelector(`button[aria-label="${LABELS.close}"]`) as Element);
    assert.equal(dialog(), null);
    assert.equal(document.body.style.overflow, '');
    assert.equal(trigger().getAttribute('aria-expanded'), 'false');
});

test('choosing an emoji closes the picker before handing the emoji over', async () => {
    await openPicker();
    const emoji = await findEmoji('Grinning face');
    assert.equal(emoji.textContent, '😀');

    await click(emoji);

    assert.deepEqual(selected, ['😀']);
    assert.equal(dialog(), null);
    assert.equal(document.body.style.overflow, '');
});

test('searching filters the catalog and the skin tone choice applies to the emoji that support it', async () => {
    const opened = await openPicker();
    await findEmoji('Grinning face');

    await click(opened.querySelector('[frimousse-skin-tone-selector]') as Element);
    await search(opened, 'wav');
    const wavingHand = await findEmoji('Waving hand');
    assert.equal(wavingHand.textContent, '👋🏻');
    assert.equal(opened.querySelector('button[aria-label="Grinning face"]'), null);

    await search(opened, 'no such emoji');
    await waitFor(() => opened.querySelector('[frimousse-empty]'));
    assert.equal(opened.querySelector('[frimousse-empty]')?.textContent, LABELS.empty);
});

test('on wide screens the picker floats beside its button and focuses the search field', async () => {
    const opened = await openPicker();

    assert.match(opened.style.getPropertyValue('--emoji-picker-top'), /^\d+px$/);
    assert.match(opened.style.getPropertyValue('--emoji-picker-left'), /^\d+px$/);
    assert.equal(document.activeElement, opened.querySelector('input'));
});

test('on compact screens the picker is a centered modal that does not raise the keyboard', async () => {
    compactViewport = true;

    const opened = await openPicker();

    assert.equal(opened.style.getPropertyValue('--emoji-picker-top'), '');
    assert.notEqual(document.activeElement, opened.querySelector('input'));
});

test('a click on the backdrop dismisses the picker, a click inside does not', async () => {
    const opened = await openPicker();

    await click(opened.querySelector('h2') as Element);
    assert.ok(dialog(), 'clicks on the content keep the picker open');
    await click(opened, { clientX: 0, clientY: 0 });
    assert.ok(dialog(), 'clicks within the dialog bounds keep the picker open');

    await click(opened, { clientX: 500, clientY: 500 });
    assert.equal(dialog(), null);
    assert.deepEqual(selected, []);
});

test('the picker follows viewport changes and stops listening once closed', async () => {
    const opened = await openPicker();
    opened.style.removeProperty('--emoji-picker-top');

    await act(async () => { window.dispatchEvent(new Event('resize')); });
    assert.match(opened.style.getPropertyValue('--emoji-picker-top'), /^\d+px$/);

    await click(opened.querySelector(`button[aria-label="${LABELS.close}"]`) as Element);
    opened.style.removeProperty('--emoji-picker-top');
    await act(async () => { window.dispatchEvent(new Event('resize')); });
    assert.equal(opened.style.getPropertyValue('--emoji-picker-top'), '');
});
