import { useState } from "react";
import { LoaderCircle, MoreHorizontal, Plus, RefreshCw, Smartphone } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "sonner";
import {
  useCreatePaymentMethodMutation,
  useDeletePaymentMethodMutation,
  useGetPaymentMethodsQuery,
  useUpdatePaymentMethodMutation,
} from "@/api/paymentMethodsApi";
import type { PaymentMethod, PaymentMethodInput } from "@/api/paymentMethodsApi";
import { normalizeApiError } from "@/api/apiError";
import { PaymentMethodDeleteDialog } from "./PaymentMethodDeleteDialog";
import { PaymentMethodEditorDialog } from "./PaymentMethodEditorDialog";

export function PaymentMethodsPanel() {
  const methodsQuery = useGetPaymentMethodsQuery({ isActive: "all" });
  const [createMethod, createState] = useCreatePaymentMethodMutation();
  const [updateMethod, updateState] = useUpdatePaymentMethodMutation();
  const [deleteMethod, deleteState] = useDeletePaymentMethodMutation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [methodToEdit, setMethodToEdit] = useState<PaymentMethod | null>(null);
  const [methodToDelete, setMethodToDelete] = useState<PaymentMethod | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const busy = createState.isLoading || updateState.isLoading || deleteState.isLoading;
  const methods = methodsQuery.currentData ?? [];

  const closeEditor = () => {
    if (busy) return;
    setIsCreateOpen(false);
    setMethodToEdit(null);
  };

  const handleSave = async (input: PaymentMethodInput) => {
    if (methodToEdit) {
      await updateMethod({ id: methodToEdit._id, changes: input }).unwrap();
      toast.success("Payment method updated.");
    } else {
      await createMethod(input).unwrap();
      toast.success("Payment method added.");
    }
    setIsCreateOpen(false);
    setMethodToEdit(null);
  };

  const handleToggle = async (method: PaymentMethod) => {
    setTogglingId(method._id);
    try {
      await updateMethod({
        id: method._id,
        changes: { isActive: !method.isActive },
      }).unwrap();
      toast.success(
        method.isActive
          ? "Payment method deactivated; existing history is preserved."
          : "Payment method activated."
      );
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!methodToDelete) return;
    setDeleteError("");
    try {
      await deleteMethod(methodToDelete._id).unwrap();
      toast.success("Payment method deleted.");
      setMethodToDelete(null);
    } catch (error) {
      const normalized = normalizeApiError(error);
      if (normalized.status === 409) {
        setDeleteError(normalized.message);
      } else {
        toast.error(normalized.message);
      }
    }
  };

  const handleDeactivate = async () => {
    if (!methodToDelete) return;
    try {
      await updateMethod({
        id: methodToDelete._id,
        changes: { isActive: false },
      }).unwrap();
      toast.success("Payment method deactivated; payment history is preserved.");
      setMethodToDelete(null);
      setDeleteError("");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">Receiving numbers</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Active numbers are shown to customers at checkout. Deactivation preserves payment history.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => void methodsQuery.refetch()}
            disabled={methodsQuery.isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${methodsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] hover:bg-[#8dfbfc]"
          >
            <Plus className="h-4 w-4" />
            Add method
          </button>
        </div>
      </div>

      {methodsQuery.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {methodsQuery.currentData ? "Could not refresh payment methods" : "Could not load payment methods"}:{" "}
            {normalizeApiError(methodsQuery.error).message}
          </span>
          <button
            type="button"
            onClick={() => void methodsQuery.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {methodsQuery.isLoading && !methodsQuery.currentData ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading payment methods…
          </span>
        </div>
      ) : methodsQuery.currentData ? (
        <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
          <div className="flex items-center justify-between border-b border-[#362168] px-4 py-3">
            <span className="text-xs font-semibold text-slate-300">
              {methods.length} {methods.length === 1 ? "method" : "methods"}
            </span>
            <span className="text-[10px] text-slate-500">
              {methods.filter((method) => method.isActive).length} active
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Receiving number</th>
                  <th className="px-4 py-3.5">Availability</th>
                  <th className="px-4 py-3.5 text-right"> </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/60">
                {methods.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-14 text-center">
                      <span className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-xl border border-[#362168] bg-[#130538] text-slate-500">
                        <Smartphone className="h-4 w-4" />
                      </span>
                      <p className="text-sm font-semibold text-slate-200">No payment methods yet</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Add a receiving number to enable manual diamond payments.
                      </p>
                    </td>
                  </tr>
                ) : (
                  methods.map((method) => (
                    <tr key={method._id} className="transition-colors hover:bg-white/[0.025]">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{method.label}</p>
                        <p className="mt-1 font-mono text-[10px] text-slate-500">{method.name}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-200">
                        {method.phoneNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={method.isActive}
                          aria-label={`${method.isActive ? "Deactivate" : "Activate"} ${method.label}`}
                          disabled={busy}
                          onClick={() => void handleToggle(method)}
                          className="inline-flex items-center gap-2 rounded-lg py-1 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <span className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                            method.isActive ? "bg-emerald-500" : "bg-slate-600"
                          }`}>
                            <span className={`h-4 w-4 rounded-full bg-white transition-transform ${
                              method.isActive ? "translate-x-4" : "translate-x-0"
                            }`} />
                          </span>
                          <span className={`text-[11px] font-medium ${
                            method.isActive ? "text-emerald-200" : "text-slate-400"
                          }`}>
                            {togglingId === method._id ? "Saving…" : method.isActive ? "Active" : "Inactive"}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <button
                              type="button"
                              aria-label={`Actions for ${method.label}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Portal>
                            <DropdownMenu.Content
                              align="end"
                              sideOffset={6}
                              className="z-50 min-w-[150px] rounded-xl border border-[#362168] bg-[#1F1142] p-1.5 shadow-2xl"
                            >
                              <DropdownMenu.Item
                                onSelect={() => setMethodToEdit(method)}
                                className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
                              >
                                Edit method
                              </DropdownMenu.Item>
                              <DropdownMenu.Separator className="my-1 h-px bg-[#362168]" />
                              <DropdownMenu.Item
                                onSelect={() => {
                                  setDeleteError("");
                                  setMethodToDelete(method);
                                }}
                                className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-rose-200 outline-none hover:bg-rose-400/10 focus:bg-rose-400/10"
                              >
                                Delete method
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <PaymentMethodEditorDialog
        key={methodToEdit?._id ?? (isCreateOpen ? "create" : "closed")}
        open={isCreateOpen || Boolean(methodToEdit)}
        method={methodToEdit}
        isSaving={createState.isLoading || updateState.isLoading}
        onClose={closeEditor}
        onSubmit={handleSave}
      />
      <PaymentMethodDeleteDialog
        method={methodToDelete}
        isLoading={deleteState.isLoading || updateState.isLoading}
        error={deleteError}
        onClose={() => {
          if (deleteState.isLoading || updateState.isLoading) return;
          setMethodToDelete(null);
          setDeleteError("");
        }}
        onDelete={() => void handleDelete()}
        onDeactivate={() => void handleDeactivate()}
      />
    </section>
  );
}
