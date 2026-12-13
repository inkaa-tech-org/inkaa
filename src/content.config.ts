import { z } from 'zod';
export const domains = z.object({
  title: z.string(),
  slug: z.string(),
  order: z.number().int().min(1).max(5),
  indexCode: z.enum(['01', '02', '03', '04', '05']),
  status: z.enum(['active', 'horizon']),
  summary: z.string(),
  humanChallenge: z.string(),
  environmentNature: z.string(),
  machineUtility: z.string(),
  longTermVision: z.string(),
  principles: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  surface: z.enum(['light', 'dark']),
});
export const technology = z.object({
  title: z.string(),
  slug: z.string(),
  order: z.number().int().min(1),
  summary: z.string(),
  focusArea: z.string(),
  verificationApproach: z.string(),
  crossDomainRole: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  surface: z.enum(['light', 'dark']).default('light'),
});
export const applications = z.object({
  title: z.string(),
  slug: z.string(),
  order: z.number().int().min(1),
  summary: z.string(),
  publicPurpose: z.string(),
  intendedResearchAreas: z.array(z.string()).min(1),
  boundaries: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  surface: z.enum(['light', 'dark']).default('light'),
});
export const insights = z.object({
  title: z.string(),
  description: z.string(),
  published: z.boolean().default(false),
  publishedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  category: z.string(),
  readingTime: z.string(),
  author: z.string().default('INKAA Editorial'),
});
export const careers = z.object({
  title: z.string(),
  department: z.string(),
  locationMode: z.string(),
  summary: z.string(),
  published: z.boolean().default(false),
});
export const newsroom = z.object({
  title: z.string(),
  summary: z.string(),
  published: z.boolean().default(false),
  publishedAt: z.coerce.date().optional(),
  category: z.string(),
});
