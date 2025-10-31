import { useRef, type FC } from "react";
import type { Invoice } from "../../types";
import { Modal } from "../modal";
import { InvoiceTemplate } from "../invoiceTemplate";

interface InvoicePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

export const InvoicePreviewModal: FC<InvoicePreviewModalProps> = ({ isOpen, onClose, invoice }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
  const printContent = printRef.current?.innerHTML;
  if (!printContent) return;

  const printWindow = window.open("", "", "height=600,width=800");
  if (!printWindow) return;

  const htmlContent = `
    <html>
      <head>
        <title>Print Invoice</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body>
        ${printContent}
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 500);
};

  if (!invoice) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invoice Preview: ${invoice.invoiceNumber}`}>
      <div className="max-h-[70vh] overflow-y-auto" ref={printRef}>
        <InvoiceTemplate invoice={invoice} />
      </div>
      <div className="flex justify-end pt-4 mt-4 border-t border-gray-200">
        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 mr-3">
          Close
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-md text-white font-semibold shadow-md transition-transform hover:scale-105"
        >
          Print Invoice
        </button>
      </div>
    </Modal>
  );
};
