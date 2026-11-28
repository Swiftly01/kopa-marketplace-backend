// Raw row shape returned by the seller export query
export interface SellerRawRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  accountStatus: string;
  averageRating: string | number | null;
  joinedAt: Date | string;
  lastPostedAt: Date | string | null;
  verificationStatus: string | null;
  storeName: string | null;
  totalProducts: string | number;
  activeProducts: string | number;
}
