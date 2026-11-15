import React, { useState, useRef } from "react";
import { X, Shield, Eye, EyeOff, Sparkles, Upload, Camera, Trash2, User } from "lucide-react";
import {
  AdminEntity,
  AdminRole,
  AdminStatus,
  AdminPermissionKey,
  CreateAdminInput,
  UpdateAdminInput,
} from "../types/admin.types";
import { AdminPermissionSelector } from "./AdminPermissionSelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminCreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToEdit?: AdminEntity | null;
  onSubmit: (data: CreateAdminInput | UpdateAdminInput, isEdit: boolean) => void;
}

const AdminFormContent: React.FC<{
  adminToEdit?: AdminEntity | null;
  onClose: () => void;
  onSubmit: (data: CreateAdminInput | UpdateAdminInput, isEdit: boolean) => void;
}> = ({ adminToEdit, onClose, onSubmit }) => {
  const isEdit = Boolean(adminToEdit);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(adminToEdit?.fullName ?? "");
  const [email, setEmail] = useState(adminToEdit?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>(adminToEdit?.role ?? "ADMIN");
  const [status, setStatus] = useState<AdminStatus>(adminToEdit?.status ?? "ACTIVE");
  const [department, setDepartment] = useState(adminToEdit?.department ?? "Operations");
  const [phone, setPhone] = useState(adminToEdit?.phone ?? "");
  const [avatarUrl, setAvatarUrl] = useState(adminToEdit?.avatarUrl ?? "");
  const [permissions, setPermissions] = useState<AdminPermissionKey[]>(
    adminToEdit?.permissions ?? ["user_management", "host_management", "reports_moderation"]
  );

  const [showPassword, setShowPassword] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const generateRandomPassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%";
    let gen = "";
    for (let i = 0; i < 12; i++) {
      gen += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(gen);
    setShowPassword(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError("");

    // Validate type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setAvatarError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }

    // Validate size (max 3MB)
    if (file.size > 3 * 1024 * 1024) {
      setAvatarError("Image file size must be less than 3MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl("");
    setAvatarError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    if (!email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    if (!isEdit && !password.trim()) {
      newErrors.password = "Initial password is required";
    } else if (!isEdit && password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit) {
      onSubmit(
        {
          fullName,
          email,
          role,
          status,
          department,
          phone,
          permissions,
          avatarUrl: avatarUrl || undefined,
        },
        true
      );
    } else {
      onSubmit(
        {
          fullName,
          email,
          password,
          role,
          status,
          department,
          phone,
          permissions,
          avatarUrl: avatarUrl || undefined,
        },
        false
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 space-y-6 z-10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#362168] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-[#6DF8FB]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {isEdit ? "Edit Administrator" : "Create Administrator"}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit
                  ? "Update operator permissions, avatar, and profile details."
                  : "Provision a new operator with scoped role privileges."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar Upload Banner */}
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 p-4 rounded-2xl bg-[#130538] border border-[#362168]">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#362168] bg-[#1F1142] flex items-center justify-center shadow-md">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <User className="w-9 h-9 text-slate-500" />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-[#0c0326]/75 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[11px] font-bold transition-opacity cursor-pointer gap-1"
                title="Change image"
              >
                <Camera className="w-4 h-4 text-[#6DF8FB]" />
                <span>Upload</span>
              </button>
            </div>

            <div className="space-y-1.5 flex-1 text-center sm:text-left">
              <div className="text-xs font-bold text-white">Profile Photo</div>
              <p className="text-[11px] text-slate-400">
                Upload a professional administrator photo. Supports JPG, PNG, or WebP up to 3MB.
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#2A1A50] hover:bg-[#362168] border border-[#362168] rounded-xl transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#6DF8FB]" />
                  Upload Image
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>
              {avatarError && <p className="text-xs text-red-400">{avatarError}</p>}
            </div>
          </div>

          {/* Two Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full px-4 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB]"
              />
              {errors.fullName && (
                <p className="text-xs text-red-400">{errors.fullName}</p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hugcall.com"
                className="w-full px-4 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB]"
              />
              {errors.email && (
                <p className="text-xs text-red-400">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300">
                  {isEdit ? "New Password (Leave blank to keep unchanged)" : "Temporary Password"}
                  {!isEdit && <span className="text-red-400"> *</span>}
                </label>
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="inline-flex items-center gap-1 text-xs text-[#6DF8FB] hover:underline font-bold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Strong
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isEdit
                      ? "•••••••••••• (Unchanged)"
                      : "Minimum 8 characters with numbers & symbols"
                  }
                  className="w-full pl-4 pr-11 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-400">{errors.password}</p>
              )}
            </div>

            {/* Role Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Role</label>
              <Select
                value={role}
                onValueChange={(val) => setRole(val as AdminRole)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Regular Admin (Scoped Permissions)</SelectItem>
                  <SelectItem value="SUPER_ADMIN">Super Admin (All Privileges)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Status</label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as AdminStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                  <SelectItem value="SUSPENDED">SUSPENDED</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Department */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Trust & Safety, Finance, Talent"
                className="w-full px-4 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Contact Phone <span className="text-slate-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1700 000000"
                className="w-full px-4 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB]"
              />
            </div>
          </div>

          {/* Permissions Matrix */}
          <div className="p-4 rounded-2xl bg-[#130538] border border-[#362168] space-y-2">
            <AdminPermissionSelector
              selectedPermissions={
                role === "SUPER_ADMIN"
                  ? [
                      "user_management",
                      "host_management",
                      "reports_moderation",
                      "finance",
                      "host_verification",
                      "streams_rooms",
                      "diamond_economy",
                      "agency_management",
                      "security_audit",
                    ]
                  : permissions
              }
              onChange={setPermissions}
              readOnly={role === "SUPER_ADMIN"}
            />
            {role === "SUPER_ADMIN" && (
              <p className="text-[11px] text-purple-300 italic pt-1">
                * Super Admins inherit all platform permissions by default.
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#362168]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-[#2A1A50] hover:bg-[#362168] rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
            >
              {isEdit ? "Save Changes" : "Create Administrator"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AdminCreateEditModal: React.FC<AdminCreateEditModalProps> = ({
  isOpen,
  onClose,
  adminToEdit,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <AdminFormContent
      key={adminToEdit?.id ?? "create"}
      adminToEdit={adminToEdit}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};
