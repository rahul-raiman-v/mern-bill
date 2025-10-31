import React from "react";
import { api } from "../../services/api";
import { Modal } from "../modal";
import type { Product, ProductFormModalProps } from "../../types";

export const ProductFormModal: React.FC<ProductFormModalProps> = ({ isOpen, onClose, product, onSave }) => {
  const [formData, setFormData] = React.useState<Partial<Product>>({});
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({ name: '', sku: '', price: 0, stockQuantity: 0, lowStockThreshold: 5 });
    }
  }, [product, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (product?._id) {
        await api.put(`/products/${product._id}`, formData);
      } else {
        await api.post('/products', formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save product');
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product ? 'Edit Product' : 'Add Product'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" placeholder="Product Name" value={formData.name || ''} onChange={handleChange} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" required />
        <input type="text" name="sku" placeholder="SKU (optional)" value={formData.sku || ''} onChange={handleChange} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" />
        <input type="number" step="0.01" name="price" placeholder="Price" value={formData.price || ''} onChange={handleChange} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" required />
        <input type="number" name="stockQuantity" placeholder="Stock Quantity" value={formData.stockQuantity || ''} onChange={handleChange} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" required />
        <input type="number" name="lowStockThreshold" placeholder="Low Stock Alert At" value={formData.lowStockThreshold || ''} onChange={handleChange} className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md" />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end space-x-3 pt-2">
          <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800">Cancel</button>
          <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-md text-white">Save</button>
        </div>
      </form>
    </Modal>
  );
};
