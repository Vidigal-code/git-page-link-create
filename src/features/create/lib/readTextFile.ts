const UTF16_LE_BOM = [0xff, 0xfe] as const;
const UTF16_BE_BOM = [0xfe, 0xff] as const;
const UTF8_BOM = [0xef, 0xbb, 0xbf] as const;

function detectTextEncoding(bytes: Uint8Array, mimeType: string): string {
    if (UTF8_BOM.every((byte, index) => bytes[index] === byte)) return 'utf-8';
    if (bytes[0] === UTF16_LE_BOM[0] && bytes[1] === UTF16_LE_BOM[1]) return 'utf-16le';
    if (bytes[0] === UTF16_BE_BOM[0] && bytes[1] === UTF16_BE_BOM[1]) return 'utf-16be';
    return /(?:^|;)\s*charset\s*=\s*"?([^";\s]+)/i.exec(mimeType)?.[1] ?? 'utf-8';
}

function createTextDecoder(encoding: string): TextDecoder {
    try {
        return new TextDecoder(encoding);
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return new TextDecoder('utf-8');
    }
}

export async function readTextFile(file: Blob): Promise<string> {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return createTextDecoder(detectTextEncoding(bytes, file.type)).decode(bytes);
}
