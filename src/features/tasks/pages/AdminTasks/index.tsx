import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Coins,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  useCreateAdminTaskMutation,
  useDeleteAdminTaskMutation,
  useGetAdminTaskEventsQuery,
  useGetAdminTasksQuery,
  useUpdateAdminTaskMutation,
} from "@/api/tasksApi";
import { normalizeApiError } from "@/api/apiError";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { TaskFormDialog } from "../../components/TaskFormDialog";
import { TasksTable } from "../../components/TasksTable";
import type { AdminTask, AdminTaskInput, AdminTaskType } from "../../types/task.types";
import { filterAdminTasks, getAdminTaskPatch, type AdminTaskStatusFilter } from "../../utils";

const numberFormat = new Intl.NumberFormat("en-US");
const EMPTY_TASKS: AdminTask[] = [];

const taskTypes: { value: AdminTaskType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All types" },
  { value: "DAILY", label: "Daily" },
  { value: "ONE_TIME", label: "One-time" },
];

const statusFilters: { value: AdminTaskStatusFilter; label: string }[] = [
  { value: "ALL", label: "All status" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

function MetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | null;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
      <div>
        <p className="text-[11px] font-medium text-slate-400">{label}</p>
        <p className="mt-2 text-2xl font-bold tabular-nums text-white">
          {value == null ? "—" : numberFormat.format(value)}
        </p>
      </div>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
    </div>
  );
}

