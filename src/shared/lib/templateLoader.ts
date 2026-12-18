import { withBasePath } from '@/shared/lib/basePath';

/** Each template pack under `public/layouts` ships as one JSON array in this file. */
const PACK_FILE_NAME = 'templates.json';

export function getTemplatePackPath(directory: string): string {
    return `/layouts/${directory}/${PACK_FILE_NAME}`;
}

async function fetchTemplatePack<Template>(directory: string): Promise<Template[]> {
    const path = getTemplatePackPath(directory);
    const response = await fetch(withBasePath(path));
    if (!response.ok) {
        throw new Error(`Failed to load template pack: ${path} (status ${response.status})`);
    }

    const pack: unknown = await response.json();
    if (!Array.isArray(pack)) {
        throw new TypeError(`Template pack is not a list: ${path}`);
    }
    return pack as Template[];
}

/**
 * Creates a loader for one template pack. The pack is fetched once and reused;
 * a failed load is not cached, so the next call tries again.
 */
export function createTemplatePackLoader<Template>(directory: string): () => Promise<Template[]> {
    let cache: Template[] | null = null;

    return async () => {
        cache ??= await fetchTemplatePack<Template>(directory);
        return cache;
    };
}
