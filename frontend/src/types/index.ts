export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
}

export interface Product {
  _id: string;
  name: string;
  sku?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  imageUrl?: string;
}

export interface Customer {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  balance?: number;
}

export interface InvoiceItem {
  _id?: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number; // Price at the time of sale
  total: number;
}

export interface Invoice {
  _id: string;
  user: string;
  invoiceNumber: string;
  customerId: string; // Changed from customerName
  customerName: string;
  customerDetails?: Customer; // For populated data
  items: InvoiceItem[];
  subTotal: number;
  taxRate: number;
  totalTax: number;
  grandTotal: number;
  paidAmount: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Unpaid';
  createdAt: string;
  updatedAt: string;
  invoiceDate: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  initialize: () => void;
}
