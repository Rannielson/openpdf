import { FastifyInstance } from 'fastify';
import { authService } from './auth.service';
import { CreateApiKeySchema } from './auth.types';

export async function authRoutes(fastify: FastifyInstance) {
    // Create API Key
    fastify.post('/api-keys', async (request, reply) => {
        try {
            const input = CreateApiKeySchema.parse(request.body);
            const result = await authService.createApiKey(input);

            return reply.status(201).send(result);
        } catch (error) {
            if (error instanceof Error) {
                return reply.status(400).send({ error: error.message });
            }
            throw error;
        }
    });

    // List API Keys
    fastify.get('/api-keys', async (request, reply) => {
        const keys = await authService.listApiKeys();
        return reply.send(keys);
    });

    // Revoke API Key
    fastify.delete('/api-keys/:id', async (request, reply) => {
        const { id } = request.params as { id: string };

        try {
            await authService.revokeApiKey(id);
            return reply.status(204).send();
        } catch (error) {
            return reply.status(404).send({ error: 'API key not found' });
        }
    });
}
