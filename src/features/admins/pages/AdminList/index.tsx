import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  AdminEntity,
  AdminFilterState,
  AdminStatus,
  CreateAdminInput,
  UpdateAdminInput,
} from "../../types/admin.types";
import {
  getAdminsList,
  createAdmin,
  updateAdmin,
  updateAdminStatus,
  deleteAdmin,
} from "../../mock/mockAdmins";
import {
  AdminStatsCards,
  AdminFilterBar,
  AdminTable,
  AdminCreateEditModal,
  AdminStatusChangeDialog,
  AdminResetPasswordDialog,
  AdminDeleteConfirmDialog,
} from "../../components";

export const AdminListPage: React.FC = () => {
  const navigate = useNavigate();

  // Primary list state
  const [admins, setAdmins] = useState<AdminEntity[]>(() => getAdminsList());

  // Filter state
  const [filters, setFilters] = useState<AdminFilterState>({
    search: "",
    role: "ALL",
    status: "ALL",
    permission: "ALL",
  });

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [adminToEdit, setAdminToEdit] = useState<AdminEntity | null>(null);
  const [adminForStatus, setAdminForStatus] = useState<AdminEntity | null>(null);
  const [adminForResetPassword, setAdminForResetPassword] = useState<AdminEntity | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminEntity | null>(null);

  // Filtered admins calculation
  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      // Search
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = admin.fullName.toLowerCase().includes(query);
        const matchesEmail = admin.email.toLowerCase().includes(query);
        const matchesDept = admin.department.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesDept) return false;
      }

      // Role filter
      if (filters.role !== "ALL" && admin.role !== filters.role) {
        return false;
      }

      // Status filter
      if (filters.status !== "ALL" && admin.status !== filters.status) {
        return false;
      }

      // Permission filter
      if (filters.permission !== "ALL") {
        if (admin.role !== "SUPER_ADMIN" && !admin.permissions.includes(filters.permission)) {
          return false;
        }
      }

      return true;
    });
  }, [admins, filters]);

  const handleResetFilters = () => {
    setFilters({
      search: "",
      role: "ALL",
      status: "ALL",
      permission: "ALL",
    });
  };

  // Create or Update submit handler
  const handleCreateOrUpdate = (data: CreateAdminInput | UpdateAdminInput, isEdit: boolean) => {
    try {
      if (isEdit && adminToEdit) {
        const updated = updateAdmin(adminToEdit.id, data as UpdateAdminInput);
        setAdmins(getAdminsList());
        setAdminToEdit(null);
        toast.success(`Administrator ${updated.fullName} updated successfully.`);
      } else {
        const created = createAdmin(data as CreateAdminInput);
        setAdmins(getAdminsList());
        setIsCreateModalOpen(false);
        toast.success(`Administrator ${created.fullName} created successfully.`);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save administrator.");
    }
  };

  // Status Change handler
  const handleStatusConfirm = (adminId: string, status: AdminStatus, reason?: string) => {
    try {
      const updated = updateAdminStatus(adminId, status);
      setAdmins(getAdminsList());
      setAdminForStatus(null);
      toast.success(
        `Administrator ${updated.fullName} status updated to ${status}${
          reason ? ` (Reason: ${reason})` : ""
        }`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  // Reset Password handler
  const handleResetPasswordConfirm = (adminId: string, _newPass: string) => {
    const target = admins.find((a) => a.id === adminId);
    setAdminForResetPassword(null);
    toast.success(`Temporary password generated for ${target?.fullName || "administrator"}.`);
  };

  // Delete handler
  const handleDeleteConfirm = (adminId: string) => {
    try {
      const target = admins.find((a) => a.id === adminId);
      deleteAdmin(adminId);
      setAdmins(getAdminsList());
      setAdminToDelete(null);
      toast.success(`Administrator ${target?.fullName || adminId} removed.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete administrator.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Platform Administrators
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage privileged operator accounts, delegate operational roles, and enforce granular
            module permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Create Administrator
        </button>
      </div>

      {/* KPI Stats Summary */}
      <AdminStatsCards admins={admins} />

      {/* Filter & Search Bar */}
      <AdminFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
        totalResults={filteredAdmins.length}
      />

      {/* High-density Interactive Table */}
      <AdminTable
        admins={filteredAdmins}
        onViewDetails={(admin) => navigate(`/admins/${admin.id}`)}
        onEdit={(admin) => setAdminToEdit(admin)}
        onStatusChange={(admin) => setAdminForStatus(admin)}
        onResetPassword={(admin) => setAdminForResetPassword(admin)}
        onDelete={(admin) => setAdminToDelete(admin)}
      />

      {/* Modals & Dialogs */}
      <AdminCreateEditModal
        isOpen={isCreateModalOpen || Boolean(adminToEdit)}
        onClose={() => {
          setIsCreateModalOpen(false);
          setAdminToEdit(null);
        }}
        adminToEdit={adminToEdit}
        onSubmit={handleCreateOrUpdate}
      />

      <AdminStatusChangeDialog
        isOpen={Boolean(adminForStatus)}
        onClose={() => setAdminForStatus(null)}
        admin={adminForStatus}
        onConfirm={handleStatusConfirm}
      />

      <AdminResetPasswordDialog
        isOpen={Boolean(adminForResetPassword)}
        onClose={() => setAdminForResetPassword(null)}
        admin={adminForResetPassword}
        onConfirm={handleResetPasswordConfirm}
      />

      <AdminDeleteConfirmDialog
        isOpen={Boolean(adminToDelete)}
        onClose={() => setAdminToDelete(null)}
        admin={adminToDelete}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default AdminListPage;
