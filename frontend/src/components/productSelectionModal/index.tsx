import { useState, type FC } from "react";
import { Modal } from "../modal";
import type { Product } from "../../types";

interface ProductSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onProductSelect: (product: Product) => void;
}

export const ProductSelectionModal: FC<ProductSelectionModalProps> = ({ isOpen, onClose, products, onProductSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  console.log('Filtered products in ProductSelectionModal:', filteredProducts);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Products">
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search products by name..."
          className="w-full p-2 text-gray-800 bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="max-h-[50vh] overflow-y-auto p-2">
        <div className="grid grid-cols-4 max-sm:grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredProducts.map((product) => (
            <button
              key={product._id}
              onClick={() => onProductSelect(product)}
              className="border border-gray-200 rounded-lg p-3 text-center cursor-pointer hover:shadow-lg hover:border-blue-500 transition-all flex flex-col justify-between"
            >
              <img
                src={product.imageUrl || 'https://placehold.co/100x100/e2e8f0/334155?text=Item'}
                alt={product.name}
                className="w-full h-24 object-cover rounded-md mb-2"
                onError={(e) => (e.currentTarget.src = 'https://placehold.co/100x100/e2e8f0/334155?text=Error')}
              />
              <p className="text-sm font-medium text-gray-700 truncate" title={product.name}>{product.name}</p>
              <p className="text-xs text-gray-500">&#8377;{product.price.toFixed(2)}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end mt-4 pt-4 border-t border-gray-200">
        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800">Done</button>
      </div>
    </Modal>
  );
};