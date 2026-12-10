import type { ReactNode } from "react";
import { Eye, Pencil, ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import type { AdminEntity, AdminPermissionOption } from "../types/admin.types";
import { formatDate } from "@/lib/date";
import { getImageUrl } from "@/lib/getImageUrl";

interface AdminTableProps {
  admins: AdminEntity[];
  permissionOptions: AdminPermissionOption[];
  onViewDetails: (admin: AdminEntity) => void;
  onEdit: (admin: AdminEntity) => void;
  onStatusChange: (admin: AdminEntity) => void;
  onDelete: (admin: AdminEntity) => void;
}

export function AdminTable({
  admins,
  permissionOptions,
  onViewDetails,
  onEdit,
  onStatusChange,
  onDelete,
}: AdminTableProps) {
  const labels = new Map(permissionOptions.map(({ key, label }) => [key, label]));

  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead className="bg-[#2A1A50]/60">
            <tr className="border-b border-[#362168] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3.5">Sub admin</th>
              <th className="px-4 py-3.5">Page access</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {admins.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-14 text-center text-sm text-slate-400">
                  No sub admins match these filters.
                </td>
              </tr>
            ) : admins.map((admin) => {
              const profileUrl = getImageUrl(admin.profile);
              return (
                <tr key={admin._id} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      {profileUrl ? (
                        <img src={profileUrl} alt="" className="h-10 w-10 shrink-0 rounded-full border border-[#493274] object-cover" />
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#493274] bg-[#302052] text-sm font-bold text-cyan-100">
                          {admin.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">{admin.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-slate-400">{admin.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="max-w-[360px] px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {admin.permissions.slice(0, 3).map((permission) => (
                        <span key={permission} className="rounded-lg border border-[#493274] bg-[#130538]/70 px-2 py-1 text-[10px] font-medium text-slate-300">
                          {labels.get(permission) ?? permission}
                        </span>
                      ))}
                      {admin.permissions.length > 3 && (
                        <span title={admin.permissions.slice(3).map((permission) => labels.get(permission) ?? permission).join(", ")} className="rounded-lg border border-cyan-300/15 bg-cyan-300/[0.06] px-2 py-1 text-[10px] font-semibold text-cyan-100">
                          +{admin.permissions.length - 3} more
                        </span>
                      )}
                      {admin.permissions.length === 0 && <span className="text-xs text-slate-500">No pages assigned</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      title={admin.status === "blocked" ? admin.banReason ?? "Blocked" : undefined}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                        admin.status === "active"
                          ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-200"
                          : "border-rose-400/20 bg-rose-400/[0.08] text-rose-200"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {admin.status === "active" ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">{formatDate(admin.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1">
                      <ActionButton label={`View ${admin.name}`} onClick={() => onViewDetails(admin)}><Eye /></ActionButton>
                      <ActionButton label={`Edit ${admin.name}`} onClick={() => onEdit(admin)}><Pencil /></ActionButton>
                      <ActionButton
                        label={admin.status === "active" ? `Block ${admin.name}` : `Unblock ${admin.name}`}
                        onClick={() => onStatusChange(admin)}
                        destructive={admin.status === "active"}
                      >
                        {admin.status === "active" ? <ShieldOff /> : <ShieldCheck />}
                      </ActionButton>
                      <ActionButton label={`Delete ${admin.name}`} onClick={() => onDelete(admin)} destructive><Trash2 /></ActionButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  destructive = false,
  children,
}: {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
        destructive ? "text-slate-400 hover:bg-rose-500/10 hover:text-rose-300" : "text-slate-400 hover:bg-white/5 hover:text-cyan-100"
      }`}
    >
      <span className="h-4 w-4 [&>svg]:h-4 [&>svg]:w-4">{children}</span>
    </button>
  );
}
