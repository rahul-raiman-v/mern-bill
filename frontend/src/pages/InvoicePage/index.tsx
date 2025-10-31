import React from "react";
import type { Invoice } from "../../types";
import { api } from "../../services/api";
import { Spinner } from "../../components";

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [deletingInvoiceId, setDeletingInvoiceId] = React.useState<string | null>(null);

  const fetchInvoices = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get<Invoice[]>('/invoices');
      setInvoices(data);
    } catch (err) {
      console.error("Failed to fetch invoices", err);
      setError("Connection failed. Please make sure the backend server is running and accessible.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);
  
  React.useEffect(() => {
    if (actionError) {
      const timer = setTimeout(() => setActionError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [actionError]);

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await api.delete(`/invoices/${id}`);
      fetchInvoices(); // Refresh the list
    } catch (err) {
      console.error("Failed to delete invoice", err);
      setActionError('Failed to delete the invoice. Could not connect to the server.');
    } finally {
      setDeletingInvoiceId(null);
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    setActionError(null);
    try {
      await api.put(`/invoices/${id}`, { status });
      fetchInvoices();
    } catch (err) {
      console.error("Failed to update status", err);
      setActionError('Failed to update status. Could not connect to the server.');
    }
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-gray-800">Invoices</h1>
        <a href="#/invoices/new" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105">New Invoice</a>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Invoice #</th><th className="px-6 py-3">Customer</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Total</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4">{inv.customerName}</td>
                  <td className="px-6 py-4">{new Date(inv.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">${inv.grandTotal.toFixed(2)}</td>
                  <td className="px-6 py-4"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{inv.status}</span></td>
                  <td className="px-6 py-4">
                    {inv.status !== 'Paid' && <button onClick={() => handleStatusChange(inv._id, 'Paid')} className="font-medium text-green-600 hover:underline mr-4">Mark Paid</button>}
                    <button onClick={() => handleDelete(inv._id)} className="font-medium text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

