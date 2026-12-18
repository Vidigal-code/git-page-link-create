import { createTemplatePackLoader } from '@/shared/lib/templateLoader';
import { PortfolioTemplate } from './types';

export const loadTemplatesPortfolio = createTemplatePackLoader<PortfolioTemplate>('templatesportfolio');
