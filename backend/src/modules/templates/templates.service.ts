import { prisma } from '../../lib/prisma';
import { CreateTemplateInput } from './templates.types';

export class TemplatesService {
    async createTemplate(input: CreateTemplateInput) {
        const template = await prisma.pdfTemplate.create({
            data: {
                id: input.id,
                name: input.name,
                subtitle: input.subtitle,
                logoUrl: input.logoUrl,
                paperSize: input.paperSize,
                orientation: input.orientation,
                columnsCount: input.columnsCount,
                columnsDefinition: input.columnsDefinition as any,
            },
        });

        return template;
    }

    async getTemplate(id: string) {
        const template = await prisma.pdfTemplate.findUnique({
            where: { id },
        });

        return template;
    }

    async listTemplates() {
        const templates = await prisma.pdfTemplate.findMany({
            orderBy: { createdAt: 'desc' },
        });

        return templates;
    }

    async updateTemplate(id: string, input: Partial<CreateTemplateInput>) {
        const template = await prisma.pdfTemplate.update({
            where: { id },
            data: {
                name: input.name,
                subtitle: input.subtitle,
                logoUrl: input.logoUrl,
                paperSize: input.paperSize,
                orientation: input.orientation,
                columnsCount: input.columnsCount,
                columnsDefinition: input.columnsDefinition as any,
            },
        });

        return template;
    }

    async deleteTemplate(id: string) {
        await prisma.pdfTemplate.delete({
            where: { id },
        });
    }
}

export const templatesService = new TemplatesService();
