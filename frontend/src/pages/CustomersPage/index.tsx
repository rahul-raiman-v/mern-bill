import { useEffect, useState, type FC } from "react";
import toast from "react-hot-toast";
import { Loader } from "lucide-react";
import { ConfirmationModal, CustomerFormModal } from "../../components";
import { api } from "../../services/api";
import type { Customer } from "../../types";

export const CustomersPage: FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get<Customer[]>('/customers');
      setCustomers(data);
    } catch (error) {
      console.error('Failed to fetch customers', error);
      toast.error('Failed to fetch customers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openNewCustomerModal = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const openEditCustomerModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (customer: Customer) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!customerToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/customers/${customerToDelete._id}`);
      fetchCustomers();
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Failed to delete customer', error);
      toast.error('Failed to delete customer');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-gray-800">Customers</h1>
        <button onClick={openNewCustomerModal} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105">Add New Customer</button>
      </div>
      {isLoading ? <div className="flex justify-center p-8"><Loader className="w-10 h-10 animate-spin text-blue-600" /></div> : (
        <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3 text-right">Balance</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer: Customer) => (
                <tr key={customer._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{customer.name}</td>
                  <td className="px-6 py-4">{customer.email || 'N/A'}</td>
                  <td className="px-6 py-4">{customer.phone || 'N/A'}</td>
                  <td className={`px-6 py-4 text-right font-semibold ${(customer.balance || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    &#8377;{(customer.balance || 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => openEditCustomerModal(customer)} className="font-medium text-blue-600 hover:underline mr-4">Edit</button>
                    <button onClick={() => handleDeleteClick(customer)} className="font-medium text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CustomerFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={fetchCustomers}
        customer={selectedCustomer}
      />
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${customerToDelete?.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
};