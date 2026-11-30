import { readTextFile } from './readTextFile';

const WEBVTT_HEADER = /^WEBVTT(?:[ \t][^\r\n]*)?\r?\n/;
const WEBVTT_CUE = /(?:^|\n)(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}[ \t]+-->[ \t]+(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}[^\r\n]*\r?\n\S/;

export async function readCaptionFile(file: Blob): Promise<string> {
    const text = await readTextFile(file);
    if (!WEBVTT_HEADER.test(text) || !WEBVTT_CUE.test(text)) {
        throw new Error('A WebVTT file with caption cues is required');
    }
    return text;
}
