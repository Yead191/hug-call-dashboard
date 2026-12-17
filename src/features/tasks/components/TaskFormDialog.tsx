import { useState } from "react";
import type { FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ClipboardList, LoaderCircle, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizeApiError } from "@/api/apiError";
import type { AdminTask, AdminTaskEvent, AdminTaskInput, AdminTaskType } from "../types/task.types";
import { getTaskUnitLabel } from "../utils";

interface TaskFormDialogProps {
  isOpen: boolean;
  task: AdminTask | null;
  events: AdminTaskEvent[];
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (input: AdminTaskInput) => Promise<void>;
}

interface TaskFormErrors {
  title?: string;
  event?: string;
  target?: string;
  rewardAmount?: string;
  order?: string;
  form?: string;
}

const inputClass =
  "h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[#6DF8FB]/60 aria-[invalid=true]:border-rose-400/60 disabled:cursor-not-allowed disabled:opacity-60";

function getFieldError(error: unknown): TaskFormErrors {
  const normalized = normalizeApiError(error);
  const result: TaskFormErrors = {};
  const fieldNames: Record<string, keyof Omit<TaskFormErrors, "form">> = {
    title: "title",
    event: "event",
    target: "target",
    rewardAmount: "rewardAmount",
    order: "order",
  };
  for (const [path, messages] of Object.entries(normalized.fieldErrors ?? {})) {
    const field = path.split(/[.[\]]+/).filter(Boolean).pop();
    const formField = field ? fieldNames[field] : undefined;
    if (formField && messages[0]) {
      result[formField] = messages[0];
    }
  }
  if (!Object.keys(result).length) result.form = normalized.message;
  return result;
}

