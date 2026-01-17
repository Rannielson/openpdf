import { FastifyInstance } from 'fastify';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { requireScope } from '../../middlewares/scope.middleware';
import { templatesService } from './templates.service';
import { CreateTemplateSchema } from './templates.types';

export async function templatesRoutes(fastify: FastifyInstance) {
    // Create Template
    fastify.post(
        '/templates',
        {
            preHandler: [authMiddleware, requireScope('templates:write')],
        },
        async (request, reply) => {
            try {
                const input = CreateTemplateSchema.parse(request.body);
                const template = await templatesService.createTemplate(input);

                return reply.status(201).send(template);
            } catch (error) {
                if (error instanceof Error) {
                    return reply.status(400).send({ error: error.message });
                }
                throw error;
            }
        }
    );

    // List Templates
    fastify.get(
        '/templates',
        {
            preHandler: [authMiddleware, requireScope('templates:read')],
        },
        async (request, reply) => {
            const templates = await templatesService.listTemplates();
            return reply.send(templates);
        }
    );

    // Get Template
    fastify.get(
        '/templates/:id',
        {
            preHandler: [authMiddleware, requireScope('templates:read')],
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };
            const template = await templatesService.getTemplate(id);

            if (!template) {
                return reply.status(404).send({ error: 'Template not found' });
            }

            return reply.send(template);
        }
    );

    // Update Template
    fastify.put(
        '/templates/:id',
        {
            preHandler: [authMiddleware, requireScope('templates:write')],
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };

            try {
                const input = CreateTemplateSchema.partial().parse(request.body);
                const template = await templatesService.updateTemplate(id, input);
                return reply.send(template);
            } catch (error) {
                if (error instanceof Error) {
                    return reply.status(400).send({ error: error.message });
                }
                throw error;
            }
        }
    );

    // Delete Template
    fastify.delete(
        '/templates/:id',
        {
            preHandler: [authMiddleware, requireScope('templates:write')],
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };

            try {
                await templatesService.deleteTemplate(id);
                return reply.status(204).send();
            } catch (error) {
                return reply.status(404).send({ error: 'Template not found' });
            }
        }
    );
}
