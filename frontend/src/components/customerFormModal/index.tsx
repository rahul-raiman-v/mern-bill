/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, type FC, type FormEvent } from "react";
import toast from "react-hot-toast";
import type { Customer } from "../../types";
import { api } from "../../services/api";
import { Modal } from "../modal";

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  customer: Customer | null;
}

export const CustomerFormModal: FC<CustomerFormModalProps> = ({ isOpen, onClose, onSave, customer }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setEmail(customer.email || '');
      setPhone(customer.phone || '');
    } else {
      setName('');
      setEmail('');
      setPhone('');
    }
  }, [customer, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const customerData = { name, email, phone };

    try {
      if (customer) {
        await api.put(`/customers/${customer._id}`, customerData);
      } else {
        await api.post('/customers', customerData);
      }
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save customer');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={customer ? 'Edit Customer' : 'Add New Customer'}>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="customer-name">Customer Name</label>
          <input type="text" id="customer-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="customer-email">Email (Optional)</label>
          <input type="email" id="customer-email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="customer-phone">Phone (Optional)</label>
          <input type="tel" id="customer-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 mr-3">Cancel</button>
          <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-md text-white font-semibold shadow-md transition-transform hover:scale-105" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Customer'}
          </button>
        </div>
      </form>
    </Modal>
  );
};