import React from "react";
import type { InvoiceItem, Product } from "../../types";
import { api } from "../../services/api";

export const CreateInvoicePage: React.FC = () => {
  const [customerName, setCustomerName] = React.useState('');
  const [items, setItems] = React.useState<Partial<InvoiceItem>[]>([{ productId: '', quantity: 1 }]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [taxRate, setTaxRate] = React.useState(0);
  const [error, setError] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get<Product[]>('/products');
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products for invoice form", error);
        setError("Could not load products. Please check the connection.");
      }
    };
    fetchProducts();
  }, []);

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const currentItem = { ...newItems[index] };
    
    if(field === 'quantity') {
      currentItem.quantity = parseInt(value) || 1;
    } else {
      currentItem.productId = value;
    }

    newItems[index] = currentItem;
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { productId: '', quantity: 1 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const calculateTotals = () => {
    const subTotal = items.reduce((acc, item) => {
      const product = products.find(p => p._id === item.productId);
      const quantity = item.quantity || 0;
      return acc + (product ? product.price * quantity : 0);
    }, 0);
    const totalTax = subTotal * (taxRate / 100);
    const grandTotal = subTotal + totalTax;
    return { subTotal, totalTax, grandTotal };
  };

  const { subTotal, totalTax, grandTotal } = calculateTotals();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (items.some(i => !i.productId || (i.quantity || 0) <= 0)) {
      setError('Please select a product for all items and ensure quantity is positive.');
      return;
    }
    
    // Create the final list of items with price at time of sale
    const invoiceItems = items.map(item => {
        const product = products.find(p => p._id === item.productId);
        return {
            productId: item.productId,
            quantity: item.quantity,
            price: product ? product.price : 0
        };
    });

    setIsLoading(true);
    try {
      await api.post('/invoices', { customerName, items: invoiceItems, taxRate });
      window.location.hash = '#/invoices';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create invoice. Please check server connection.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Create New Invoice</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg space-y-6">
        <div>
          <label className="text-sm font-bold text-gray-600 block mb-2">Customer Name</label>
          <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full md:w-1/2 p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" required />
        </div>
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800">Items</h3>
          {items.map((item, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-md">
              <select value={item.productId} onChange={e => handleItemChange(index, 'productId', e.target.value)} className="flex-grow p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md">
                <option value="">Select a product</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} (${p.price}) - Stock: {p.stockQuantity}</option>)}
              </select>
              <input type="number" min="1" value={item.quantity || 1} onChange={e => handleItemChange(index, 'quantity', e.target.value)} className="w-24 p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" />
              <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-400 font-bold px-2">X</button>
            </div>
          ))}
          <button type="button" onClick={addItem} className="text-blue-600 hover:underline text-sm font-semibold">+ Add Item</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end border-t border-gray-200 pt-4">
          <div>
            <label className="text-sm font-bold text-gray-600 block mb-2">Tax Rate (%)</label>
            <input type="number" min="0" value={taxRate} onChange={e => setTaxRate(parseFloat(e.target.value) || 0)} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" />
          </div>
          <div className="text-right text-gray-600"><p>Subtotal:</p><p>Tax:</p><p className="font-bold text-gray-800 text-lg">Grand Total:</p></div>
          <div className="text-right text-gray-800"><p>${subTotal.toFixed(2)}</p><p>${totalTax.toFixed(2)}</p><p className="font-bold text-lg">${grandTotal.toFixed(2)}</p></div>
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <div className="pt-4 flex justify-end"><button type="submit" className="py-2 px-6 bg-green-500 hover:bg-green-600 rounded-lg text-white font-semibold shadow-md">Create Invoice</button></div>
      </form>
    </div>
  );
}