export function AdminTasksPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<AdminTaskType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<AdminTaskStatusFilter>("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<AdminTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<AdminTask | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const tasksQuery = useGetAdminTasksQuery();
  const eventsQuery = useGetAdminTaskEventsQuery();
  const [createTask, createState] = useCreateAdminTaskMutation();
  const [updateTask, updateState] = useUpdateAdminTaskMutation();
  const [deleteTask, deleteState] = useDeleteAdminTaskMutation();

  const tasks = tasksQuery.currentData ?? EMPTY_TASKS;
  const events = eventsQuery.currentData ?? [];
  const filteredTasks = useMemo(
    () => filterAdminTasks(tasks, search, typeFilter, statusFilter),
    [tasks, search, typeFilter, statusFilter]
  );
  const activeCount = tasks.filter((task) => task.isActive).length;
  const totalClaims = tasks.reduce((sum, task) => sum + task.totalClaims, 0);
  const totalDiamondsGiven = tasks.reduce((sum, task) => sum + task.totalDiamondsGiven, 0);
  const hasTaskData = Boolean(tasksQuery.currentData) && !tasksQuery.isError;
  const isMutating = createState.isLoading || updateState.isLoading;
  const isEventCatalogReady = !eventsQuery.isLoading && !eventsQuery.isError;

  const openCreate = () => {
    setTaskToEdit(null);
    setIsCreateOpen(true);
  };

  const closeForm = () => {
    setTaskToEdit(null);
    setIsCreateOpen(false);
  };

  const handleSave = async (input: AdminTaskInput) => {
    try {
      if (taskToEdit) {
        const changes = getAdminTaskPatch(taskToEdit, input);
        if (!Object.keys(changes).length) {
          toast.info("No changes to save.");
          closeForm();
          return;
        }
        await updateTask({ id: taskToEdit._id, changes }).unwrap();
        toast.success("Task updated. Existing claims and rewards remain unchanged.");
      } else {
        await createTask(input).unwrap();
        toast.success("Task created successfully.");
      }
      closeForm();
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);
      if (normalized.errorType === "TASK_NOT_FOUND") {
        closeForm();
        void tasksQuery.refetch();
      } else if (normalized.errorType === "INVALID_TASK") {
        void eventsQuery.refetch();
      }
      throw error;
    }
  };

  const handleToggle = async (task: AdminTask) => {
    setTogglingId(task._id);
    try {
      await updateTask({ id: task._id, changes: { isActive: !task.isActive } }).unwrap();
      toast.success(task.isActive ? "Task deactivated and hidden from users." : "Task activated.");
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);
      if (normalized.errorType === "TASK_NOT_FOUND") void tasksQuery.refetch();
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!taskToDelete) return;
    try {
      await deleteTask(taskToDelete._id).unwrap();
      toast.success("Task deleted. Existing user claims and wallet history are preserved.");
      setTaskToDelete(null);
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);
      if (normalized.errorType === "TASK_NOT_FOUND") {
        setTaskToDelete(null);
        void tasksQuery.refetch();
      }
    }
  };

  const refresh = () => {
    void tasksQuery.refetch();
    void eventsQuery.refetch();
  };

  const listError = tasksQuery.error
    ? normalizeApiError(tasksQuery.error).message
    : undefined;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Dashboard <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Engagement</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white">Tasks</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 px-2.5 py-1 text-[10px] font-bold text-[#9dfbfc]">
              <Sparkles className="h-3 w-3" />
              USER REWARDS
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Configure the actions users complete, their targets, and the diamond rewards they earn.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={tasksQuery.isFetching || eventsQuery.isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#362168] bg-[#1F1142] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${tasksQuery.isFetching || eventsQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            disabled={!isEventCatalogReady}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] shadow-[0_0_16px_rgba(109,248,251,0.18)] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New task
          </button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total tasks" value={hasTaskData ? tasks.length : null} icon={ClipboardList} tone="bg-[#6DF8FB]/10 text-[#6DF8FB]" />
        <MetricCard label="Active tasks" value={hasTaskData ? activeCount : null} icon={CheckCircle2} tone="bg-emerald-400/10 text-emerald-300" />
        <MetricCard label="Total claims" value={hasTaskData ? totalClaims : null} icon={Activity} tone="bg-violet-400/10 text-violet-300" />
        <MetricCard label="Diamonds given" value={hasTaskData ? totalDiamondsGiven : null} icon={Coins} tone="bg-amber-400/10 text-amber-200" />
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">Task catalog</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {tasks.length ? `${numberFormat.format(tasks.length)} tasks · ` : ""}
            Reward and target changes apply to future claims only.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-[#6DF8FB]/50"
              placeholder="Search title or event"
              aria-label="Search tasks"
            />
          </label>
          <div className="flex items-center gap-1 rounded-xl border border-[#362168] bg-[#130538] p-1" aria-label="Filter by task type">
            {taskTypes.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={typeFilter === value}
                onClick={() => setTypeFilter(value)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${typeFilter === value ? "bg-[#2A1A50] text-[#9dfbfc]" : "text-slate-400 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-[#362168] bg-[#130538] p-1" aria-label="Filter by task status">
            {statusFilters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={statusFilter === value}
                onClick={() => setStatusFilter(value)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${statusFilter === value ? "bg-[#2A1A50] text-[#9dfbfc]" : "text-slate-400 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {eventsQuery.isError && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-amber-100">
            Task actions could not be loaded. Create and edit are unavailable until the event catalog loads.
            {" "}{normalizeApiError(eventsQuery.error).message}
          </p>
          <button
            type="button"
            onClick={() => void eventsQuery.refetch()}
            disabled={eventsQuery.isFetching}
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-amber-200 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${eventsQuery.isFetching ? "animate-spin" : ""}`} />
            Retry
          </button>
        </div>
      )}

      {listError ? (
        <section role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-300/[0.05] p-8 text-center">
          <p className="text-sm font-semibold text-white">Tasks could not be loaded</p>
          <p className="mt-2 text-xs text-rose-100/80">{listError}</p>
          <button
            type="button"
            onClick={() => void tasksQuery.refetch()}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-rose-300/20 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-300/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </section>
      ) : tasksQuery.isLoading ? (
        <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-16 text-center text-xs text-slate-400">
          Loading task catalog…
        </div>
      ) : filteredTasks.length ? (
        <TasksTable
          tasks={filteredTasks}
          togglingId={togglingId}
          onEdit={(task) => {
            setIsCreateOpen(false);
            setTaskToEdit(task);
          }}
          onDelete={setTaskToDelete}
          onToggle={(task) => void handleToggle(task)}
        />
      ) : (
        <section className="rounded-2xl border border-dashed border-[#362168] bg-[#1F1142]/70 px-5 py-16 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-[#362168] bg-[#130538] text-slate-400">
            <ClipboardList className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-200">
            {tasks.length ? "No tasks match these filters" : "No tasks configured yet"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {tasks.length
              ? "Try a different search, type, or status."
              : "Create a task to define an action and reward for your users."}
          </p>
          {!tasks.length && (
            <button
              type="button"
              onClick={openCreate}
              disabled={!isEventCatalogReady}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl bg-[#6DF8FB] px-3.5 text-xs font-bold text-[#130538] hover:bg-[#8dfbfc] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Create first task
            </button>
          )}
        </section>
      )}

      <TaskFormDialog
        isOpen={isCreateOpen || Boolean(taskToEdit)}
        task={taskToEdit}
        events={events}
        isLoading={isMutating}
        onClose={closeForm}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDelete}
        title="Delete task?"
        description={
          taskToDelete
            ? `“${taskToDelete.title}” will be removed from the task catalog. Existing user claims and wallet history will remain intact.`
            : "This task will be removed from the catalog."
        }
        confirmLabel="Delete task"
        isDestructive
        isLoading={deleteState.isLoading}
      />
    </div>
  );
}

export default AdminTasksPage;
