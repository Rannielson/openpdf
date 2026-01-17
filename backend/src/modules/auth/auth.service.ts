import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { prisma } from '../../lib/prisma';
import { CreateApiKeyInput, CreateApiKeyResponse, ApiKeyResponse } from './auth.types';

const SALT_ROUNDS = 10;

export class AuthService {
    /**
     * Generates a new API key with format sk_live_[32 random chars]
     */
    private generateApiKey(): string {
        return `sk_live_${nanoid(32)}`;
    }

    /**
     * Creates a new API key and returns it (only time the key is visible)
     */
    async createApiKey(input: CreateApiKeyInput): Promise<CreateApiKeyResponse> {
        const apiKey = this.generateApiKey();
        const keyHash = await bcrypt.hash(apiKey, SALT_ROUNDS);

        const record = await prisma.apiKey.create({
            data: {
                name: input.name,
                keyHash,
                scopes: input.scopes,
            },
        });

        return {
            id: record.id,
            name: record.name,
            scopes: record.scopes,
            createdAt: record.createdAt,
            apiKey, // Only returned once!
        };
    }

    /**
     * Validates an API key and returns the record with scopes
     */
    async validateApiKey(apiKey: string): Promise<{ id: string; scopes: string[] } | null> {
        const allKeys = await prisma.apiKey.findMany({
            where: { isActive: true },
            select: { id: true, keyHash: true, scopes: true },
        });

        for (const key of allKeys) {
            const isValid = await bcrypt.compare(apiKey, key.keyHash);
            if (isValid) {
                // Update last used timestamp
                await prisma.apiKey.update({
                    where: { id: key.id },
                    data: { lastUsedAt: new Date() },
                });

                return { id: key.id, scopes: key.scopes };
            }
        }

        return null;
    }

    /**
     * Lists all API keys (without the actual key values)
     */
    async listApiKeys(): Promise<ApiKeyResponse[]> {
        const keys = await prisma.apiKey.findMany({
            where: { isActive: true },
            select: {
                id: true,
                name: true,
                scopes: true,
                createdAt: true,
                lastUsedAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return keys;
    }

    /**
     * Revokes (soft deletes) an API key
     */
    async revokeApiKey(id: string): Promise<void> {
        await prisma.apiKey.update({
            where: { id },
            data: { isActive: false },
        });
    }
}

export const authService = new AuthService();
