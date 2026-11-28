import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { SellerExportRow } from '../interfaces/seller-export-row.interface';

// Table column layout: header label, width and the value to render
const COLUMNS: {
  label: string;
  width: number;
  value: (row: SellerExportRow) => string;
}[] = [
  { label: 'Name', width: 95, value: (r) => r.fullName },
  { label: 'Email', width: 120, value: (r) => r.email },
  { label: 'Phone', width: 80, value: (r) => r.phoneNumber },
  { label: 'Store', width: 85, value: (r) => r.storeName },
  { label: 'Verification', width: 70, value: (r) => r.verificationStatus },
  { label: 'Status', width: 55, value: (r) => r.accountStatus },
  { label: 'Products', width: 50, value: (r) => String(r.totalProducts) },
  { label: 'Active', width: 40, value: (r) => String(r.activeProducts) },
  { label: 'Rating', width: 40, value: (r) => r.averageRating.toFixed(1) },
  {
    label: 'Last Posted',
    width: 70,
    value: (r) => (r.lastPostedAt ? r.lastPostedAt.toDateString() : 'Never'),
  },
  { label: 'Joined', width: 70, value: (r) => r.joinedAt.toDateString() },
];

const PAGE_MARGIN = 30;
const ROW_HEIGHT = 22;

@Injectable()
export class SellerReportPdfBuilder {
  // Build the whole PDF in memory and return it as a buffer
  build(rows: SellerExportRow[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: PAGE_MARGIN,
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      this.drawTitle(doc, rows);
      this.drawSummary(doc, rows);
      this.drawTable(doc, rows);

      doc.end();
    });
  }

  // Report title and generation date
  private drawTitle(doc: PDFKit.PDFDocument, rows: SellerExportRow[]): void {
    doc.fontSize(18).font('Helvetica-Bold').text('Sellers Report');
    doc
      .fontSize(9)
      .font('Helvetica')
      .fillColor('#666666')
      .text(`Generated: ${new Date().toUTCString()}`)
      .text(`Total sellers: ${rows.length}`)
      .fillColor('#000000')
      .moveDown();
  }

  // Key totals shown above the table
  private drawSummary(doc: PDFKit.PDFDocument, rows: SellerExportRow[]): void {
    const totalProducts = rows.reduce((sum, r) => sum + r.totalProducts, 0);
    const approved = rows.filter(
      (r) => r.verificationStatus === 'approved',
    ).length;

    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .text(`Approved sellers: ${approved}    Total products: ${totalProducts}`)
      .moveDown();
  }

  // Header row followed by one row per seller
  private drawTable(doc: PDFKit.PDFDocument, rows: SellerExportRow[]): void {
    let y = this.drawHeader(doc, doc.y);

    rows.forEach((row, index) => {
      // Start a new page when the row would overflow
      if (y + ROW_HEIGHT > doc.page.height - PAGE_MARGIN) {
        doc.addPage();
        y = this.drawHeader(doc, PAGE_MARGIN);
      }

      y = this.drawRow(doc, row, y, index % 2 === 0);
    });
  }

  // Draw the shaded column header and return the next y position
  private drawHeader(doc: PDFKit.PDFDocument, y: number): number {
    doc.rect(PAGE_MARGIN, y, this.tableWidth(), ROW_HEIGHT).fill('#1f2937');
    doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold');

    let x = PAGE_MARGIN;
    COLUMNS.forEach((col) => {
      doc.text(col.label, x + 4, y + 6, {
        width: col.width - 8,
        lineBreak: false,
      });
      x += col.width;
    });

    doc.fillColor('#000000');
    return y + ROW_HEIGHT;
  }

  // Draw one seller row with zebra striping and return the next y position
  private drawRow(
    doc: PDFKit.PDFDocument,
    row: SellerExportRow,
    y: number,
    shaded: boolean,
  ): number {
    if (shaded) {
      doc.rect(PAGE_MARGIN, y, this.tableWidth(), ROW_HEIGHT).fill('#f3f4f6');
    }

    doc.fillColor('#000000').fontSize(8).font('Helvetica');

    let x = PAGE_MARGIN;
    COLUMNS.forEach((col) => {
      doc.text(col.value(row), x + 4, y + 7, {
        width: col.width - 8,
        ellipsis: true,
        lineBreak: false,
      });
      x += col.width;
    });

    return y + ROW_HEIGHT;
  }

  // Sum of all column widths
  private tableWidth(): number {
    return COLUMNS.reduce((sum, col) => sum + col.width, 0);
  }
}
