import { FastifyRequest, FastifyReply } from 'fastify';

export function requireScope(requiredScope: string) {
    return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
        if (!request.scopes || !request.scopes.includes(requiredScope)) {
            return reply.status(403).send({
                error: 'Forbidden',
                message: `Missing required scope: ${requiredScope}`,
            });
        }
    };
}
