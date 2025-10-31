import type { FC } from "react";
import type { Invoice } from "../../types";

interface InvoiceTemplateProps {
  invoice: Invoice;
}
export const InvoiceTemplate: FC<InvoiceTemplateProps> = ({ invoice }) => {
  return (
    <div className="p-8 bg-white text-gray-800">
      <div className="flex justify-between items-center border-b pb-4">
        <h1 className="text-3xl font-bold text-blue-600">INVOICE</h1>
        <div className="text-right">
          <p className="font-bold text-lg">RetailApp Inc.</p>
          <p className="text-sm">123 Business Rd, Suite 456</p>
          <p className="text-sm">Commerce City, ST 12345</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div>
          <p className="text-gray-500 font-semibold">BILLED TO:</p>
          <p className="font-bold text-lg">{invoice.customerDetails?.name}</p>
        </div>
        <div className="text-right">
          <p><span className="font-semibold">Invoice #:</span> {invoice.invoiceNumber}</p>
          <p><span className="font-semibold">Date:</span> {new Date(invoice.createdAt).toLocaleDateString()}</p>
          <p><span className="font-semibold">Status:</span> 
            <span className={`ml-2 px-2 py-0.5 rounded-full text-sm ${invoice.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
              {invoice.status}
            </span>
          </p>
        </div>
      </div>

      <table className="w-full text-left mt-8">
        <thead className="bg-gray-50 uppercase text-xs text-gray-500">
          <tr>
            <th className="p-3">Item</th>
            <th className="p-3 text-right">Qty</th>
            <th className="p-3 text-right">Price</th>
            <th className="p-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => {
            // Use the populated productDetails from the invoice object
            const product = item.productDetails;
            return (
              <tr key={index} className="border-b">
                <td className="p-3 font-medium">{product?.name || 'Item not found'}</td>
                <td className="p-3 text-right">{item.quantity}</td>
                <td className="p-3 text-right">&#8377;{item.price.toFixed(2)}</td>
                <td className="p-3 text-right">&#8377;{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="flex justify-end mt-6">
        <div className="w-full max-w-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">&#8377;{invoice.subTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Tax ({invoice.taxRate}%):</span>
            <span className="font-medium">&#8377;{invoice.totalTax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold pt-2 border-t mt-2">
            <span>Total:</span>
            <span className="text-blue-600">&#8377;{invoice.grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
