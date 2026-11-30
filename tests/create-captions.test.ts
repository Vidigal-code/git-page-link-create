import test from 'node:test';
import assert from 'node:assert/strict';
import { readCaptionFile } from '../src/features/create/lib/captions';

test('caption uploads preserve real WebVTT cue text and timings', async () => {
    const captions = 'WEBVTT\n\n00:00.000 --> 00:02.000\nOlá!\n';

    assert.equal(await readCaptionFile(new Blob([captions])), captions);
});

test('caption uploads reject unrelated or empty files instead of creating placeholder tracks', async () => {
    await assert.rejects(readCaptionFile(new Blob(['<html>not captions</html>'])), /WebVTT/);
    await assert.rejects(readCaptionFile(new Blob(['WEBVTT\n\n'])), /WebVTT/);
});
