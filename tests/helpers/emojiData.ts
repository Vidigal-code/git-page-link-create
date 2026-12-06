/** A small slice of the Emojibase dataset, in the shape served by its CDN. */
export const EMOJIBASE_DATA = [
    { emoji: '😀', label: 'grinning face', group: 0, subgroup: 0, version: 1, tags: ['face', 'grin'] },
    { emoji: '😂', label: 'face with tears of joy', group: 0, subgroup: 0, version: 0.6, tags: ['face', 'joy', 'laugh'] },
    {
        emoji: '👋', label: 'waving hand', group: 1, subgroup: 15, version: 0.6, tags: ['hand', 'wave'],
        skins: [
            { tone: 1, emoji: '👋🏻' }, { tone: 2, emoji: '👋🏼' }, { tone: 3, emoji: '👋🏽' },
            { tone: 4, emoji: '👋🏾' }, { tone: 5, emoji: '👋🏿' },
        ],
    },
    { emoji: '🏻', label: 'light skin tone', version: 1 },
];

export const EMOJIBASE_MESSAGES = {
    groups: [
        { key: 'smileys-emotion', message: 'smileys & emotion', order: 0 },
        { key: 'people-body', message: 'people & body', order: 1 },
        { key: 'component', message: 'components', order: 2 },
    ],
    subgroups: [{ key: 'country-flag', message: 'country flag', order: 98 }],
    skinTones: [
        { key: 'light', message: 'light skin tone' },
        { key: 'medium-light', message: 'medium-light skin tone' },
        { key: 'medium', message: 'medium skin tone' },
        { key: 'medium-dark', message: 'medium-dark skin tone' },
        { key: 'dark', message: 'dark skin tone' },
    ],
};

export const EMOJIBASE_URL_PATTERN = /emojibase-data[^/]*\/[a-z-]+\/(data|messages)\.json$/;

/** Body of the Emojibase file requested by `url`, or null for any other address. */
export function emojibaseResponseBody(url: string): string | null {
    const file = EMOJIBASE_URL_PATTERN.exec(url)?.[1];
    if (!file) return null;
    return JSON.stringify(file === 'data' ? EMOJIBASE_DATA : EMOJIBASE_MESSAGES);
}
