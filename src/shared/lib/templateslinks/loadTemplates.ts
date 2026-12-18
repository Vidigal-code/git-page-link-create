import { createTemplatePackLoader } from '@/shared/lib/templateLoader';
import { LinksTemplate } from './types';

export const loadTemplatesLinks = createTemplatePackLoader<LinksTemplate>('templateslinks');

export async function loadTemplateById(templateId: string): Promise<LinksTemplate | null> {
    const templates = await loadTemplatesLinks();
    return templates.find((item) => item.id === templateId) || null;
}
