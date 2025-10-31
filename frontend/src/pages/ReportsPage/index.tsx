import { useState, type FC, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Loader } from "lucide-react";
import { api } from "../../services/api";
import type { Invoice, Product } from "../../types";

interface ReportItem {
  productId: string;
  name: string;
  sku: string;
  quantitySold: number;
  unitPrice: number;
  totalSales: number;
  remainingStock: number;
}

const getISODateString = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export const ReportsPage: FC = () => {
  const [startDate, setStartDate] = useState(getISODateString(new Date()));
  const [endDate, setEndDate] = useState(getISODateString(new Date()));
  const [reportData, setReportData] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReportGenerated, setIsReportGenerated] = useState(false);

  const handleGenerateReport = useCallback(async () => {
    if (!startDate || !endDate) {
      toast.error('Please select both a start and end date.');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      toast.error('Start date cannot be after end date.');
      return;
    }

    setIsLoading(true);
    setReportData([]);

    try {
      // Fetch both invoices and products in parallel
      const [invoicesRes, productsRes] = await Promise.all([
        api.get<Invoice[]>('/invoices'),
        api.get<Product[]>('/products')
      ]);

      const invoices = invoicesRes.data;
      const products = productsRes.data;

      // Create a map for quick product lookups
      const productMap = new Map(products.map(p => [p._id, p]));

      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Set to start of the day
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Set to end of the day

      const filteredInvoices = invoices.filter(invoice => {
        const invoiceDate = new Date(invoice.createdAt);
        return invoiceDate >= start && invoiceDate <= end;
      });

      if (filteredInvoices.length === 0) {
        toast.error('No sales data found for the selected date range.');
        setIsLoading(false);
        return;
      }

      const salesByProduct = new Map<string, ReportItem>();

      for (const invoice of filteredInvoices) {
        for (const item of invoice.items) {
          const product = productMap.get(item.productId);
          if (product) {
            const itemTotal = item.price * item.quantity;

            if (salesByProduct.has(product._id)) {
              const existingEntry = salesByProduct.get(product._id)!;
              existingEntry.quantitySold += item.quantity;
              existingEntry.totalSales += itemTotal;
            } else {
              salesByProduct.set(product._id, {
                productId: product._id,
                name: product.name,
                sku: product.sku || 'N/A',
                quantitySold: item.quantity,
                unitPrice: item.price,
                totalSales: itemTotal,
                remainingStock: product.stockQuantity,
              });
            }
          }
        }
      }

      setReportData(Array.from(salesByProduct.values()));

    } catch (err) {
      console.error('Failed to generate report', err);
      toast.error('Failed to generate report. Please try again.');
    } finally {
      setIsLoading(false);
      setIsReportGenerated(true);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    handleGenerateReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on initial mount

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value);
    setIsReportGenerated(false);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value);
    setIsReportGenerated(false);
  };

  const handlePrint = () => {
  const printContents = document.querySelector(".report-container")?.outerHTML;
  if (!printContents) return;

  const printWindow = globalThis.open("", "", "width=1400,height=700");
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Sales Report</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @page { margin: 1rem; } /* removes default browser margins */
          body { margin: 1rem; font-family: sans-serif; }
          table { width: 100%; border-collapse: collapse; }
        </style>
      </head>
      <body>
        ${printContents}
      </body>
    </html>
  `);

  printWindow.document.close();
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }, 500);
};


  const isGenerateButtonDisabled = isLoading || isReportGenerated;

  return (
    <div className="p-8 reports-page-container">
      <div className="print-hide">
        <h1 className="text-4xl font-bold text-gray-800 mb-6">Sales Report</h1>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg mb-6 flex items-end justify-between gap-4 print-hide">
        <div className="flex items-end gap-4">
        <div>
          <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input type="date" id="start-date" value={startDate} onChange={handleStartDateChange} max={endDate} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input type="date" id="end-date" value={endDate} onChange={handleEndDateChange} min={startDate} className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        </div>
        <div className="flex items-end gap-4">
          <button onClick={handleGenerateReport} disabled={isGenerateButtonDisabled} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? 'Generating...' : 'Generate Report'}
          </button>
          <button onClick={handlePrint} disabled={reportData.length === 0 || isLoading} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
            Print
          </button>
        </div>
      </div>

      {isLoading ? <div className="flex justify-center p-8"><Loader className="w-10 h-10 animate-spin text-blue-600" /></div> : reportData.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg overflow-x-auto report-container">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Product Name</th>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3 text-right">Remaining Stock</th>
                <th className="px-6 py-3 text-right">Unit Price</th>
                <th className="px-6 py-3 text-right">Total Sales</th>
                <th className="px-6 py-3 text-right">Quantity Sold</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map((item) => (
                <tr key={item.productId} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                  <td className="px-6 py-4 font-semibold">{item.sku}</td>
                  <td className="px-6 py-4 text-right font-semibold">{item.remainingStock}</td>
                  <td className="px-6 py-4 text-right font-semibold">&#8377;{item.unitPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right font-semibold">&#8377;{item.totalSales.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right font-semibold">{item.quantitySold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

