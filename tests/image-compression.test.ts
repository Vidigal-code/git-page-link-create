import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { compressImageFile } from '../src/shared/lib/image';

const ENCODED_IMAGE = 'data:image/webp;base64,AA==';

function replaceGlobal(context: TestContext, name: string, value: unknown): void {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
    context.after(() => {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else Reflect.deleteProperty(globalThis, name);
    });
}

test('image compression releases decoded pixels when the requested size is reached', async (context) => {
    const bitmap = {
        width: 20,
        height: 20,
        close() { this.width = 0; this.height = 0; },
    };
    const createImageBitmap = async () => bitmap;
    replaceGlobal(context, 'window', { createImageBitmap });
    replaceGlobal(context, 'createImageBitmap', createImageBitmap);
    replaceGlobal(context, 'document', {
        createElement: () => ({
            width: 0,
            height: 0,
            getContext: () => ({ drawImage: context.mock.fn() }),
            toDataURL: () => ENCODED_IMAGE,
        }),
    });
    const progress: number[] = [];

    const result = await compressImageFile(new File(['image'], 'image.png'), {
        targetUrlLength: ENCODED_IMAGE.length,
        onProgress: (value) => progress.push(value),
    });

    assert.equal(result, ENCODED_IMAGE);
    assert.equal(progress.at(-1), 100);
    assert.equal(bitmap.width, 0);
});

test('image compression releases decoded pixels when canvas rendering fails', async (context) => {
    const bitmap = {
        width: 20,
        height: 20,
        close() { this.width = 0; this.height = 0; },
    };
    const createImageBitmap = async () => bitmap;
    replaceGlobal(context, 'window', { createImageBitmap });
    replaceGlobal(context, 'createImageBitmap', createImageBitmap);
    replaceGlobal(context, 'document', {
        createElement: () => ({ width: 0, height: 0, getContext: () => null }),
    });

    await assert.rejects(compressImageFile(new File(['image'], 'image.png')), /Canvas not supported/);

    assert.equal(bitmap.width, 0);
});

test('image compression falls back to Image decoding and JPEG encoding when required', async (context) => {
    const jpeg = 'data:image/jpeg;base64,AA==';
    class DecodedImage {
        src = '';
        naturalWidth = 20;
        naturalHeight = 20;
        async decode(): Promise<void> {}
    }
    replaceGlobal(context, 'window', {});
    replaceGlobal(context, 'Image', DecodedImage);
    replaceGlobal(context, 'document', {
        createElement: () => ({
            width: 0,
            height: 0,
            getContext: () => ({ drawImage: context.mock.fn() }),
            toDataURL: (mimeType: string) => mimeType === 'image/jpeg' ? jpeg : 'data:,',
        }),
    });

    const result = await compressImageFile(new File(['image'], 'image.png'), { targetUrlLength: jpeg.length });

    assert.equal(result, jpeg);
});
