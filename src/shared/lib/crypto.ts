const SHORT_HASH_LENGTH = 8;
const HASH_ALGORITHM = 'SHA-256';

export async function generateHash(content: string): Promise<string> {
    return (await generateFullHash(content)).slice(0, SHORT_HASH_LENGTH);
}

export async function generateFullHash(content: string): Promise<string> {
    try {
        const data = new TextEncoder().encode(content);
        const hashBuffer = await crypto.subtle.digest(HASH_ALGORITHM, data);
        return Array.from(new Uint8Array(hashBuffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
    } catch (error) {
        throw new Error('Failed to generate hash', { cause: error });
    }
}
