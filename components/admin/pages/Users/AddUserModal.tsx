import { XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Button from "../../components/ui/button/Button";
import type { CreateUserDto } from "@/services/admin/user.service";
import type { UserRoleOption } from "@/services/admin/role.service";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (userData: CreateUserDto) => Promise<void>;
  roles: UserRoleOption[];
}

export default function AddUserModal({
  isOpen,
  onClose,
  onSave,
  roles,
}: AddUserModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.password.trim()) {
      setError("Password is required");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setError(null);
    setSaving(true);
    
    try {
      // Auto-generate firstName and lastName from name if not provided
      const nameParts = formData.name.split(' ');
      const submitData = {
        ...formData,
        firstName: formData.firstName || nameParts[0] || '',
        lastName: formData.lastName || nameParts.slice(1).join(' ') || '',
      };
      
      console.log("Submitting user data:", submitData); // Debug log
      await onSave(submitData);
      
      // Reset form on success
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "user",
        firstName: "",
        lastName: "",
        phone: "",
      });
      onClose(); // Close modal on success
    } catch (err) {
      console.error("Error creating user:", err);
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-admin-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="relative bg-admin-white dark:bg-admin-gray-800 rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-admin-gray-200 dark:border-admin-gray-700">
              <h3 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
                Add New User
              </h3>
              <button
                onClick={onClose}
                className="p-1 text-admin-gray-400 hover:text-admin-gray-600 rounded-full hover:bg-admin-gray-100 dark:text-admin-gray-500 dark:hover:text-admin-gray-300 dark:hover:bg-admin-gray-700"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <Label>
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      setError(null);
                    }}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>First Name</Label>
                    <Input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      placeholder="First name"
                    />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      placeholder="Last name"
                    />
                  </div>
                </div>

                <div>
                  <Label>
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      setError(null);
                    }}
                    placeholder="Enter email"
                    required
                  />
                </div>

                <div>
                  <Label>
                    Password <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      setError(null);
                    }}
                    placeholder="Enter password (min. 8 characters)"
                    required
                  />
                  <p className="text-xs text-admin-gray-500 mt-1">
                    Minimum 8 characters
                  </p>
                </div>

                <div>
                  <Label>Phone</Label>
                  <Input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <Label>Role</Label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-admin-gray-200 dark:border-admin-gray-700">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose} 
                  className="flex-1"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-admin-white"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}