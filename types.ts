
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  credits: number;
  role: 'user' | 'admin';
  status: 'active' | 'blocked';
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
}

export interface PaymentDetails {
  methodName: string;
  accountNumber: string;
  qrCodeUrl: string;
}

export interface Settings {
  paymentDetails: PaymentDetails;
  creditPackages: CreditPackage[];
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userEmail: string;
  packageId: string;
  packageName: string;
  trxId: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: string;
}
