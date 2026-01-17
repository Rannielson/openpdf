import { z } from 'zod';

export const RenderConfigSchema = z.object({
    paperSize: z.enum(['A4', 'Letter']).optional(),
    orientation: z.enum(['portrait', 'landscape']).optional(),
});

export const RenderContentSchema = z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    items: z.array(z.record(z.string())),
});

export const RenderPdfSchema = z.object({
    templateId: z.string(),
    config: RenderConfigSchema.optional(),
    content: RenderContentSchema,
});

export type RenderPdfInput = z.infer<typeof RenderPdfSchema>;
export type RenderConfig = z.infer<typeof RenderConfigSchema>;
export type RenderContent = z.infer<typeof RenderContentSchema>;
