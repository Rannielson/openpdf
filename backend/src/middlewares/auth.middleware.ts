import { FastifyRequest, FastifyReply } from 'fastify';
import { authService } from '../modules/auth/auth.service';

declare module 'fastify' {
    interface FastifyRequest {
        apiKeyId?: string;
        scopes?: string[];
    }
}

export async function authMiddleware(
    request: FastifyRequest,
    reply: FastifyReply
): Promise<void> {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Missing or invalid Authorization header',
        });
    }

    const token = authHeader.replace('Bearer ', '').trim();

    const apiKeyData = await authService.validateApiKey(token);

    if (!apiKeyData) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid API key',
        });
    }

    // Attach to request for use in handlers
    request.apiKeyId = apiKeyData.id;
    request.scopes = apiKeyData.scopes;
}
