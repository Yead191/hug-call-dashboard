import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes/routePaths";
import { ChevronLeft, ChevronRight, LoaderCircle, Plus, ShieldAlert, UsersRound } from "lucide-react";
import { toast } from "sonner";
import {
  useCreateSubAdminMutation,
  useDeleteSubAdminMutation,
  useGetAdminPermissionsQuery,
  useGetSubAdminsQuery,
  useGetSubAdminStatsQuery,
  useSetSubAdminStatusMutation,
  useUpdateSubAdminMutation,
} from "@/api/adminApi";
import { useDebounce } from "@/hooks/useDebounce";
import type { AdminFilterState, AdminEntity } from "../../types/admin.types";
import { AdminStatsCards, AdminFilterBar, AdminTable, AdminCreateEditModal, AdminStatusChangeDialog, AdminDeleteConfirmDialog } from "../../components";
import type { CreateSubAdminInput, SubAdminInput } from "@/api/adminApi";

const PAGE_SIZE = 20;
const INITIAL_FILTERS: AdminFilterState = { search: "", status: "all", permissions: [] };

export function AdminListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [adminToEdit, setAdminToEdit] = useState<AdminEntity | null>(null);
  const [adminForStatus, setAdminForStatus] = useState<AdminEntity | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminEntity | null>(null);
  const debouncedSearch = useDebounce(filters.search.trim(), 400);

  const permissionsQuery = useGetAdminPermissionsQuery();
  const statsQuery = useGetSubAdminStatsQuery();
  const listQuery = useGetSubAdminsQuery({
    page,
    limit: PAGE_SIZE,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(debouncedSearch ? { searchTerm: debouncedSearch } : {}),
    ...(filters.status !== "all" ? { status: filters.status } : {}),
    ...(filters.permissions.length ? { permissions: filters.permissions } : {}),
  });
  const [createSubAdmin, createState] = useCreateSubAdminMutation();
  const [updateSubAdmin, updateState] = useUpdateSubAdminMutation();
  const [setSubAdminStatus, statusState] = useSetSubAdminStatusMutation();
  const [deleteSubAdmin, deleteState] = useDeleteSubAdminMutation();

  const permissionOptions = permissionsQuery.data?.data ?? [];
  const admins = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const isMutating = createState.isLoading || updateState.isLoading || statusState.isLoading || deleteState.isLoading;

  const updateFilters = (next: AdminFilterState) => {
    setFilters(next);
    setPage(1);
  };
  const clearFilters = () => updateFilters(INITIAL_FILTERS);

  const saveAdmin = async (input: SubAdminInput, isEdit: boolean) => {
    if (isEdit && adminToEdit) {
      await updateSubAdmin({ id: adminToEdit._id, body: input }).unwrap();
      toast.success(`${adminToEdit.name} updated.`);
      setAdminToEdit(null);
      return;
    }
    if (!input.name || !input.email || !input.password) {
      throw new Error("Name, email, and password are required to create a sub admin.");
    }
    const response = await createSubAdmin({
      name: input.name,
      email: input.email,
      password: input.password,
      permissions: input.permissions,
    } satisfies CreateSubAdminInput).unwrap();
    toast.success(`${response.data.name} created.`);
    setIsCreateOpen(false);
  };

  const changeStatus = async (id: string, status: AdminEntity["status"], reason?: string) => {
    const response = await setSubAdminStatus({ id, status, ...(status === "blocked" && reason ? { reason } : {}) }).unwrap();
    toast.success(response.message ?? `Sub admin ${status === "blocked" ? "blocked" : "unblocked"}.`);
    setAdminForStatus(null);
  };

  const removeAdmin = async (id: string) => {
    const shouldMoveToPreviousPage = admins.length === 1 && page > 1;
    const response = await deleteSubAdmin(id).unwrap();
    const moved = response.data.unassignedTickets;
    toast.success(moved > 0
      ? `Sub admin deleted. ${moved} support ${moved === 1 ? "ticket was" : "tickets were"} moved back to the queue.`
      : "Sub admin deleted.");
    setAdminToDelete(null);
    if (shouldMoveToPreviousPage) {
      setPage((current) => Math.max(1, current - 1));
    }
  };

  const hasFilters = Boolean(filters.search || filters.status !== "all" || filters.permissions.length);

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200/70">
            <ShieldAlert className="h-3.5 w-3.5" /> Access control
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Sub admins</h1>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
            Create operational accounts and grant access to only the dashboard pages they need.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          disabled={permissionsQuery.isError}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 text-xs font-bold text-[#130538] shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> Add sub admin
        </button>
      </header>

      <AdminStatsCards stats={statsQuery.data?.data} isLoading={statsQuery.isLoading} />
      {statsQuery.isError && <QueryError message="Could not load sub admin statistics." onRetry={() => void statsQuery.refetch()} />}
      {permissionsQuery.isError && <QueryError message="Could not load permission options." onRetry={() => void permissionsQuery.refetch()} />}

      <AdminFilterBar
        filters={filters}
        permissionOptions={permissionOptions}
        onChange={updateFilters}
        onReset={clearFilters}
        totalResults={pagination?.total ?? 0}
      />

      {listQuery.isError ? (
        <QueryError message="Could not load sub admins." onRetry={() => void listQuery.refetch()} />
      ) : listQuery.isLoading ? (
        <div className="flex min-h-56 items-center justify-center gap-2 rounded-2xl border border-[#362168] bg-[#1F1142] text-xs text-slate-400">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Loading sub admins…
        </div>
      ) : admins.length === 0 && !hasFilters ? (
        <section className="rounded-2xl border border-dashed border-[#493274] bg-[#1F1142]/60 px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.06] text-cyan-200">
            <UsersRound className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-sm font-bold text-white">No sub admins yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
            Add your first sub admin and assign the dashboard pages required for their role.
          </p>
          <button type="button" onClick={() => setIsCreateOpen(true)} disabled={permissionsQuery.isError} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] hover:bg-cyan-200 disabled:opacity-50">
            <Plus className="h-4 w-4" /> Add sub admin
          </button>
        </section>
      ) : (
        <>
          {admins.length === 0 && hasFilters ? (
            <section className="rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-white">No sub admins match these filters</p>
              <button type="button" onClick={clearFilters} className="mt-2 text-xs font-semibold text-cyan-200 hover:underline">Clear filters</button>
            </section>
          ) : (
            <AdminTable
              admins={admins}
              permissionOptions={permissionOptions}
              onViewDetails={(admin) => navigate(ROUTES.ADMIN_DETAILS(admin._id))}
              onEdit={setAdminToEdit}
              onStatusChange={setAdminForStatus}
              onDelete={setAdminToDelete}
            />
          )}
          {pagination && pagination.totalPage > 1 && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#362168] bg-[#1F1142] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-400">
                Page <span className="font-semibold text-white">{pagination.page}</span> of{" "}
                <span className="font-semibold text-white">{pagination.totalPage}</span>
                <span className="ml-2">· {pagination.total} total</span>
              </p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1 || listQuery.isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#493274] px-3 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-40">
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>
                <button type="button" disabled={page >= pagination.totalPage || listQuery.isFetching} onClick={() => setPage((current) => Math.min(pagination.totalPage, current + 1))} className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#493274] px-3 text-xs font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-40">
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <AdminCreateEditModal
        key={adminToEdit?._id ?? "create"}
        isOpen={isCreateOpen || Boolean(adminToEdit)}
        onClose={() => {
          setIsCreateOpen(false);
          setAdminToEdit(null);
        }}
        adminToEdit={adminToEdit}
        permissionOptions={permissionOptions}
        permissionsLoading={permissionsQuery.isLoading}
        permissionsError={permissionsQuery.isError}
        onRetryPermissions={() => void permissionsQuery.refetch()}
        onSubmit={saveAdmin}
      />
      <AdminStatusChangeDialog
        key={adminForStatus?._id ?? "status"}
        isOpen={Boolean(adminForStatus)}
        admin={adminForStatus}
        onClose={() => setAdminForStatus(null)}
        onConfirm={changeStatus}
      />
      <AdminDeleteConfirmDialog
        key={adminToDelete?._id ?? "delete"}
        isOpen={Boolean(adminToDelete)}
        admin={adminToDelete}
        onClose={() => setAdminToDelete(null)}
        onConfirm={removeAdmin}
      />
      {isMutating && <span className="sr-only" aria-live="polite">Saving changes</span>}
    </div>
  );
}

function QueryError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-rose-200">{message}</p>
      <button type="button" onClick={onRetry} className="text-left text-xs font-semibold text-cyan-200 hover:underline">Try again</button>
    </div>
  );
}

export default AdminListPage;
