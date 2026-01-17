import { FastifyInstance } from 'fastify';
import { authRoutes } from './modules/auth/auth.routes';
import { templatesRoutes } from './modules/templates/templates.routes';
import { pdfsRoutes } from './modules/pdfs/pdfs.routes';

export async function registerRoutes(fastify: FastifyInstance) {
    // Register v1 API routes
    await fastify.register(
        async (instance) => {
            // Auth routes (no auth required to create/manage API keys initially)
            await instance.register(authRoutes, { prefix: '/auth' });

            // Template routes
            await instance.register(templatesRoutes);

            // PDF routes
            await instance.register(pdfsRoutes);
        },
        { prefix: '/v1' }
    );
}
