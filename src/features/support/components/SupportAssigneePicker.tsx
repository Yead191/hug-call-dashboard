import { useMemo, useState } from "react";
import { Check, ChevronDown, LoaderCircle, UserRound, UsersRound } from "lucide-react";
import { useGetSupportAssignableAdminsQuery } from "@/api/adminApi";
import { getUserProfileImageUrl } from "@/features/users/utils";
import { getSupportErrorMessage } from "../utils";

interface SupportAssigneePickerProps {
  assignedAdminId?: string;
  isAssigning: boolean;
  onAssign: (adminId: string) => Promise<boolean>;
}

export function SupportAssigneePicker({
  assignedAdminId,
  isAssigning,
  onAssign,
}: SupportAssigneePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const query = useGetSupportAssignableAdminsQuery(undefined, { skip: !isOpen });
  const admins = useMemo(() => query.data?.data ?? [], [query.data]);

  const assign = async (id: string) => {
    if (id === assignedAdminId || isAssigning) return;
    if (await onAssign(id)) setIsOpen(false);
  };

  return (
    <div className="relative mt-3">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((open) => !open)}
        disabled={isAssigning}
        className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-cyan-300/20 bg-cyan-500/10 px-3 py-2.5 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/15 disabled:opacity-50"
      >
        <span className="inline-flex items-center gap-2">
          {isAssigning ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UsersRound className="h-4 w-4" />}
          Assign to sub-admin
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-[#493274] bg-[#180b36] shadow-2xl shadow-black/40">
          <div className="border-b border-[#362168] px-3 py-2.5">
            <p className="text-xs font-semibold text-white">Choose a sub-admin</p>
            <p className="mt-0.5 text-[10px] text-slate-500">Only active admins with Support access are listed.</p>
          </div>
          {query.isError ? (
            <div className="p-3 text-center">
              <p className="text-[11px] leading-relaxed text-rose-200">{getSupportErrorMessage(query.error)}</p>
              <button type="button" onClick={() => void query.refetch()} className="mt-2 text-[11px] font-semibold text-cyan-200 underline underline-offset-2">Try again</button>
            </div>
          ) : query.isLoading ? (
            <div className="flex items-center justify-center gap-2 px-3 py-6 text-xs text-slate-400">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Loading administrators…
            </div>
          ) : admins.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <UserRound className="mx-auto mb-2 h-5 w-5 text-slate-500" />
              <p className="text-xs font-medium text-slate-300">No eligible sub-admins found</p>
            </div>
          ) : (
            <div role="listbox" aria-label="Available sub-admins" className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
              {admins.map((admin) => {
                const isSelected = admin._id === assignedAdminId;
                const image = getUserProfileImageUrl(admin.profile);
                return (
                  <button
                    key={admin._id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isSelected || isAssigning}
                    onClick={() => void assign(admin._id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#2A1A50] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {image ? (
                      <img src={image} alt="" className="h-8 w-8 shrink-0 rounded-full border border-[#493274] object-cover" />
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#362168] text-xs font-semibold text-slate-200">{admin.name.slice(0, 1).toUpperCase()}</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-slate-100">{admin.name}</span>
                      <span className="block truncate text-[10px] text-slate-500">{admin.email}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
