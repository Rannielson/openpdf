import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateTemplate() {
    const result = await prisma.pdfTemplate.update({
        where: { id: 'boletos-proseg' },
        data: {
            columnsCount: 7,
            columnsDefinition: {
                "0": { label: "Situação", type: "text" },
                "1": { label: "Contato", type: "text" },
                "2": { label: "Vencimento", type: "text" },
                "3": { label: "Situação Boleto", type: "text" },
                "4": { label: "Valor", type: "currency" },
                "5": { label: "Placa", type: "text" },
                "6": { label: "Nome", type: "text" }
            }
        },
    });

    console.log('✅ Template atualizado:', result);
}

updateTemplate()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
