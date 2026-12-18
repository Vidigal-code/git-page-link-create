import { withBasePath } from '@/shared/lib/basePath';

/** Number of `template-NN.json` files in each template pack under `public/layouts`. */
export const TEMPLATE_PACK_SIZE = 120;

const FILE_NUMBER_MIN_DIGITS = 2;

export function getTemplatePackPaths(directory: string): string[] {
    return Array.from({ length: TEMPLATE_PACK_SIZE }, (_, index) => {
        const number = String(index + 1).padStart(FILE_NUMBER_MIN_DIGITS, '0');
        return `/layouts/${directory}/template-${number}.json`;
    });
}

async function fetchTemplate<Template>(path: string): Promise<Template> {
    const response = await fetch(withBasePath(path));
    if (!response.ok) {
        throw new Error(`Failed to load template: ${path}`);
    }
    return (await response.json()) as Template;
}

/**
 * Creates a loader for one template pack. The pack is fetched once and reused;
 * a failed load is not cached, so the next call tries again.
 */
export function createTemplatePackLoader<Template>(directory: string): () => Promise<Template[]> {
    let cache: Template[] | null = null;

    return async () => {
        cache ??= await Promise.all(getTemplatePackPaths(directory).map((path) => fetchTemplate<Template>(path)));
        return cache;
    };
}
