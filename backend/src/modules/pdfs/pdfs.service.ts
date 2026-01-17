import fs from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { templatesService } from '../templates/templates.service';
import { rendererService } from './renderer.service';
import { s3Service } from '@/lib/s3';
import { RenderPdfInput } from './pdfs.types';

export class PdfsService {
    private storagePath: string;

    constructor() {
        this.storagePath = process.env.STORAGE_PATH || './storage/pdfs';
    }

    /**
     * Ensures storage directory exists
     */
    private async ensureStorageDir(): Promise<void> {
        await fs.mkdir(this.storagePath, { recursive: true });
    }

    /**
   * Creates a PDF document record and processes it synchronously
   */
    async createPdfDocument(input: RenderPdfInput) {
        // Validate template exists
        const template = await templatesService.getTemplate(input.templateId);
        if (!template) {
            throw new Error('Template not found');
        }

        // Create document record
        const document = await prisma.pdfDocument.create({
            data: {
                templateId: input.templateId,
                payload: input as any,
                status: 'PROCESSING',
            },
        });

        // Process PDF synchronously
        try {
            // Generate PDF
            const pdfBuffer = await rendererService.renderPdf(
                template,
                input.content,
                input.config
            );

            // Upload to S3
            const filename = `${document.id}.pdf`;
            const s3Url = await s3Service.uploadPdf(filename, pdfBuffer);

            // Also save locally as backup (optional)
            await this.ensureStorageDir();
            const localPath = path.join(this.storagePath, filename);
            await fs.writeFile(localPath, pdfBuffer);

            // Update document status with S3 URL
            await prisma.pdfDocument.update({
                where: { id: document.id },
                data: {
                    status: 'DONE',
                    pdfUrl: s3Url, // S3 public URL
                },
            });

            return {
                documentId: document.id,
                status: 'DONE' as const,
                pdfUrl: s3Url,
            };
        } catch (error) {
            console.error(`Error rendering PDF ${document.id}:`, error);

            await prisma.pdfDocument.update({
                where: { id: document.id },
                data: {
                    status: 'ERROR',
                    errorMsg: error instanceof Error ? error.message : 'Unknown error',
                },
            });

            throw error;
        }
    }

    /**
     * Gets a PDF document by ID
     */
    async getPdfDocument(id: string) {
        const document = await prisma.pdfDocument.findUnique({
            where: { id },
            include: {
                template: true,
            },
        });

        return document;
    }
}

export const pdfsService = new PdfsService();
