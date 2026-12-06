// pages/Products/DeleteProductModal.tsx
import { useState } from "react";
import {
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

interface DeleteProductModalProps {
  isOpen: boolean;
  productName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteProductModal({
  isOpen,
  productName,
  onClose,
  onConfirm,
}: DeleteProductModalProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-admin-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-admin-white dark:bg-admin-gray-800 shadow-2xl">
        <div className="relative p-6">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 text-admin-gray-400 hover:text-admin-gray-600 dark:text-admin-gray-500 dark:hover:text-admin-gray-300 rounded-full hover:bg-admin-gray-100 dark:hover:bg-admin-gray-700 transition"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>

          {/* Content */}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <ExclamationTriangleIcon className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
              Delete Product
            </h3>
          </div>

          <p className="text-sm text-admin-gray-500 dark:text-admin-gray-400 mb-6">
            Are you sure you want to delete{" "}
            <span className="font-medium text-admin-gray-900 dark:text-admin-white">
              "{productName}"
            </span>
            ? This action cannot be undone.
          </p>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="px-4 py-2 text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 bg-admin-white dark:bg-admin-gray-800 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg hover:bg-admin-gray-50 dark:hover:bg-admin-gray-700 disabled:opacity-50 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={deleting}
              className="px-4 py-2 text-sm font-medium text-admin-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition flex items-center gap-2 min-w-[120px] justify-center"
            >
              {deleting ? (
                <>
                  <div className="w-4 h-4 border-2 border-admin-white border-t-transparent rounded-full animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Delete</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
