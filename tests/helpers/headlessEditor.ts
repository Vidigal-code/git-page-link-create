import { JSDOM } from 'jsdom';
import { Editor } from '@tiptap/core';
import { createRichTextExtensions } from '../../src/shared/lib/richText/extensions';

const DOM_GLOBALS = [
    'window', 'document', 'navigator', 'MutationObserver', 'Node', 'Element', 'HTMLElement', 'Text',
    'DOMParser', 'Range', 'DocumentFragment', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
] as const;

let dom: JSDOM | null = null;

/** Installs a browser-like document so ProseMirror can mount outside a browser. */
export function installDomEnvironment(): JSDOM {
    if (dom) return dom;
    dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
    const windowObject = dom.window as unknown as Record<string, unknown>;
    for (const key of DOM_GLOBALS) {
        Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: windowObject[key] });
    }
    Object.defineProperty(globalThis, 'getSelection', {
        configurable: true, writable: true, value: () => dom?.window.getSelection() ?? null,
    });
    return dom;
}

export function createHeadlessEditor(content = ''): Editor {
    const environment = installDomEnvironment();
    const element = environment.window.document.createElement('div');
    environment.window.document.body.append(element);
    return new Editor({ element, extensions: createRichTextExtensions(), content });
}
