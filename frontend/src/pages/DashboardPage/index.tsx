import { useState, useEffect, type FC } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Loader } from 'lucide-react';
import { Bar, Pie } from 'react-chartjs-2';
import { api } from "../../services/api";
import type { Customer, Invoice, Product } from "../../types";
import { Spinner } from "../../components";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement
);

export const Dashboard: FC = () => {
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [invoiceCount, setInvoiceCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [pendingInvoicesCount, setPendingInvoicesCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [totalOutstanding, setTotalOutstanding] = useState(0);
  const [salesLast7Days, setSalesLast7Days] = useState<{ date: string, sales: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; quantity: number }[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [invoicesRes, productsRes, customersRes] = await Promise.all([
          api.get<Invoice[]>('/invoices'),
          api.get<Product[]>('/products'),
          api.get<Customer[]>('/customers')
        ]);

        const invoices = invoicesRes.data;
        const products = productsRes.data;
        const customers = customersRes.data;

        // Calculate metrics from invoices
        const revenue = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
        const pendingCount = invoices.filter(inv => inv.status === 'Unpaid' || inv.status === 'Partially Paid').length;
        setTotalRevenue(revenue);
        setInvoiceCount(invoices.length);
        setPendingInvoicesCount(pendingCount);

        // Get last 10 transactions
        setRecentTransactions(invoices.slice(0, 10));

        // --- Chart Data Calculations ---

        // 1. Sales for the last 7 days
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - i);
          return d;
        }).reverse();

        const dailySales = last7Days.map(day => {
          const dayString = day.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
          const salesForDay = invoices
            .filter(inv => new Date(inv.createdAt).toDateString() === day.toDateString())
            .reduce((sum, inv) => sum + inv.grandTotal, 0);
          return { date: dayString, sales: salesForDay };
        });
        console.log("Daily Sales Data:", dailySales);
        setSalesLast7Days(dailySales);

        // 2. Top selling products
        const productSales = new Map<string, number>();
        invoices.forEach(inv => {
          inv.items.forEach(item => {
            const currentQty = productSales.get(item.productName) || 0;
            productSales.set(item.productName, currentQty + item.quantity);
          });
        });

        const sortedTopProducts = Array.from(productSales.entries())
          .sort(([, qtyA], [, qtyB]) => qtyB - qtyA)
          .slice(0, 5)
          .map(([name, quantity]) => ({ name, quantity }));
        setTopProducts(sortedTopProducts);

        // Calculate metrics from products
        const lowStock = products.filter(p => p.stockQuantity <= (p.lowStockThreshold || 5)).length;
        setLowStockCount(lowStock);

        // Calculate metrics from customers
        const outstanding = customers.reduce((sum, cust) => sum + (cust.balance || 0), 0);
        setCustomerCount(customers.length);
        setProductCount(products.length);
        setTotalOutstanding(outstanding);

      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const barChartData = {
    labels: salesLast7Days.map(d => d.date),
    datasets: [
      {
        label: 'Sales',
        data: salesLast7Days.map(d => d.sales),
        backgroundColor: '#413bbb',
        borderColor: 'rgba(136, 132, 216, 1)',
        borderWidth: 1,
      },
    ],
  };

  const pieChartData = {
    labels: topProducts.map(p => p.name),
    datasets: [
      {
        label: 'Units Sold',
        data: topProducts.map(p => p.quantity),
        backgroundColor: [
          'rgba(0, 136, 254, 0.6)',
          'rgba(0, 196, 159, 0.6)',
          'rgba(255, 187, 40, 0.6)',
          'rgba(255, 128, 66, 0.6)',
          'rgba(175, 25, 255, 0.6)',
        ],
        borderColor: [
          'rgba(0, 136, 254, 1)',
          'rgba(0, 196, 159, 1)',
          'rgba(255, 187, 40, 1)',
          'rgba(255, 128, 66, 1)',
          'rgba(175, 25, 255, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  const barChartOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        grid: {
          display: false,
        },
      },
    },
  };
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-gray-800">Dashboard</h1>
      <p className="mt-4 text-lg text-gray-600">Welcome to your Retail Management Dashboard. Here you can get a quick overview of your sales, inventory, and pending invoices.</p>
      <div className="mt-8">
        {isLoading ? <div className="flex justify-center p-8"><Loader className="w-10 h-10 animate-spin text-blue-600" /></div> : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Revenue Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Total Revenue</h3>
              <p className="text-3xl font-bold text-green-500 mt-2">&#8377;{totalRevenue.toFixed(2)}</p>
              <p className="text-gray-500 text-sm">from {invoiceCount} invoices</p>
            </div>
            {/* Outstanding Balance Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Outstanding Balance</h3>
              <p className="text-3xl font-bold text-orange-500 mt-2">&#8377;{totalOutstanding.toFixed(2)}</p>
              <p className="text-gray-500 text-sm">across all customers</p>
            </div>
            {/* Pending Invoices Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Pending Invoices</h3>
              <p className="text-3xl font-bold text-red-500 mt-2">{pendingInvoicesCount}</p>
              <p className="text-gray-500 text-sm">awaiting payment</p>
            </div>
            {/* Low Stock Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Low Stock Items</h3>
              <p className="text-3xl font-bold text-yellow-500 mt-2">{lowStockCount}</p>
              <p className="text-gray-500 text-sm">items are running low</p>
            </div>
            {/* Total Customers Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Total Customers</h3>
              <p className="text-3xl font-bold text-blue-500 mt-2">{customerCount}</p>
              <p className="text-gray-500 text-sm">customers managed</p>
            </div>
            {/* Total Products Card */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-700">Total Products</h3>
              <p className="text-3xl font-bold text-purple-500 mt-2">{productCount}</p>
              <p className="text-gray-500 text-sm">items in inventory</p>
            </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
              <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">Last 7 Days Sales</h3>
                <div style={{ height: '300px' }}>
                  <Bar options={barChartOptions} data={barChartData} />
                </div>
              </div>
              <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">Top Selling Products</h3>
                <div style={{ height: '300px' }}>
                  <Pie options={chartOptions} data={pieChartData} />
                </div>
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">Recent Transactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                    <tr>
                      <th className="px-6 py-3">Invoice #</th>
                      <th className="px-6 py-3">Customer</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3 text-right">Amount</th>
                      <th className="px-6 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((inv) => (
                      <tr key={inv._id} className="border-b border-gray-200">
                        <td className="px-6 py-4 font-medium text-gray-900">{inv.invoiceNumber}</td>
                        <td className="px-6 py-4">{inv.customerName}</td>
                        <td className="px-6 py-4">{new Date(inv.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right">&#8377;{inv.grandTotal.toFixed(2)}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : inv.status === 'Partially Paid' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>{inv.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
     