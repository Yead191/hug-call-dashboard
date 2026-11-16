import React, { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  getUsers,
  adjustUserDiamonds,
  moderateUserProfile,
  resetUserAvatar,
  updateUserStatus,
  deleteUserRecord,
} from "../../mock/mockUsers";
import {
  UserEntity,
  UserFilterState,
  UserListTab,
  UserColumnVisibility,
  UserAccountStatus,
  AdjustDiamondsPayload,
  UserModerationPayload,
} from "../../types/user.types";
import {
  UserStatsCards,
  UserFilterBar,
  UserTable,
  AdjustDiamondsModal,
  UserModerationModal,
} from "../../components";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DataTablePagination } from "@/components/common/DataTablePagination";

export const UserListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState<UserEntity[]>(() => getUsers());

  // Filter State synced from URL params
  const filter: UserFilterState = useMemo(() => {
    return {
      search: searchParams.get("search") || "",
      tab: (searchParams.get("tab") as UserListTab) || "ALL",
      status: (searchParams.get("status") as UserFilterState["status"]) || "ALL",
      emailVerified: (searchParams.get("emailVerified") as UserFilterState["emailVerified"]) || "ALL",
      riskTier: (searchParams.get("riskTier") as UserFilterState["riskTier"]) || "ALL",
      country: searchParams.get("country") || "ALL",
      gender: (searchParams.get("gender") as UserFilterState["gender"]) || "ALL",
      sortBy: (searchParams.get("sortBy") as UserFilterState["sortBy"]) || "registeredAt",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
      page: Number(searchParams.get("page")) || 1,
      pageSize: 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<UserFilterState>) => {
      setSearchParams((prev) => {
        Object.entries(patch).forEach(([key, val]) => {
          if (val === undefined || val === "" || val === "ALL") {
            prev.delete(key);
          } else {
            prev.set(key, String(val));
          }
        });
        return prev;
      });
    },
    [setSearchParams]
  );

  // Column Visibility State - Streamlined to core columns for clean, roomy laptop display
  const [columnVisibility, setColumnVisibility] = useState<UserColumnVisibility>({
    user: true,
    contact: true,
    diamonds: true,
    activity: true,
    status: true,
    actions: true,
    demographics: false,
    riskTier: false,
    emailVerified: false,
    registered: false,
  });

  const toggleColumn = (col: keyof UserColumnVisibility) => {
    setColumnVisibility((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  // Modals state
  const [adjustingUser, setAdjustingUser] = useState<UserEntity | null>(null);
  const [moderatingUser, setModeratingUser] = useState<UserEntity | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    user: UserEntity | null;
    action: ConfirmActionType;
    targetStatus?: UserAccountStatus;
  }>({ isOpen: false, user: null, action: "ACTIVATE" });

  // Filter and Sort users
  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => {
        if (filter.tab === "ACTIVE" && u.accountStatus !== "active") return false;
        if (filter.tab === "SUSPENDED" && u.accountStatus !== "suspended") return false;
        if (filter.tab === "BANNED" && u.accountStatus !== "banned") return false;
        if (filter.tab === "UNVERIFIED_EMAIL" && u.isEmailVerified) return false;

        if (filter.search.trim()) {
          const q = filter.search.toLowerCase();
          const match =
            u.fullName.toLowerCase().includes(q) ||
            u.username.toLowerCase().includes(q) ||
            u.userCode.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q);
          if (!match) return false;
        }

        if (filter.status !== "ALL" && u.accountStatus !== filter.status) return false;
        if (filter.emailVerified === "VERIFIED" && !u.isEmailVerified) return false;
        if (filter.emailVerified === "UNVERIFIED" && u.isEmailVerified) return false;
        if (filter.gender !== "ALL" && u.gender !== filter.gender) return false;

        return true;
      })
      .sort((a, b) => {
        const factor = filter.sortOrder === "asc" ? 1 : -1;
        if (filter.sortBy === "availableDiamonds") {
          return (a.availableDiamonds - b.availableDiamonds) * factor;
        }
        if (filter.sortBy === "spentDiamonds") {
          return (a.spentDiamonds - b.spentDiamonds) * factor;
        }
        if (filter.sortBy === "gaveCallCount") {
          return (a.gaveCallCount - b.gaveCallCount) * factor;
        }
        if (filter.sortBy === "reportCount") {
          return (a.reportCount - b.reportCount) * factor;
        }
        if (filter.sortBy === "fullName") {
          return a.fullName.localeCompare(b.fullName) * factor;
        }
        return (new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime()) * factor;
      });
  }, [users, filter]);

  // Tab counts
  const tabCounts: Record<UserListTab, number> = useMemo(() => {
    return {
      ALL: users.length,
      ACTIVE: users.filter((u) => u.accountStatus === "active").length,
      SUSPENDED: users.filter((u) => u.accountStatus === "suspended").length,
      BANNED: users.filter((u) => u.accountStatus === "banned").length,
      UNVERIFIED_EMAIL: users.filter((u) => !u.isEmailVerified).length,
    };
  }, [users]);

  // Pagination slice
  const paginatedUsers = useMemo(() => {
    const start = (filter.page - 1) * filter.pageSize;
    return filteredUsers.slice(start, start + filter.pageSize);
  }, [filteredUsers, filter.page, filter.pageSize]);

  // CSV Export
  const exportCsv = () => {
    const headers = [
      "User Code",
      "Full Name",
      "Username",
      "Email",
      "Email Verified",
      "Phone",
      "Country",
      "City",
      "Gender",
      "Age",
      "Risk Tier",
      "Available Diamonds",
      "Spent Diamonds",
      "Gave Calls Count",
      "Report Count",
      "Account Status",
      "Suspension Duration",
      "Suspension / Ban Reason",
      "Registered At",
    ];

    const rows = filteredUsers.map((u) => [
      u.userCode,
      `"${u.fullName.replace(/"/g, '""')}"`,
      `@${u.username}`,
      u.email,
      u.isEmailVerified ? "TRUE" : "FALSE",
      `"${u.phone}"`,
      `"${u.country}"`,
      `"${u.city}"`,
      u.gender,
      u.age,
      u.riskTier,
      u.availableDiamonds,
      u.spentDiamonds,
      u.gaveCallCount,
      u.reportCount,
      u.accountStatus.toUpperCase(),
      u.suspensionDurationDays ? `${u.suspensionDurationDays} Days` : "N/A",
      `"${(u.suspensionReason || u.banReason || "").replace(/"/g, '""')}"`,
      u.registeredAt,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `platform_users_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredUsers.length} users to CSV!`);
  };

  // Handlers
  const handleConfirmDiamonds = (payload: AdjustDiamondsPayload) => {
    if (!adjustingUser) return;
    adjustUserDiamonds(adjustingUser.id, payload);
    setUsers(getUsers());
    toast.success(
      `${payload.action === "CREDIT" ? "Credited" : "Debited"} ${payload.amount.toLocaleString()} diamonds for ${adjustingUser.fullName}.`
    );
    setAdjustingUser(null);
  };

  const handleConfirmModeration = (payload: UserModerationPayload) => {
    if (!moderatingUser) return;
    moderateUserProfile(moderatingUser.id, payload);
    setUsers(getUsers());
    toast.success(`Moderation actions updated for ${moderatingUser.fullName}`);
    setModeratingUser(null);
  };

  const handleResetAvatar = (user: UserEntity) => {
    resetUserAvatar(user.id, "Violation of platform profile avatar guidelines.");
    setUsers(getUsers());
    toast.success(`Profile avatar reset to standard placeholder for ${user.fullName}`);
  };

  const handleOpenStatusDialog = (user: UserEntity, targetStatus: UserAccountStatus) => {
    let actionType: ConfirmActionType = "ACTIVATE";
    if (targetStatus === "suspended") actionType = "SUSPEND";
    if (targetStatus === "banned") actionType = "BAN";

    setConfirmDialog({
      isOpen: true,
      user,
      action: actionType,
      targetStatus,
    });
  };

  const handleOpenDeleteDialog = (user: UserEntity) => {
    setConfirmDialog({
      isOpen: true,
      user,
      action: "DELETE",
    });
  };

  const handleConfirmStatusOrDelete = async (payload: { reason?: string; durationDays?: number }) => {
    if (!confirmDialog.user) return;
    const target = confirmDialog.user;

    if (confirmDialog.action === "DELETE") {
      deleteUserRecord(target.id);
      toast.success(`User ${target.fullName} (${target.userCode}) deleted successfully.`);
    } else if (confirmDialog.targetStatus) {
      updateUserStatus(
        target.id,
        confirmDialog.targetStatus,
        payload.reason,
        payload.durationDays
      );
      toast.success(
        `User ${target.fullName} account status changed to ${confirmDialog.targetStatus.toUpperCase()}`
      );
    }

    setUsers(getUsers());
    setConfirmDialog({ isOpen: false, user: null, action: "ACTIVATE" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-400 mb-1">
            Dashboard &gt; <span className="text-white">Users</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">User Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor registered mobile app users, diamond economies, Trust & Safety moderation, and administrative sanctions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setUsers(getUsers())}
            className="p-2 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] rounded-xl transition-all cursor-pointer"
            title="Refresh user store"
          >
            <RefreshCw className="w-4 h-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] rounded-full flex items-center gap-2 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <UserStatsCards
        users={users}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      {/* Filter and Search Bar */}
      <UserFilterBar
        filter={filter}
        onFilterChange={updateFilters}
        tabCounts={tabCounts}
        columnVisibility={columnVisibility}
        onToggleColumn={toggleColumn}
        onExportCsv={exportCsv}
        onClearFilters={() =>
          updateFilters({
            search: "",
            tab: "ALL",
            status: "ALL",
            emailVerified: "ALL",
            gender: "ALL",
          })
        }
        activeFilterCount={
          (filter.search ? 1 : 0) +
          (filter.status !== "ALL" ? 1 : 0) +
          (filter.emailVerified !== "ALL" ? 1 : 0) +
          (filter.gender !== "ALL" ? 1 : 0)
        }
      />

      {/* Users Data Table */}
      <div className="space-y-0">
        <UserTable
          users={paginatedUsers}
          columnVisibility={columnVisibility}
          onAdjustDiamonds={(u) => setAdjustingUser(u)}
          onModerateUser={(u) => setModeratingUser(u)}
          onResetAvatar={handleResetAvatar}
          onChangeStatus={handleOpenStatusDialog}
          onDeleteUser={handleOpenDeleteDialog}
        />

        <DataTablePagination
          meta={{
            page: filter.page,
            limit: filter.pageSize,
            total: filteredUsers.length,
            totalPages: Math.ceil(filteredUsers.length / filter.pageSize) || 1,
          }}
          onPageChange={(p) => updateFilters({ page: p })}
          onLimitChange={(l) => updateFilters({ pageSize: l, page: 1 })}
        />
      </div>

      {/* Adjust Diamonds Modal */}
      {adjustingUser && (
        <AdjustDiamondsModal
          isOpen={Boolean(adjustingUser)}
          user={adjustingUser}
          onClose={() => setAdjustingUser(null)}
          onSubmit={handleConfirmDiamonds}
        />
      )}

      {/* Trust & Safety Moderation Modal */}
      {moderatingUser && (
        <UserModerationModal
          isOpen={Boolean(moderatingUser)}
          user={moderatingUser}
          onClose={() => setModeratingUser(null)}
          onSubmit={handleConfirmModeration}
        />
      )}

      {/* Status Change / Delete Dialog */}
      <ConfirmReasonDialog
        isOpen={confirmDialog.isOpen}
        actionType={confirmDialog.action}
        targetName={
          confirmDialog.user ? `${confirmDialog.user.fullName} (${confirmDialog.user.userCode})` : "User"
        }
        isDestructive={confirmDialog.action === "BAN" || confirmDialog.action === "DELETE"}
        onClose={() => setConfirmDialog({ isOpen: false, user: null, action: "ACTIVATE" })}
        onConfirm={handleConfirmStatusOrDelete}
      />
    </div>
  );
};

export default UserListPage;
