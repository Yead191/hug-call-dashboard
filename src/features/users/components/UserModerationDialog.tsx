import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Ban, Clock3, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import {
  useBanDashboardUserMutation,
  useSuspendDashboardUserMutation,
  useUnbanDashboardUserMutation,
} from "@/api/usersApi";
import { formatUserDate, getApiErrorMessage, getApiErrorStatus } from "../utils";

export type UserModerationAction = "ban" | "suspend" | "unban";

interface UserModerationDialogProps {
  action: UserModerationAction;
  userId: string;
  userName: string;
  onClose: () => void;
  onConflict?: () => void;
}

function getReasonFieldError(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("data" in error)) return undefined;
  const data = error.data;
  if (typeof data !== "object" || data === null || !("errors" in data)) return undefined;
  const errors = data.errors;
  if (typeof errors !== "object" || errors === null || !("reason" in errors)) return undefined;
  const reasonError = errors.reason;
  if (typeof reasonError === "string") return reasonError;
  if (Array.isArray(reasonError) && typeof reasonError[0] === "string") return reasonError[0];
  return undefined;
}

const presets = [1, 3, 7, 14, 30];

function getSuspensionEndDate(days: number): string | undefined {
  if (!Number.isInteger(days) || days < 1 || days > 365) return undefined;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function UserModerationDialog({
  action,
  userId,
  userName,
  onClose,
  onConflict,
}: UserModerationDialogProps) {
  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState(7);
  const [endsAt, setEndsAt] = useState<string>();
  const [reasonError, setReasonError] = useState<string>();
  const [requestError, setRequestError] = useState<string>();
  const [banUser, banState] = useBanDashboardUserMutation();
  const [suspendUser, suspendState] = useSuspendDashboardUserMutation();
  const [unbanUser, unbanState] = useUnbanDashboardUserMutation();
  const isLoading = banState.isLoading || suspendState.isLoading || unbanState.isLoading;
  const cleanReason = reason.trim();
  const reasonRequired = action !== "unban";
  const isReasonValid =
    !reasonRequired || (cleanReason.length >= 3 && cleanReason.length <= 500);
  const isDurationValid =
    action !== "suspend" ||
    (Number.isInteger(durationDays) && durationDays >= 1 && durationDays <= 365);
  const updateDuration = (days: number) => {
    setDurationDays(days);
    setEndsAt(getSuspensionEndDate(days));
  };
  const Icon = action === "unban" ? ShieldCheck : action === "suspend" ? Clock3 : Ban;
  const title =
    action === "ban" ? "Permanently ban user" : action === "suspend" ? "Suspend user" : "Unban user";
  const confirmLabel =
    action === "ban" ? "Confirm permanent ban" : action === "suspend" ? "Confirm suspension" : "Unban account";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReasonError(undefined);
    setRequestError(undefined);

    if (reasonRequired && cleanReason.length < 3) {
      setReasonError("Enter a reason with at least 3 characters.");
      return;
    }
    if (reasonRequired && cleanReason.length > 500) {
      setReasonError("Reason cannot exceed 500 characters.");
      return;
    }
    if (!isDurationValid) {
      setRequestError("Choose a suspension duration between 1 and 365 days.");
      return;
    }

    try {
      if (action === "ban") {
        await banUser({ id: userId, reason: cleanReason }).unwrap();
        toast.success(`${userName} was permanently banned.`);
      } else if (action === "suspend") {
        await suspendUser({ id: userId, reason: cleanReason, durationDays }).unwrap();
        toast.success(`${userName} was suspended for ${durationDays} days.`);
      } else {
        await unbanUser({
          id: userId,
          ...(cleanReason ? { reason: cleanReason } : {}),
        }).unwrap();
        toast.success(`${userName}'s restriction was lifted.`);
      }
      onClose();
    } catch (error) {
      if (action === "unban" && getApiErrorStatus(error) === 409) {
        toast.info("This account is already unbanned. User details have been refreshed.");
        onConflict?.();
        onClose();
        return;
      }
      setReasonError(getReasonFieldError(error));
      setRequestError(getApiErrorMessage(error));
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !isLoading && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                  action === "unban"
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                    : "border-rose-400/25 bg-rose-400/10 text-rose-300"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-base font-bold text-white">{title}</Dialog.Title>
                <Dialog.Description className="mt-1 text-xs leading-relaxed text-slate-400">
                  {action === "unban"
                    ? `Lift the current account restriction for ${userName}.`
                    : action === "suspend"
                      ? `Temporarily block ${userName} from the app. Active sessions and sockets will be disconnected.`
                      : `Permanently block ${userName} from the app until an administrator unbans the account.`}
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close dialog"
              className="rounded-lg p-1 text-slate-400 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
            {action === "suspend" && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300">Suspension duration</span>
                <div className="flex flex-wrap gap-2">
                  {presets.map((days) => (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={durationDays === days}
                      onClick={() => updateDuration(days)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        durationDays === days
                          ? "border-[#6DF8FB]/50 bg-[#6DF8FB]/10 text-[#9dfbfc]"
                          : "border-[#362168] bg-[#130538] text-slate-300 hover:text-white"
                      }`}
                    >
                      {days} {days === 1 ? "day" : "days"}
                    </button>
                  ))}
                </div>
                <label className="block space-y-1.5">
                  <span className="text-[11px] text-slate-400">Custom duration (1–365 days)</span>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    step={1}
                    value={durationDays}
                    onChange={(event) => updateDuration(Number(event.target.value))}
                    className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] px-3 text-sm text-white outline-none focus:border-[#6DF8FB]/60"
                  />
                </label>
                {endsAt && isDurationValid ? (
                  <p className="rounded-lg border border-amber-400/15 bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-200">
                    This suspension is scheduled to end on{" "}
                    <strong>{formatUserDate(endsAt, true)}</strong>.
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-500">Choose a duration to preview the end date.</p>
                )}
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">
                Reason{" "}
                <span className="font-normal text-slate-500">
                  ({reasonRequired ? "required, 3–500 characters" : "optional, max 500 characters"})
                </span>
              </span>
              <textarea
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value.slice(0, 500));
                  setReasonError(undefined);
                  setRequestError(undefined);
                }}
                rows={4}
                maxLength={500}
                aria-invalid={Boolean(reasonError)}
                className="w-full resize-y rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm text-white outline-none focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60"
                placeholder={action === "unban" ? "Optional appeal or review note" : "Document the policy reason"}
              />
              <span className="flex justify-between text-[10px] text-slate-500">
                {reasonError ? <span className="text-rose-300">{reasonError}</span> : <span />}
                <span>{reason.length}/500</span>
              </span>
            </label>

            {requestError && !reasonError && (
              <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200">
                {requestError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#362168] pt-4">
              <button
                type="button"
                disabled={isLoading}
                onClick={onClose}
                className="rounded-lg border border-[#362168] bg-[#2A1A50] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !isReasonValid || !isDurationValid}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  action === "unban" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                }`}
              >
                {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {confirmLabel}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
