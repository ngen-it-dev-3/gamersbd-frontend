import { useEffect, useState } from "react";
import { KeyIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { User } from "@/services/admin/user.service";

interface ChangeUserPasswordModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSave: (newPassword: string) => Promise<void>;
}

export default function ChangeUserPasswordModal({
  isOpen,
  user,
  onClose,
  onSave,
}: ChangeUserPasswordModalProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNewPassword("");
      setConfirmPassword("");
      setError(null);
    }
  }, [isOpen, user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(newPassword);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Failed to update password.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <button
        type="button"
        aria-label="Close password dialog"
        className="fixed inset-0 bg-admin-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-user-password-title"
        className="relative w-full max-w-md rounded-xl bg-admin-white p-6 shadow-xl dark:bg-admin-gray-800"
      >
        <div className="mb-5 flex items-start justify-between border-b border-admin-gray-200 pb-4 dark:border-admin-gray-700">
          <div>
            <h2
              id="change-user-password-title"
              className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white"
            >
              Change User Password
            </h2>
            <p className="mt-1 text-sm text-admin-gray-500 dark:text-admin-gray-400">
              Set a new password for {user.name || user.email}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-admin-gray-400 hover:bg-admin-gray-100 dark:hover:bg-admin-gray-700"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
            />
          </label>
          <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
            />
          </label>
          <div className="flex justify-end gap-3 border-t border-admin-gray-200 pt-4 dark:border-admin-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-admin-gray-300 px-4 py-2 text-sm font-medium text-admin-gray-700 hover:bg-admin-gray-50 disabled:opacity-60 dark:border-admin-gray-600 dark:text-admin-gray-200 dark:hover:bg-admin-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <KeyIcon className="h-4 w-4" />
              {saving ? "Saving..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
