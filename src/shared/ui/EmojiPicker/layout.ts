/** Smallest comfortable side of an emoji cell, in pixels. */
export const EMOJI_CELL_MIN_SIZE = 40;
export const MIN_EMOJI_COLUMNS = 5;
export const MAX_EMOJI_COLUMNS = 10;

/** Preferred size of the picker when it floats beside its trigger, in pixels. */
export const EMOJI_POPOVER_SIZE: Readonly<Size> = { width: 372, height: 440 };
/** Shortest floating panel that still shows a useful number of emoji, in pixels. */
const MIN_PANEL_HEIGHT = 240;
/** Distance between the picker and the control that opened it, in pixels. */
const ANCHOR_GAP = 6;
/** Space kept between the picker and the edges of the viewport, in pixels. */
const VIEWPORT_MARGIN = 8;

export interface Size {
    width: number;
    height: number;
}

export interface AnchorBounds {
    top: number;
    bottom: number;
    left: number;
}

export interface Placement {
    top: number;
    left: number;
    height: number;
}

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(value, max));
}

/** How many emoji fit side by side in the given width while keeping comfortable touch targets. */
export function emojiColumnsForWidth(width: number): number {
    return clamp(Math.floor(width / EMOJI_CELL_MIN_SIZE), MIN_EMOJI_COLUMNS, MAX_EMOJI_COLUMNS);
}

/**
 * Places a floating panel right below its anchor, or above it when there is more room there.
 * The panel shrinks down to a usable minimum instead of covering its anchor and always stays
 * inside the viewport.
 */
export function placeBesideAnchor(anchor: AnchorBounds, panel: Size, viewport: Size): Placement {
    const roomBelow = viewport.height - anchor.bottom - ANCHOR_GAP - VIEWPORT_MARGIN;
    const roomAbove = anchor.top - ANCHOR_GAP - VIEWPORT_MARGIN;
    const opensBelow = roomBelow >= panel.height || roomBelow >= roomAbove;
    const height = clamp(opensBelow ? roomBelow : roomAbove, MIN_PANEL_HEIGHT, panel.height);
    const top = opensBelow ? anchor.bottom + ANCHOR_GAP : anchor.top - ANCHOR_GAP - height;
    return {
        top: clamp(top, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, viewport.height - height - VIEWPORT_MARGIN)),
        left: clamp(anchor.left, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, viewport.width - panel.width - VIEWPORT_MARGIN)),
        height,
    };
}
