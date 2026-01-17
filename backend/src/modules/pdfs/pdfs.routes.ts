import { FastifyInstance } from 'fastify';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { requireScope } from '../../middlewares/scope.middleware';
import { pdfsService } from './pdfs.service';
import { RenderPdfSchema } from './pdfs.types';

export async function pdfsRoutes(fastify: FastifyInstance) {
    // Render PDF
    fastify.post(
        '/pdfs/render',
        {
            preHandler: [authMiddleware, requireScope('pdf:render')],
        },
        async (request, reply) => {
            try {
                const input = RenderPdfSchema.parse(request.body);
                const result = await pdfsService.createPdfDocument(input);

                return reply.status(200).send(result);
            } catch (error) {
                if (error instanceof Error) {
                    return reply.status(400).send({ error: error.message });
                }
                throw error;
            }
        }
    );

    // Get PDF Document
    fastify.get(
        '/pdfs/:id',
        {
            preHandler: [authMiddleware, requireScope('pdf:read')],
        },
        async (request, reply) => {
            const { id } = request.params as { id: string };
            const document = await pdfsService.getPdfDocument(id);

            if (!document) {
                return reply.status(404).send({ error: 'Document not found' });
            }

            return reply.send({
                id: document.id,
                templateId: document.templateId,
                status: document.status,
                pdfUrl: document.pdfUrl,
                errorMsg: document.errorMsg,
                createdAt: document.createdAt,
                updatedAt: document.updatedAt,
            });
        }
    );
}
