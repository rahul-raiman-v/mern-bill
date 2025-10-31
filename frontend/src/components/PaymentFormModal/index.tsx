/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, type FC, type FormEvent, useEffect } from "react";
import toast from "react-hot-toast";
import type { Invoice } from "../../types";
import { api } from "../../services/api";
import { Modal } from "../modal";

interface PaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  invoice: Invoice | null;
}

export const PaymentFormModal: FC<PaymentFormModalProps> = ({ isOpen, onClose, onSave, invoice }) => {
  const [amount, setAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const amountDue = invoice ? invoice.grandTotal - invoice.paidAmount : 0;

  useEffect(() => {
    if (invoice) {
      // Default the payment amount to the remaining balance
      setAmount(Number(amountDue.toFixed(2)));
    }
  }, [invoice, amountDue]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!invoice || amount <= 0 || amount > amountDue) {
      toast.error(`Payment must be between ₹0.01 and ₹${amountDue.toFixed(2)}.`);
      return;
    }

    setIsLoading(true);

    try {
      await api.post(`/invoices/${invoice._id}/payment`, { amount });
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record payment.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!invoice) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Record Payment for #${invoice.invoiceNumber}`}>
      <form onSubmit={handleSubmit}>
        <div className="mb-4 text-center">
            <p className="text-lg text-gray-600">Amount Due:</p>
            <p className="text-3xl font-bold text-red-600">&#8377;{amountDue.toFixed(2)}</p>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="payment-amount">Payment Amount</label>
          <input 
            type="number" 
            id="payment-amount" 
            value={amount} 
            onChange={(e) => setAmount(Number(e.target.value))} 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
            step="0.01" min="0.01" max={amountDue.toFixed(2)} required 
          />
        </div>
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 mr-3">Cancel</button>
          <button type="submit" className="py-2 px-4 bg-green-500 hover:bg-green-600 rounded-md text-white font-semibold shadow-md transition-transform hover:scale-105" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};