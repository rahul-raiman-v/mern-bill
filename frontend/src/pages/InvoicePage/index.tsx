/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, type FC } from "react";
import toast from "react-hot-toast";
import { api } from "../../services/api";
import type { Invoice } from "../../types";
import { getISODate } from "../../helpers";
import { Loader } from "lucide-react";
import { useRouter } from "../../context";
import { ConfirmationModal, PaymentFormModal } from "../../components";

export const InvoicesPage: FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { navigate } = useRouter()!;
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // State for filters
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState(getISODate(new Date()));
  const [endDate, setEndDate] = useState(getISODate(new Date()));

  const fetchInvoices = async (search: string, start: string, end: string) => {
    setIsLoading(true);
    
    // Build query parameters
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (start) params.append('startDate', start);
    if (end) params.append('endDate', end);

    try {
      const { data } = await api.get<Invoice[]>('/invoices', { params });
      setInvoices(data);
    } catch (error: any) {
      console.error('Failed to fetch invoices', error);
      const errorMsg = error.response ? JSON.stringify(error.response.data) : error.message;
      if (error.isAxiosError && !error.response) {
        toast.error("Network Error: Could not connect to the server.");
      } else {
        toast.error(`Failed to fetch invoices: ${errorMsg}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch invoices when filters change
  useEffect(() => {
    // Use a timeout to debounce search input
    const timer = setTimeout(() => {
      fetchInvoices(searchTerm, startDate, endDate);
    }, 1000); // 1000ms delay

    return () => clearTimeout(timer);
  }, [searchTerm, startDate, endDate]);

  const handleDeleteClick = (invoice: Invoice) => {
    setInvoiceToDelete(invoice);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!invoiceToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/invoices/${invoiceToDelete._id}`);
      fetchInvoices(searchTerm, startDate, endDate); // Refetch with current filters
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Failed to delete invoice', error);
      toast.error('Failed to delete invoice');
    } finally {
      setIsDeleting(false);
    }
  };

  const openPaymentModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsPaymentModalOpen(true);
  };
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-gray-800">Invoices</h1>
        <a 
          href="#/invoices/new" 
          onClick={(e) => { e.preventDefault(); navigate('/invoices/new'); }}
          className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105"
        >
          New Invoice
        </a>
      </div>

      {/* Filter Section */}
      <div className="mb-6 p-4 bg-white rounded-xl shadow-lg flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-grow w-full md:w-auto">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search Customer</label>
          <input
            type="text"
            id="search"
            placeholder="Search by customer name..."
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex-shrink-0">
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input
            type="date"
            id="startDate"
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="flex-shrink-0">
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input
            type="date"
            id="endDate"
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? <div className="flex justify-center p-8"><Loader className="w-10 h-10 animate-spin text-blue-600" /></div> : (
        <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Invoice #</th><th className="px-6 py-3">Customer</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Total</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length > 0 ? invoices.map((inv) => (
                <tr key={inv._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{inv.invoiceNumber}</td>
                  <td className="px-6 py-4">{inv.customerName}</td>
                  <td className="px-6 py-4">{new Date(inv.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">&#8377;{inv.grandTotal.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                        inv.status === 'Partially Paid' ? 'bg-blue-100 text-blue-800' : 
                        'bg-yellow-100 text-yellow-800'}`
                    }>{inv.status}</span>
                  </td>
                  <td className="px-6 py-4">
                    {inv.status !== 'Paid' && <button onClick={() => openPaymentModal(inv)} className="font-medium text-green-600 hover:underline mr-4">Record Payment</button>}
                    <button onClick={() => handleDeleteClick(inv)} className="font-medium text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center p-6 text-gray-500">
                    No invoices found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <PaymentFormModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSave={() => fetchInvoices(searchTerm, startDate, endDate)}
        invoice={selectedInvoice}
      />
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice #${invoiceToDelete?.invoiceNumber}? This will also restore the stock for all items in this invoice.`}
        isLoading={isDeleting}
      />
    </div>
  );
};
