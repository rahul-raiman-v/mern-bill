/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, type FC, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader } from "lucide-react";
import { ProductSelectionModal } from "../../components";
import { api } from "../../services/api";
import type { Product } from "../../types";
import { useRouter } from "../../context";

interface PurchaseItem {
  productId: string;
  quantity: number;
}

export const PurchasePage: FC = () => {
  const { navigate } = useRouter()!;
  const [items, setItems] = useState<Partial<PurchaseItem>[]>([
    // Start with an empty list
  ]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get<Product[]>('/products');
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products for purchase form", error);
      }
    };
    fetchProducts();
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
      setItems([...items, { productId: product._id, quantity: 1 }]);
    }
  };

  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (items.length === 0 || items.some(i => !i.productId || (i.quantity || 0) <= 0)) {
      toast.error('Please add at least one product with a valid quantity.');
      setIsLoading(false);
      return;
    }

    const finalizedItems = items.map((item) => ({
      productId: item.productId!,
      quantity: item.quantity!,
    }));

    try {
      await api.post('/purchases/record', { items: finalizedItems });
      toast.success('Stock updated successfully!');
      navigate('/inventory'); // Navigate to inventory to see updated stock
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record purchase.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">Record Purchase</h1>
      <p className="text-lg text-gray-600 mb-8">Add products and quantities received to update your inventory stock.</p>

      <form onSubmit={handleSubmit}>
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Purchased Items</h2>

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
                  />
                  <span className="flex-1 font-medium text-gray-800">{product.name}</span>
                  <label className="text-sm font-medium text-gray-600">Quantity:</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(index, e.target.value)}
                    className="w-24 px-3 py-1 bg-white border border-gray-300 rounded-md text-center"
                  />
                  <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 font-bold text-2xl">&times;</button>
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

        <div className="flex justify-end">
          <button
            type="submit"
            className="w-full md:w-auto py-3 px-8 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-md transition-transform hover:scale-105 disabled:opacity-50"
            disabled={isLoading || items.length === 0}
          >
            {isLoading ? <Loader className="animate-spin" /> : 'Update Stock'}
          </button>
        </div>
      </form>

      <ProductSelectionModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        products={products}
        onProductSelect={handleProductSelect}
      />
    </div>
  );
};