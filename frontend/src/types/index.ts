export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Product {
  _id: string;
  name: string;
  sku?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold?: number;
}

export interface InvoiceItem {
  productId: string;
  productName?: string;
  quantity: number;
  price?: number;
  total?: number;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  customerName: string;
  items: InvoiceItem[];
  subTotal: number;
  taxRate: number;
  totalTax: number;
  grandTotal: number;
  status: 'Paid' | 'Unpaid' | 'Draft';
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
}
export interface ProductFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: Product | null;
    onSave: () => void;
}
