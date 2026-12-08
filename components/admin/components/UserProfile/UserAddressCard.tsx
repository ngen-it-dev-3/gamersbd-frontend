import { useState } from "react";
import { useModal } from "@/hooks/admin/useModal";
import { Modal } from "../ui/modal";
import { UserProfile } from "@/services/admin/user";
import {
  Pencil,
  X,
  Loader2,
  MapPin,
  Globe,
  Building,
  Hash,
  AlertCircle,
} from "lucide-react";

interface UserAddressCardProps {
  profile: UserProfile;
  onUpdate: (data: Partial<UserProfile>) => Promise<UserProfile>;
}

export default function UserAddressCard({
  profile,
  onUpdate,
}: UserAddressCardProps) {
  const { isOpen, openModal, closeModal } = useModal();
  const [formData, setFormData] = useState({
    country: profile.address?.country || "",
    city: profile.address?.city || "",
    state: profile.address?.state || "",
    postalCode: profile.address?.postalCode || "",
    taxId: profile.address?.taxId || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await onUpdate({
        address: {
          country: formData.country,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          taxId: formData.taxId,
        },
      });
      closeModal();
    } catch (err) {
      console.error("Failed to update address:", err);
      setError("Failed to save address. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCloseModal = () => {
    setError(null);
    closeModal();
  };

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              Address
            </h4>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Your location and postal details.
            </p>
          </div>
          <button
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Country
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              <Globe className="h-4 w-4 text-slate-400" />
              {profile.address?.country || "—"}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              City / State
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              <Building className="h-4 w-4 text-slate-400" />
              {profile.address?.city || profile.address?.state ? (
                <>
                  {profile.address?.city}
                  {profile.address?.city && profile.address?.state ? ", " : ""}
                  {profile.address?.state}
                </>
              ) : (
                "—"
              )}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Postal Code
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-slate-400" />
              {profile.address?.postalCode || "—"}
            </p>
          </div>

          {/* Tax ID is optional, only show if exists */}
          {profile.address?.taxId && (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tax ID
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
                <Hash className="h-4 w-4 text-slate-400" />
                {profile.address.taxId}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ------------------ Modal ------------------ */}
      <Modal isOpen={isOpen} onClose={handleCloseModal} className="max-w-[600px] m-4">
        <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col w-full max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">

          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
            <div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white">Edit Address</h4>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Update your location details.</p>
            </div>
            <button onClick={handleCloseModal} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Body */}
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">

              {error && (
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 flex-none" /> {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Postal Code</label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">TAX ID (Optional)</label>
                  <input
                    type="text"
                    value={formData.taxId}
                    onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
              >
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
}