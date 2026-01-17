import Fastify from 'fastify';
import cors from '@fastify/cors';
import path from 'path';
import fastifyStatic from '@fastify/static';
import { registerRoutes } from './routes';

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

const fastify = Fastify({
    logger: {
        level: process.env.LOG_LEVEL || 'info',
        transport:
            process.env.NODE_ENV === 'development'
                ? {
                    target: 'pino-pretty',
                    options: {
                        translateTime: 'HH:MM:ss Z',
                        ignore: 'pid,hostname',
                    },
                }
                : undefined,
    },
});

async function start() {
    try {
        // Register CORS
        await fastify.register(cors, {
            origin: true,
        });

        // Serve static files (PDFs)
        const storagePath = process.env.STORAGE_PATH || './storage/pdfs';
        await fastify.register(fastifyStatic, {
            root: path.resolve(storagePath),
            prefix: '/pdfs/',
        });

        // Register all routes
        await registerRoutes(fastify);

        // Health check
        fastify.get('/health', async () => {
            return { status: 'ok', timestamp: new Date().toISOString() };
        });

        // Global error handler
        fastify.setErrorHandler((error, request, reply) => {
            fastify.log.error(error);

            reply.status(error.statusCode || 500).send({
                error: error.name || 'InternalServerError',
                message: error.message || 'An unexpected error occurred',
            });
        });

        // Start server
        await fastify.listen({ port: PORT, host: HOST });

        fastify.log.info(`🚀 Server running at http://${HOST}:${PORT}`);
        fastify.log.info(`📄 PDF files served at http://${HOST}:${PORT}/pdfs/`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}

start();
