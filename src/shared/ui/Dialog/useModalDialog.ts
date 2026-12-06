import { useLayoutEffect, useRef, type MouseEvent, type RefObject } from 'react';

/**
 * Shows a `<dialog>` as a modal for as long as its component is mounted and keeps the page
 * behind it from scrolling. `onOpened` runs once, right after the dialog is shown.
 */
export function useModalDialog(onOpened?: (dialog: HTMLDialogElement) => void): RefObject<HTMLDialogElement | null> {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const onOpenedRef = useRef(onOpened);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        onOpenedRef.current?.(dialog);
        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    return dialogRef;
}

/** Whether a click on a modal dialog landed on its backdrop instead of on its content. */
export function isBackdropClick(event: MouseEvent<HTMLDialogElement>): boolean {
    if (event.target !== event.currentTarget) return false;
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom;
}
