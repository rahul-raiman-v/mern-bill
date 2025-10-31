/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, type FC, type FormEvent, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import type { Product } from "../../types";
import { api } from "../../services/api";
import { Modal } from "../modal";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  product: Product | null;
}
export const ProductFormModal: FC<ProductFormModalProps> = ({ isOpen, onClose, onSave, product }) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState(0);
  const [stockQuantity, setStockQuantity] = useState(0);
  const [imageUrl, setImageUrl] = useState('');
  console.log('ProductFormModal imageUrl state:', imageUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setSku(product.sku || '');
      setPrice(product.price);
      setStockQuantity(product.stockQuantity);
      setImageUrl(product.imageUrl || '');
    } else {
      setName('');
      setSku('');
      setPrice(0);
      setStockQuantity(0);
      setImageUrl('');
    }
  }, [product, isOpen]);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);

    const formData = new FormData();
    formData.append('file', file);
    // IMPORTANT: Replace 'your_upload_preset' with your actual Cloudinary upload preset.
    // You can create one in your Cloudinary dashboard under Settings > Upload.
    formData.append('upload_preset', 'mern-billing');

    try {
      // IMPORTANT: Replace 'your_cloud_name' with your Cloudinary cloud name.
      const response = await fetch('https://api.cloudinary.com/v1_1/dyqjzi2mr/image/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      console.log('Cloudinary upload response data:', data);
      setImageUrl(data.secure_url);
    } catch (uploadError) {
      console.error("Image upload error: ",uploadError);
      toast.error('Image upload failed. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);    
    const productData = { name, sku, price, stockQuantity, imageUrl };
    try {
      if (product) {
        await api.put(`/products/${product._id}`, productData);
      } else {
        await api.post('/products', productData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setIsLoading(false);
    }
  };

  console.log('Rendering ProductFormModal with product:', product);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product ? 'Edit Product' : 'Add New Product'}>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product-name">Product Name</label>
          <input type="text" id="product-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product-price">Price</label>
            <input type="number" step="0.01" id="product-price" value={price} onChange={(e) => setPrice(Number.parseFloat(e.target.value))} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product-stock">Stock</label>
            <input type="number" id="product-stock" value={stockQuantity} onChange={(e) => setStockQuantity(Number.parseInt(e.target.value))} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product-sku">SKU (Optional)</label>
          <input type="text" id="product-sku" value={sku} onChange={(e) => setSku(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product-image">Product Image</label>
          <input type="file" id="product-image" onChange={handleImageUpload} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          {isUploadingImage && <p className="text-sm text-gray-500 mt-2">Uploading image...</p>}
          {imageUrl && !isUploadingImage && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-600 mb-2">Image Preview:</p>
              <img src={imageUrl} alt="Product Preview" className="w-24 h-24 rounded-lg object-cover shadow-md" />
            </div>
          )}
        </div>
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 mr-3">Cancel</button>
          <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-md text-white font-semibold shadow-md transition-transform hover:scale-105" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
