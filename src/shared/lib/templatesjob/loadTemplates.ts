import { createTemplatePackLoader } from '@/shared/lib/templateLoader';
import { JobTemplate } from './types';

export const loadTemplatesJob = createTemplatePackLoader<JobTemplate>('templatesjob');
