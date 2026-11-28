// Flat shape of one seller row used by the PDF report
export interface SellerExportRow {
  fullName: string;
  email: string;
  phoneNumber: string;
  storeName: string;
  verificationStatus: string;
  accountStatus: string;
  totalProducts: number;
  activeProducts: number;
  averageRating: number;
  lastPostedAt: Date | null;
  joinedAt: Date;
}
