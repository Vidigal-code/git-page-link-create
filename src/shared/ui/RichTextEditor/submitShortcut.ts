/** The parts of a keyboard event that decide whether it submits the editor content. */
export type SubmitKeyEvent = Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey' | 'isComposing'>;

export interface SubmitContext {
    /** Enter continues a list while the caret is inside one. */
    insideList: boolean;
    /** Touch keyboards have no Shift+Enter, so there Enter keeps breaking lines. */
    touchKeyboard: boolean;
}

const SUBMIT_KEY = 'Enter';

/**
 * Tells whether a key press should submit the editor content: a plain Enter,
 * outside lists and text composition, on devices with a hardware keyboard.
 */
export function isSubmitShortcut(event: SubmitKeyEvent, { insideList, touchKeyboard }: SubmitContext): boolean {
    if (event.key !== SUBMIT_KEY || event.isComposing) return false;
    if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return false;
    return !insideList && !touchKeyboard;
}
