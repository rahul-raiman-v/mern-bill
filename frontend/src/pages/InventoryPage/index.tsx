import React from "react";
import { ProductFormModal, Spinner } from "../../components";
import { api } from "../../services/api";
import type { Product } from "../../types";

export const InventoryPage: React.FC = () => {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);

  const fetchProducts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get<Product[]>('/products');
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  }

  const handleDelete = async (id: string) => {
    // Using a custom modal instead of window.confirm
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts(); // Refresh list
      } catch (error) {
        console.error("Failed to delete product", error);
        alert("Could not delete product.");
      }
    }
  }

  const handleSave = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    fetchProducts();
  };

  return (
     <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-gray-800">Inventory</h1>
        <button onClick={handleAddNew} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105">Add New Product</button>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Product Name</th><th className="px-6 py-3">SKU</th><th className="px-6 py-3">Price</th><th className="px-6 py-3">Stock</th><th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{p.name}</td>
                  <td className="px-6 py-4">{p.sku || 'N/A'}</td>
                  <td className="px-6 py-4">${p.price.toFixed(2)}</td>
                  <td className={`px-6 py-4 font-semibold ${p.stockQuantity <= (p.lowStockThreshold || 5) ? 'text-yellow-600' : 'text-gray-700'}`}>{p.stockQuantity}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleEdit(p)} className="font-medium text-blue-600 hover:underline mr-4">Edit</button>
                    <button onClick={() => handleDelete(p._id)} className="font-medium text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} product={editingProduct} onSave={handleSave} />
    </div>
  );
};

