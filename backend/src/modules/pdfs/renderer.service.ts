import { chromium } from 'playwright';
import { PdfTemplate } from '@prisma/client';
import { RenderContent, RenderConfig } from './pdfs.types';

export class RendererService {
  /**
   * Builds HTML from template and content
   */
  private buildHtml(
    template: PdfTemplate,
    content: RenderContent,
    config?: RenderConfig
  ): string {
    const columnsDefinition = template.columnsDefinition as Record<
      string,
      { label: string; type: string }
    >;

    // Build column headers
    const headers = Object.entries(columnsDefinition)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .map(([_, col]) => `<div class="cell header">${col.label}</div>`)
      .join('');

    // Build data rows - each row wrapped in a container to prevent page breaks
    const rows = content.items
      .map((item) => {
        const cells = Object.entries(columnsDefinition)
          .sort(([a], [b]) => parseInt(a) - parseInt(b))
          .map(([key, col]) => {
            const value = item[key] || '';
            const cellClass = col.type === 'currency' || col.type === 'number' ? 'number' : 'text';
            return `<div class="cell ${cellClass}">${value}</div>`;
          })
          .join('');
        return `<div class="row-container">${cells}</div>`;
      })
      .join('');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    @page {
      margin: 20px;
    }

    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 40px;
      background: white;
      color: #1a1a1a;
    }

    header {
      margin-bottom: 30px;
      text-align: center;
    }

    .logo {
      max-width: 150px;
      max-height: 60px;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 8px;
    }

    h2 {
      font-size: 16px;
      font-weight: 400;
      color: #666;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(${template.columnsCount}, 1fr);
      gap: 0;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
    }

    .row-container {
      display: contents;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .cell {
      padding: 12px 16px;
      border-bottom: 1px solid #e0e0e0;
      border-right: 1px solid #e0e0e0;
      word-wrap: break-word;
      overflow-wrap: break-word;
      word-break: break-word;
      hyphens: auto;
      max-width: 200px;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .cell:nth-child(${template.columnsCount}n) {
      border-right: none;
    }

    .cell.header {
      background: #f5f5f5;
      font-weight: 600;
      font-size: 13px;
      color: #333;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cell.number {
      text-align: right;
      font-family: 'Courier New', monospace;
      font-size: 12px;
    }

    .cell.text {
      text-align: left;
      font-size: 12px;
      line-height: 1.4;
    }

    .footer {
      margin-top: 30px;
      text-align: center;
      font-size: 12px;
      color: #999;
    }
  </style>
</head>
<body>
  <header>
    ${template.logoUrl ? `<img src="${template.logoUrl}" class="logo" alt="Logo" />` : ''}
    <h1>${content.title}</h1>
    ${content.subtitle ? `<h2>${content.subtitle}</h2>` : ''}
  </header>

  <div class="grid">
    ${headers}
    ${rows}
  </div>

  <div class="footer">
    Generated on ${new Date().toLocaleDateString('pt-BR')}
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * Renders HTML to PDF using Playwright
   */
  async renderPdf(
    template: PdfTemplate,
    content: RenderContent,
    config?: RenderConfig
  ): Promise<Buffer> {
    const html = this.buildHtml(template, content, config);

    const browser = await chromium.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle' });

      const pdfBuffer = await page.pdf({
        format: (config?.paperSize || template.paperSize) as 'A4' | 'Letter',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px',
        },
        landscape: (config?.orientation || template.orientation) === 'landscape',
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }
}

export const rendererService = new RendererService();