function TaskEditorForm({
  task,
  events,
  isLoading,
  onClose,
  onSubmit,
}: Omit<TaskFormDialogProps, "isOpen">) {
  const [type, setType] = useState<AdminTaskType>(task?.type ?? "DAILY");
  const initialEvent = task?.event ?? events.find((item) => item.types.includes(type))?.event ?? "";
  const [event, setEvent] = useState(initialEvent);
  const initialDefinition = events.find((item) => item.event === initialEvent);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [target, setTarget] = useState(String(task?.target ?? initialDefinition?.fixedTarget ?? 1));
  const [rewardAmount, setRewardAmount] = useState(String(task?.rewardAmount ?? ""));
  const [isActive, setIsActive] = useState(task?.isActive ?? true);
  const [order, setOrder] = useState(String(task?.order ?? 0));
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableEvents = events.filter((item) => item.types.includes(type));
  const selectedEvent = events.find((item) => item.event === event);
  const targetValue = Number(target);
  const rewardValue = Number(rewardAmount);
  const orderValue = Number(order);
  const isEdit = Boolean(task);

  const selectType = (nextType: AdminTaskType) => {
    const nextEvents = events.filter((item) => item.types.includes(nextType));
    const nextEvent =
      nextEvents.find((item) => item.event === event) ??
      nextEvents[0];
    setType(nextType);
    setEvent(nextEvent?.event ?? "");
    if (nextEvent?.fixedTarget != null) setTarget(String(nextEvent.fixedTarget));
    setErrors({});
  };

  const selectEvent = (nextEvent: string) => {
    setEvent(nextEvent);
    const definition = events.find((item) => item.event === nextEvent);
    if (definition?.fixedTarget != null) setTarget(String(definition.fixedTarget));
    setErrors({});
  };

  const submit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    const nextErrors: TaskFormErrors = {};
    if (!title.trim()) nextErrors.title = "Enter a task title.";
    if (!selectedEvent || !selectedEvent.types.includes(type)) {
      nextErrors.event = "Choose an event that supports this task type.";
    }
    if (!Number.isInteger(targetValue) || targetValue < 1) {
      nextErrors.target = "Target must be a whole number of at least 1.";
    } else if (selectedEvent?.fixedTarget != null && targetValue !== selectedEvent.fixedTarget) {
      nextErrors.target = `This event has a fixed target of ${selectedEvent.fixedTarget}.`;
    }
    if (!Number.isInteger(rewardValue) || rewardValue < 1) {
      nextErrors.rewardAmount = "Reward must be at least 1 diamond.";
    }
    if (order.trim() === "" || !Number.isInteger(orderValue) || orderValue < 0) {
      nextErrors.order = "Order must be a whole number of 0 or greater.";
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit({
        type,
        title: title.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
        event,
        target: targetValue,
        rewardAmount: rewardValue,
        isActive,
        order: orderValue,
      });
    } catch (error) {
      setErrors(getFieldError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const locked = isLoading || isSubmitting;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !locked && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#362168] pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#6DF8FB]/25 bg-[#6DF8FB]/10 text-[#6DF8FB]">
                <ClipboardList className="h-5 w-5" />
              </span>
              <div>
                <Dialog.Title className="text-lg font-bold text-white">
                  {isEdit ? "Edit task" : "Create task"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Define the user action, target, and diamond reward.
                </Dialog.Description>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={locked}
              aria-label="Close task dialog"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={(formEvent) => void submit(formEvent)} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Task type</span>
                <Select
                  value={type}
                  onValueChange={(value) => {
                    if (value === "DAILY" || value === "ONE_TIME") selectType(value);
                  }}
                  disabled={locked}
                >
                  <SelectTrigger className="h-11 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="ONE_TIME">One-time</SelectItem>
                  </SelectContent>
                </Select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">User action</span>
                <Select value={event} onValueChange={selectEvent} disabled={locked || !availableEvents.length}>
                  <SelectTrigger className="h-11 text-sm" aria-invalid={Boolean(errors.event)}>
                    <SelectValue placeholder="Choose an action" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableEvents.map((item) => (
                      <SelectItem key={item.event} value={item.event}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.event ? (
                  <span className="block text-[11px] text-rose-300">{errors.event}</span>
                ) : selectedEvent?.description ? (
                  <span className="block text-[11px] leading-relaxed text-slate-500">
                    {selectedEvent.description}
                  </span>
                ) : !availableEvents.length ? (
                  <span className="block text-[11px] text-amber-200">
                    No event is currently available for this type.
                  </span>
                ) : null}
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Task title</span>
              <input
                value={title}
                onChange={(change) => setTitle(change.target.value)}
                className={inputClass}
                placeholder="e.g. Follow 5 new users"
                aria-invalid={Boolean(errors.title)}
                disabled={locked}
              />
              {errors.title && <span className="block text-[11px] text-rose-300">{errors.title}</span>}
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Description <span className="font-normal text-slate-500">· Optional</span></span>
              <textarea
                value={description}
                onChange={(change) => setDescription(change.target.value)}
                rows={3}
                className="w-full resize-y rounded-xl border border-[#362168] bg-[#130538] px-3.5 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[#6DF8FB]/60 disabled:opacity-60"
                placeholder="Add brief guidance for users"
                disabled={locked}
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">
                  Target <span className="text-slate-500">· {selectedEvent ? getTaskUnitLabel(selectedEvent.unit) : "Units"}</span>
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={target}
                  onChange={(change) => setTarget(change.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.target)}
                  disabled={locked || selectedEvent?.fixedTarget != null}
                />
                {selectedEvent?.unit === "SECONDS" && (
                  <span className="block text-[10px] text-slate-500">Target is stored in seconds (3,600 = 1 hour).</span>
                )}
                {errors.target && <span className="block text-[11px] text-rose-300">{errors.target}</span>}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Reward <span className="text-slate-500">· Diamonds</span></span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={rewardAmount}
                  onChange={(change) => setRewardAmount(change.target.value)}
                  className={inputClass}
                  placeholder="100"
                  aria-invalid={Boolean(errors.rewardAmount)}
                  disabled={locked}
                />
                {errors.rewardAmount && <span className="block text-[11px] text-rose-300">{errors.rewardAmount}</span>}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-300">Display order</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={order}
                  onChange={(change) => setOrder(change.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.order)}
                  disabled={locked}
                />
                {errors.order && <span className="block text-[11px] text-rose-300">{errors.order}</span>}
              </label>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((value) => !value)}
              disabled={locked}
              className="flex w-full items-center justify-between rounded-xl border border-[#362168] bg-[#130538]/70 px-4 py-3 text-left disabled:opacity-60"
            >
              <span>
                <span className="block text-xs font-semibold text-white">Visible to users</span>
                <span className="mt-1 block text-[11px] text-slate-500">
                  Inactive tasks are hidden and cannot be claimed.
                </span>
              </span>
              <span className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${isActive ? "bg-emerald-500" : "bg-slate-600"}`}>
                <span className={`h-5 w-5 rounded-full bg-white transition-transform ${isActive ? "translate-x-5" : "translate-x-0"}`} />
              </span>
            </button>

            {errors.form && (
              <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-3.5 py-3 text-xs text-rose-200">
                {errors.form}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-[#362168] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={locked}
                className="rounded-xl border border-[#362168] bg-[#2A1A50] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={locked || !availableEvents.length}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-5 py-2.5 text-xs font-bold text-[#130538] shadow-[0_0_16px_rgba(109,248,251,0.16)] hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locked && <LoaderCircle className="h-4 w-4 animate-spin" />}
                {isEdit ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function TaskFormDialog(props: TaskFormDialogProps) {
  if (!props.isOpen) return null;
  return (
    <TaskEditorForm
      key={props.task?._id ?? "new-task"}
      task={props.task}
      events={props.events}
      isLoading={props.isLoading}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  );
}
