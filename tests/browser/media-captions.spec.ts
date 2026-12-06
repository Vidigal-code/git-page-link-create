import { expect, test, type Page } from '@playwright/test';
import { selectOption } from './select';

const CAPTIONS = 'WEBVTT\n\n00:00.000 --> 00:10.000\nAn accessible local preview.\n';

function createAudioFixture(): Buffer {
    const sampleRate = 8000;
    const bytesPerSample = 2;
    const dataLength = sampleRate * bytesPerSample;
    const buffer = Buffer.alloc(44 + dataLength);
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataLength, 4);
    buffer.write('WAVEfmt ', 8);
    buffer.writeUInt32LE(16, 16);
    buffer.writeUInt16LE(1, 20);
    buffer.writeUInt16LE(1, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
    buffer.writeUInt16LE(bytesPerSample, 32);
    buffer.writeUInt16LE(16, 34);
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataLength, 40);
    return buffer;
}

async function createVideoFixture(page: Page): Promise<Buffer> {
    const bytes = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas is unavailable');
        const stream = canvas.captureStream(10);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (event) => chunks.push(event.data);
        const completed = new Promise<Blob>((resolve) => {
            recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
        });
        recorder.start();
        context.fillStyle = '#146b8c';
        context.fillRect(0, 0, canvas.width, canvas.height);
        await new Promise((resolve) => setTimeout(resolve, 500));
        context.fillStyle = '#eee';
        context.fillRect(10, 10, 20, 20);
        await new Promise((resolve) => setTimeout(resolve, 500));
        recorder.stop();
        const blob = await completed;
        stream.getTracks().forEach((track) => track.stop());
        return Array.from(new Uint8Array(await blob.arrayBuffer()));
    });
    return Buffer.from(bytes);
}

async function openMediaPreview(page: Page, type: 'audio' | 'video'): Promise<void> {
    await page.addInitScript(() => { localStorage.setItem('git-page-link-create-locale', 'en'); });
    await page.goto('create/');
    await selectOption(page.getByLabel('Select content type', { exact: true }).first(), type);
    const fixture = type === 'audio'
        ? { name: 'sample.wav', mimeType: 'audio/wav', buffer: createAudioFixture() }
        : { name: 'sample.webm', mimeType: 'video/webm', buffer: await createVideoFixture(page) };
    await page.locator(`#${type}-upload`).setInputFiles(fixture);
    await expect(page.locator(type)).toBeVisible();
}

for (const mediaType of ['audio', 'video'] as const) {
    test(`${mediaType} preview loads real captions, replaces them and removes their resource`, async ({ page }) => {
        await openMediaPreview(page, mediaType);
        await expect(page.getByText('No captions provided.', { exact: false })).toBeVisible();
        const upload = page.getByLabel('Add captions (.vtt)', { exact: true });
        await upload.setInputFiles({ name: 'captions.vtt', mimeType: 'text/vtt', buffer: Buffer.from(CAPTIONS) });
        await expect(page.getByText('captions.vtt', { exact: true })).toBeVisible();
        const originalSource = await page.locator('track').getAttribute('src');
        expect(originalSource).toMatch(/^blob:/);
        const media = page.locator(mediaType);
        await expect.poll(() => media.evaluate((element: HTMLMediaElement) => element.readyState)).toBeGreaterThan(0);
        await media.evaluate((element: HTMLMediaElement) => { element.currentTime = 0.2; });
        await expect.poll(() => media.evaluate((element: HTMLMediaElement) => {
            const track = element.textTracks[0];
            const cue = track.activeCues?.[0] as VTTCue | undefined;
            return { mode: track.mode, text: cue?.text };
        })).toEqual({ mode: 'showing', text: 'An accessible local preview.' });
        if (mediaType === 'audio') await expect(page.getByText('An accessible local preview.', { exact: true })).toBeVisible();
        await selectOption(page.getByLabel('Caption language', { exact: true }), 'pt');
        await expect(page.locator('track')).toHaveAttribute('srclang', 'pt');

        await upload.setInputFiles({ name: 'replacement.vtt', mimeType: 'text/vtt', buffer: Buffer.from(CAPTIONS.replace('An accessible local preview.', 'Replacement captions.')) });
        await expect(page.getByText('replacement.vtt', { exact: true })).toBeVisible();
        expect(await page.locator('track').getAttribute('src')).not.toBe(originalSource);
        await expect.poll(() => page.evaluate(async (source) => {
            try { await fetch(source ?? ''); return true; } catch { return false; }
        }, originalSource)).toBe(false);

        await page.getByRole('button', { name: 'Remove captions', exact: true }).click();
        await expect(page.getByText('No captions provided.', { exact: false })).toBeVisible();
        await expect(page.locator('track')).not.toHaveAttribute('src');
        await expect(page.getByRole('button', { name: 'Remove captions', exact: true })).toHaveCount(0);
    });
}

test('invalid caption uploads explain the error and preserve playable media', async ({ page }) => {
    await openMediaPreview(page, 'audio');
    await page.getByLabel('Add captions (.vtt)', { exact: true }).setInputFiles({ name: 'empty.vtt', mimeType: 'text/vtt', buffer: Buffer.from('WEBVTT\n\n') });
    await expect(page.getByRole('alert').filter({ hasText: 'Choose a valid WebVTT file with caption cues.' })).toBeVisible();
    await expect(page.locator('audio')).toBeVisible();
    await expect(page.locator('track')).not.toHaveAttribute('src');
});

test('caption resource failures are reported by the native track loader', async ({ page }) => {
    await page.addInitScript(() => {
        const createObjectUrl = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (blob: Blob | MediaSource): string => {
            if (blob instanceof Blob && blob.type === 'text/vtt') return new URL('missing-captions.vtt', location.href).href;
            return createObjectUrl(blob);
        };
    });
    await page.route('**/missing-captions.vtt', (route) => route.abort());
    await openMediaPreview(page, 'audio');
    await page.getByLabel('Add captions (.vtt)', { exact: true }).setInputFiles({ name: 'captions.vtt', mimeType: 'text/vtt', buffer: Buffer.from(CAPTIONS) });
    await expect(page.getByRole('alert').filter({ hasText: 'The browser could not load these captions.' })).toBeVisible();
    await expect(page.getByText('No captions provided.', { exact: false })).toBeVisible();
    await expect(page.locator('track')).not.toHaveAttribute('src');
});
