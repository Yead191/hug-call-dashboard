import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Ban, ShieldAlert, UserX } from "lucide-react";
import { toast } from "sonner";
import {
  useGetUsersQuery,
  useBanUserMutation,
  useSuspendUserMutation,
} from "../../api/usersApi";
import { PlatformUserEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PermissionGate } from "@/components/common/PermissionGate";
import { formatDiamonds, formatNumber } from "@/lib/formatters";
import { formatDateTime } from "@/lib/date";

export const UserListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<PlatformUserEntity | null>(null);
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [isSuspendDialogOpen, setIsSuspendDialogOpen] = useState(false);

  const { data: response, isLoading } = useGetUsersQuery({
    page,
    limit,
    search,
    status: statusFilter,
    role: roleFilter,
  });

  const [banUser, { isLoading: isBanning }] = useBanUserMutation();
  const [suspendUser, { isLoading: isSuspending }] = useSuspendUserMutation();

  const handleConfirmBan = async () => {
    if (!selectedUser) return;
    try {
      await banUser({ id: selectedUser.id, reason: "Severe policy violation" }).unwrap();
      toast.success(`User ${selectedUser.fullName} has been banned.`);
      setIsBanDialogOpen(false);
    } catch {
      toast.error("Failed to execute ban. Please try again.");
    }
  };

  const handleConfirmSuspend = async () => {
    if (!selectedUser) return;
    try {
      await suspendUser({
        id: selectedUser.id,
        durationDays: 7,
        reason: "Content violation investigation",
      }).unwrap();
      toast.success(`User ${selectedUser.fullName} suspended for 7 days.`);
      setIsSuspendDialogOpen(false);
    } catch {
      toast.error("Failed to suspend user.");
    }
  };

  const columns = useMemo<ColumnDef<PlatformUserEntity>[]>(
    () => [
      {
        id: "user",
        header: "User Identity",
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="flex items-center gap-3">
              <img
                src={u.avatarUrl}
                alt={u.fullName}
                className="w-9 h-9 rounded-full object-cover border border-[#362168]"
              />
              <div className="space-y-0.5">
                <div className="font-semibold text-white leading-tight flex items-center gap-1.5">
                  {u.fullName}
                  <span className="text-[10px] px-1 rounded bg-[#2A1A50] text-[#6DF8FB] font-mono">
                    Lv.{u.level}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  @{u.username} •{" "}
                  <span className="font-mono text-slate-300">{u.hugCallId}</span>
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "role",
        header: "Role & Agency",
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-slate-200">
                {u.role.replace("_", " ")}
              </span>
              {u.agencyName && (
                <div className="text-xs text-[#A78BFA] font-medium">
                  {u.agencyName}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "balance",
        header: "Diamonds / Beans",
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="space-y-0.5 text-xs">
              <div className="font-bold text-[#6DF8FB]">
                {formatDiamonds(u.diamondsBalance)}
              </div>
              <div className="text-slate-400">
                {formatNumber(u.beansBalance)} beans
              </div>
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Account Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "lastActive",
        header: "Last Active",
        cell: ({ row }) => (
          <span className="text-xs text-slate-400">
            {formatDateTime(row.original.lastActiveAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="flex items-center gap-2">
              <PermissionGate permission="users:suspend">
                {u.status !== "SUSPENDED" && u.status !== "BANNED" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(u);
                      setIsSuspendDialogOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-[#2A1A50] hover:bg-amber-500/20 text-amber-400 border border-[#362168] transition-colors cursor-pointer"
                    title="Suspend user account"
                  >
                    <UserX className="w-3.5 h-3.5" />
                  </button>
                )}
              </PermissionGate>

              <PermissionGate permission="users:ban">
                {u.status !== "BANNED" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(u);
                      setIsBanDialogOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-[#2A1A50] hover:bg-rose-500/20 text-rose-400 border border-[#362168] transition-colors cursor-pointer"
                    title="Ban user account permanently"
                  >
                    <Ban className="w-3.5 h-3.5" />
                  </button>
                )}
              </PermissionGate>
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Search, inspect, and manage platform member accounts, balances, roles, and administrative statuses."
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#1F1142] border border-[#362168]">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by name, @username, HugCall ID..."
        />

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="BANNED">Banned</option>
          </select>

          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB] cursor-pointer"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">Standard Users</option>
            <option value="HOST">Independent Hosts</option>
            <option value="AGENCY_HOST">Agency Hosts</option>
          </select>
        </div>
      </div>

      {/* TanStack Table */}
      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No platform users found"
          emptyDescription="Try adjusting your search criteria or clear status filters."
        />

        <DataTablePagination
          meta={response?.meta}
          onPageChange={setPage}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          disabled={isLoading}
        />
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={isBanDialogOpen}
        onClose={() => setIsBanDialogOpen(false)}
        onConfirm={handleConfirmBan}
        title={`Ban Account: ${selectedUser?.fullName}?`}
        description={`Are you sure you want to permanently ban ${selectedUser?.fullName} (${selectedUser?.hugCallId})? They will immediately be disconnected from all active streams and unable to authenticate.`}
        confirmLabel="Confirm Permanent Ban"
        isDestructive
        isLoading={isBanning}
        icon={Ban}
      />

      <ConfirmDialog
        isOpen={isSuspendDialogOpen}
        onClose={() => setIsSuspendDialogOpen(false)}
        onConfirm={handleConfirmSuspend}
        title={`Suspend Account: ${selectedUser?.fullName}?`}
        description={`Suspend ${selectedUser?.fullName} for 7 days pending investigation. User will not be able to host or initiate video broadcasts.`}
        confirmLabel="Suspend for 7 Days"
        isDestructive
        isLoading={isSuspending}
        icon={ShieldAlert}
      />
    </div>
  );
};

export default UserListPage;
