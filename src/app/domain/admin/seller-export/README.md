# Seller PDF Export

## 1. Install
npm install pdfkit
npm install -D @types/pdfkit

(If TS complains about the default import, set "esModuleInterop": true in tsconfig.)

## 2. Copy folder to
src/app/domain/admin/seller-export/

## 3. Register in src/app/domain/admin/admin.module.ts
import { SellerExportModule } from './seller-export/seller-export.module';
imports: [ ..., SellerExportModule ]

## 4. Endpoint (admin only)
GET /admin/sellers/export/pdf
Optional query: search, status, verificationStatus, startDate, endDate

## 5. Frontend
const res = await fetch(`${API}/admin/sellers/export/pdf?${params}`, {
  headers: { Authorization: `Bearer ${token}` },
});
const blob = await res.blob();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'sellers-report.pdf';
a.click();
URL.revokeObjectURL(url);
