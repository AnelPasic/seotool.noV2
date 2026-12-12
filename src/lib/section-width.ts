import { z } from 'astro/zod';

export const sectionWidthSchema = z.preprocess(
  value => value === '' || value === 'default' || value == null ? undefined : value,
  z.enum(['full', 'golden']).optional(),
);
export type SectionWidth = z.infer<typeof sectionWidthSchema>;

export const contentWidthsSchema = z.preprocess(
  value => value == null ? undefined : value,
  z.object({
    service: sectionWidthSchema,
    article: sectionWidthSchema,
    articleToc: z.preprocess(
      value => value === '' || value == null ? undefined : value,
      z.enum(['compact', 'wide']).optional(),
    ),
  }).strict().optional(),
);
