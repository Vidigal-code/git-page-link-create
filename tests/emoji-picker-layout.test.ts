import test from 'node:test';
import assert from 'node:assert/strict';
import {
    EMOJI_CELL_MIN_SIZE,
    emojiColumnsForWidth,
    MAX_EMOJI_COLUMNS,
    MIN_EMOJI_COLUMNS,
    placeBesideAnchor,
} from '../src/shared/ui/EmojiPicker/layout';

const PANEL = { width: 372, height: 440 };
const DESKTOP = { width: 1280, height: 800 };
const GAP = 6;
const MARGIN = 8;

test('the number of emoji columns follows the available width within comfortable limits', () => {
    assert.equal(emojiColumnsForWidth(0), MIN_EMOJI_COLUMNS);
    assert.equal(emojiColumnsForWidth(264), Math.floor(264 / EMOJI_CELL_MIN_SIZE));
    assert.equal(emojiColumnsForWidth(346), 8);
    assert.equal(emojiColumnsForWidth(2000), MAX_EMOJI_COLUMNS);
    for (let width = 200; width <= 1000; width += 7) {
        const columns = emojiColumnsForWidth(width);
        assert.ok(width / columns >= EMOJI_CELL_MIN_SIZE || columns === MIN_EMOJI_COLUMNS, `cells stay comfortable at ${width}px`);
    }
});

test('the panel opens at full height right below its anchor when there is room', () => {
    assert.deepEqual(placeBesideAnchor({ top: 100, bottom: 134, left: 300 }, PANEL, DESKTOP), { top: 140, left: 300, height: 440 });
});

test('the panel opens above an anchor that sits near the bottom of the viewport', () => {
    assert.deepEqual(placeBesideAnchor({ top: 700, bottom: 734, left: 300 }, PANEL, DESKTOP), { top: 700 - GAP - 440, left: 300, height: 440 });
});

test('the panel shrinks towards the roomier side instead of covering its anchor', () => {
    const below = placeBesideAnchor({ top: 383, bottom: 417, left: 235 }, PANEL, DESKTOP);
    assert.deepEqual(below, { top: 417 + GAP, left: 235, height: DESKTOP.height - 417 - GAP - MARGIN });

    const above = placeBesideAnchor({ top: 420, bottom: 454, left: 235 }, PANEL, DESKTOP);
    assert.deepEqual(above, { top: MARGIN, left: 235, height: 420 - GAP - MARGIN });
    assert.equal(above.top + above.height + GAP, 420);
});

test('the panel never leaves the viewport and keeps a usable height', () => {
    const nearRightEdge = placeBesideAnchor({ top: 100, bottom: 134, left: 1200 }, PANEL, DESKTOP);
    assert.equal(nearRightEdge.left, DESKTOP.width - PANEL.width - MARGIN);

    const offscreenLeft = placeBesideAnchor({ top: 100, bottom: 134, left: -50 }, PANEL, DESKTOP);
    assert.equal(offscreenLeft.left, MARGIN);

    const shortViewport = placeBesideAnchor({ top: 150, bottom: 184, left: 20 }, PANEL, { width: 1000, height: 320 });
    assert.deepEqual(shortViewport, { top: MARGIN, left: 20, height: 240 });

    const tinyViewport = placeBesideAnchor({ top: 10, bottom: 44, left: 10 }, PANEL, { width: 300, height: 200 });
    assert.deepEqual(tinyViewport, { top: MARGIN, left: MARGIN, height: 240 });
});
