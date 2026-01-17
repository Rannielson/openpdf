import { z } from 'zod';

export const CreateApiKeySchema = z.object({
    name: z.string().min(1),
    scopes: z.array(z.enum(['templates:read', 'templates:write', 'pdf:render', 'pdf:read'])),
});

export type CreateApiKeyInput = z.infer<typeof CreateApiKeySchema>;

export interface ApiKeyResponse {
    id: string;
    name: string;
    scopes: string[];
    createdAt: Date;
}

export interface CreateApiKeyResponse extends ApiKeyResponse {
    apiKey: string; // Only returned once on creation
}
