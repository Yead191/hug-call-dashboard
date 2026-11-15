import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import {
  getAdminById,
  updateAdmin,
  updateAdminStatus,
  deleteAdmin,
  MOCK_ADMIN_ACTIVITIES,
} from "../../mock/mockAdmins";
import {
  AdminEntity,
  AdminStatus,
  UpdateAdminInput,
  CreateAdminInput,
} from "../../types/admin.types";
import { AdminDetailsHeader } from "./components/AdminDetailsHeader";
import { AdminPermissionsCard } from "./components/AdminPermissionsCard";
import { AdminOverviewCard } from "./components/AdminOverviewCard";
import { AdminActivityLogTable } from "./components/AdminActivityLogTable";
import {
  AdminCreateEditModal,
  AdminStatusChangeDialog,
  AdminResetPasswordDialog,
  AdminDeleteConfirmDialog,
} from "../../components";

export const AdminDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [admin, setAdmin] = useState<AdminEntity | undefined>(() =>
    id ? getAdminById(id) : undefined
  );

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  if (!admin) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white">Administrator Not Found</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The administrator account with identifier <span className="font-mono text-[#6DF8FB]">{id}</span> does not exist or has been removed from the platform.
          </p>
          <button
            type="button"
            onClick={() => navigate("/admins")}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Administrators
          </button>
        </div>
      </div>
    );
  }

  const activities = MOCK_ADMIN_ACTIVITIES[admin.id] || [];

  const handleUpdateAdmin = (data: CreateAdminInput | UpdateAdminInput) => {
    try {
      const updated = updateAdmin(admin.id, data as UpdateAdminInput);
      setAdmin(updated);
      setIsEditModalOpen(false);
      toast.success(`Administrator ${updated.fullName} updated successfully.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update administrator.");
    }
  };

  const handleStatusConfirm = (adminId: string, status: AdminStatus, reason?: string) => {
    try {
      const updated = updateAdminStatus(adminId, status);
      setAdmin(updated);
      toast.success(
        `Status updated to ${status}${reason ? ` (Reason: ${reason})` : ""}`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleResetPassword = (_adminId: string, _newPass: string) => {
    toast.success(`Temporary password generated and sent to ${admin.email}`);
  };

  const handleDeleteConfirm = (adminId: string) => {
    try {
      deleteAdmin(adminId);
      toast.success(`Administrator ${admin.fullName} permanently deleted.`);
      navigate("/admins");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete administrator.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <AdminDetailsHeader
        admin={admin}
        onEdit={() => setIsEditModalOpen(true)}
        onResetPassword={() => setIsResetPasswordOpen(true)}
        onStatusChange={() => setIsStatusDialogOpen(true)}
        onDelete={() => setIsDeleteDialogOpen(true)}
      />

      {/* Permissions Grid */}
      <AdminPermissionsCard
        admin={admin}
        onEditPermissions={() => setIsEditModalOpen(true)}
      />

      {/* Account & Security Overview */}
      <AdminOverviewCard admin={admin} />

      {/* Activity Log Audit Trail */}
      <AdminActivityLogTable activities={activities} />

      {/* Modals */}
      <AdminCreateEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        adminToEdit={admin}
        onSubmit={handleUpdateAdmin}
      />

      <AdminStatusChangeDialog
        isOpen={isStatusDialogOpen}
        onClose={() => setIsStatusDialogOpen(false)}
        admin={admin}
        onConfirm={handleStatusConfirm}
      />

      <AdminResetPasswordDialog
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        admin={admin}
        onConfirm={handleResetPassword}
      />

      <AdminDeleteConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        admin={admin}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default AdminDetailsPage;
