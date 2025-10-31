/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, type FC, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ProductSelectionModal } from "../../components";
import { InvoicePreviewModal } from "../../components/InvoicePreviewModal";
import { api } from "../../services/api";
import type { Customer, Invoice, InvoiceItem, Product } from "../../types";
import { useRouter } from "../../context";

export const CreateInvoicePage: FC = () => {
  const { navigate } = useRouter()!;
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  console.log("Selected Customer ID:", selectedCustomerId);
  const [items, setItems] = useState<Partial<InvoiceItem>[]>([
    // Start with an empty list
  ]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [taxRate, setTaxRate] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  
  // State for the preview modal
  const [createdInvoice, setCreatedInvoice] = useState<Invoice | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);


  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Fetch both products and customers in parallel
        const [productsRes, customersRes] = await Promise.all([
          api.get<Product[]>('/products'),
          api.get<Customer[]>('/customers')
        ]);
        setProducts(productsRes?.data);
        setCustomers(customersRes.data);
      } catch (error) { console.error("Failed to fetch initial data for invoice form", error); }
    };
    fetchInitialData();
  }, []);

  const handleQuantityChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index].quantity = Number.parseInt(value) || 1;
    setItems(newItems);
  };
  
  const handleProductSelect = (product: Product) => {
    const existingItemIndex = items.findIndex((item) => item.productId === product._id);
    
    if (existingItemIndex > -1) {
      const newItems = [...items];
      newItems[existingItemIndex].quantity = (newItems[existingItemIndex].quantity || 0) + 1;
      setItems(newItems);
    } else {
      setItems([...items, { productId: product._id, quantity: 1, price: product.price }]);
    }
  };

  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const calculateTotals = () => {
    const subTotal = items.reduce((acc, item) => {
      const product = products.find((p) => p._id === item.productId);
      return acc + (product ? product.price * (item.quantity || 0) : 0);
    }, 0);
    const totalTax = subTotal * (taxRate / 100);
    const grandTotal = subTotal + totalTax;
    return { subTotal, totalTax, grandTotal };
  };

  const { subTotal, totalTax, grandTotal } = calculateTotals();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (items.length === 0) {
      toast.error('Please add at least one item to the invoice.');
      setIsLoading(false);
      return;
    }
    if (!selectedCustomerId) {
      toast.error('Please select a customer.');
      setIsLoading(false);
      return;
    }
    if (items.some(i => !i.productId || (i.quantity || 0) <= 0)) {
      toast.error('Please select a product for all items and ensure quantity is positive.');
      setIsLoading(false);
      return;
    }
    
    const finalizedItems = items.map((item) => {
        const product = products.find((p) => p._id === item.productId);
        return {
            productId: item.productId!,
            quantity: item.quantity!,
            price: product!.price
        };
    });

    try {
      // The backend should create the invoice and return the complete invoice object
      const { data: newInvoice } = await api.post<Invoice>('/invoices', { 
        customerId: selectedCustomerId, 
        items: finalizedItems, 
        taxRate, 
        status: 'Unpaid',
        subTotal, // Send calculated totals
        totalTax,
        grandTotal
      });
      
      // Set the created invoice and open the preview modal
      setCreatedInvoice(newInvoice);
      setIsPreviewModalOpen(true);
      
      // Clear the form
      setSelectedCustomerId('');
      setItems([]);
      setTaxRate(0);

    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create invoice.');
    } finally {
      setIsLoading(false);
    }
  };

  const closePreviewModal = () => {
    setIsPreviewModalOpen(false);
    setCreatedInvoice(null);
    // After closing preview, navigate to invoices list
    navigate('/invoices');
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Create New Invoice</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-8">
        {/* Left Column: Items */}
        <div className="col-span-2 bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Invoice Items</h2>
          
          <div className="space-y-3 mb-4">
            {items.map((item, index) => {
              const product = products.find(p => p._id === item.productId);
              if (!product) return null;
              return (
                <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <img 
                    src={product.imageUrl || 'https://placehold.co/40x40/e2e8f0/334155?text=Img'} 
                    alt={product.name} 
                    className="w-10 h-10 rounded-md object-cover"
                    onError={(e) => (e.currentTarget.src = 'https://placehold.co/40x40/e2e8f0/334155?text=Err')}
                  />
                  <span className="flex-1 font-medium text-gray-800">{product.name}</span>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(index, e.target.value)}
                    className="w-20 px-3 py-1 bg-white border border-gray-300 rounded-md text-center"
                  />
                  <span className="w-20 text-right text-gray-600">&#8377;{(product.price * (item.quantity || 0)).toFixed(2)}</span>
                  <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 font-bold">&times;</button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsProductModalOpen(true)}
            className="w-full py-3 border-2 border-dashed border-blue-400 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"
          >
            + Add Product from Inventory
          </button>
        </div>

        {/* Right Column: Details & Summary */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Customer</h2>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="customer-select">Select Customer</label>
            <select
              id="customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="" disabled>-- Choose a customer --</option>
              {customers.map(customer => (
                <option key={customer._id} value={customer._id}>{customer.name}</option>
              ))}
            </select>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-gray-800">&#8377;{subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tax (%)</span>
                <input
                  type="number"
                  step="0.01"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number.parseFloat(e.target.value) || 0)}
                  className="w-20 px-3 py-1 bg-gray-50 border border-gray-300 rounded-md text-right"
                />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax Amount</span>
                <span className="font-medium text-gray-800">&#8377;{totalTax.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 mt-3 pt-3">
                <div className="flex justify-between text-xl font-bold">
                  <span className="text-gray-800">Total</span>
                  <span className="text-blue-600">&#8377;{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-md transition-transform hover:scale-105 disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save & Preview Invoice'}
          </button>
        </div>
      </form>
      
      <ProductSelectionModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        products={products}
        onProductSelect={handleProductSelect}
      />

      <InvoicePreviewModal
        isOpen={isPreviewModalOpen}
        onClose={closePreviewModal}
        invoice={createdInvoice}
      />
    </div>
  );
};
