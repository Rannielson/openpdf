import { z } from 'zod';

export const ColumnDefinitionSchema = z.record(
    z.object({
        label: z.string(),
        type: z.enum(['text', 'number', 'currency', 'date']),
    })
);

export const CreateTemplateSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    subtitle: z.string().optional(),
    logoUrl: z.string().url().optional(),
    paperSize: z.enum(['A4', 'Letter']).default('A4'),
    orientation: z.enum(['portrait', 'landscape']).default('portrait'),
    columnsCount: z.number().int().positive(),
    columnsDefinition: ColumnDefinitionSchema,
});

export type CreateTemplateInput = z.infer<typeof CreateTemplateSchema>;
export type ColumnDefinition = z.infer<typeof ColumnDefinitionSchema>;
