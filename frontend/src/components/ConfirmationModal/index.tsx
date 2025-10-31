import type { FC } from "react";
import { Modal } from "../modal";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  isLoading?: boolean;
}

export const ConfirmationModal: FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmButtonText = "Delete",
  cancelButtonText = "Cancel",
  isLoading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="py-4">
        <p className="text-gray-600">{message}</p>
      </div>
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-800 mr-3" disabled={isLoading}>
          {cancelButtonText}
        </button>
        <button type="button" onClick={onConfirm} className="py-2 px-4 bg-red-600 hover:bg-red-700 rounded-md text-white font-semibold shadow-md transition-transform hover:scale-105 disabled:opacity-50" disabled={isLoading}>
          {isLoading ? 'Deleting...' : confirmButtonText}
        </button>
      </div>
    </Modal>
  );
};