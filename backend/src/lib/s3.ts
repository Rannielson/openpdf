import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export class S3Service {
    private s3Client: S3Client;
    private bucket: string;
    private clientName: string;

    constructor() {
        this.bucket = process.env.S3_BUCKET || 'atomossolucao';
        this.clientName = process.env.S3_CLIENT || 'proseg';

        const accessKey = process.env.S3_ACCESS_KEY;
        const secretKey = process.env.S3_SECRET_KEY;

        if (!accessKey || !secretKey) {
            throw new Error('S3 credentials not configured. Set S3_ACCESS_KEY and S3_SECRET_KEY environment variables.');
        }

        this.s3Client = new S3Client({
            endpoint: process.env.S3_ENDPOINT || 'https://fsn1.your-objectstorage.com',
            region: process.env.S3_REGION || 'fsn1',
            credentials: {
                accessKeyId: accessKey,
                secretAccessKey: secretKey,
            },
            forcePathStyle: true, // Necessário para S3-compatible storage
        });
    }

    /**
     * Upload PDF to S3 with organized folder structure
     * Path: clients/{clientName}/{YYYY-MM-DD}/{filename}
     */
    async uploadPdf(filename: string, buffer: Buffer): Promise<string> {
        // Generate folder structure with current date
        const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const key = `clients/${this.clientName}/${date}/${filename}`;

        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: buffer,
            ContentType: 'application/pdf',
            ACL: 'public-read', // Makes PDF publicly accessible
        });

        await this.s3Client.send(command);

        // Return public URL
        const endpoint = process.env.S3_ENDPOINT?.replace('https://', '') || 'fsn1.your-objectstorage.com';
        return `https://${this.bucket}.${endpoint}/${key}`;
    }

    /**
     * Get S3 URL for a file
     */
    getPublicUrl(key: string): string {
        const endpoint = process.env.S3_ENDPOINT?.replace('https://', '') || 'fsn1.your-objectstorage.com';
        return `https://${this.bucket}.${endpoint}/${key}`;
    }
}

export const s3Service = new S3Service();
