import type { AdminTask, AdminTaskInput, AdminTaskType, AdminTaskUpdate } from "./types/task.types";

export type AdminTaskStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export function getTaskUnitLabel(unit: AdminTask["unit"]): string {
  switch (unit) {
    case "SECONDS":
      return "Seconds";
    case "USERS":
      return "Users";
    case "TIMES":
      return "Times";
  }
}

export function getTaskTypeLabel(type: AdminTaskType): string {
  return type === "DAILY" ? "Daily" : "One-time";
}

export function filterAdminTasks(
  tasks: AdminTask[],
  search: string,
  type: AdminTaskType | "ALL",
  status: AdminTaskStatusFilter
): AdminTask[] {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  return tasks.filter((task) => {
    if (type !== "ALL" && task.type !== type) return false;
    if (status === "ACTIVE" && !task.isActive) return false;
    if (status === "INACTIVE" && task.isActive) return false;
    if (!normalizedSearch) return true;
    return [task.title, task.eventLabel, task.description ?? ""].some((value) =>
      value.toLocaleLowerCase().includes(normalizedSearch)
    );
  }).sort((left, right) => left.order - right.order);
}

export function getAdminTaskPatch(
  task: AdminTask,
  input: AdminTaskInput
): AdminTaskUpdate {
  const changes: AdminTaskUpdate = {};
  if (task.type !== input.type) changes.type = input.type;
  if (task.title !== input.title) changes.title = input.title;
  if ((task.description ?? "") !== (input.description ?? "")) {
    changes.description = input.description ?? "";
  }
  if (task.event !== input.event) changes.event = input.event;
  if (task.target !== input.target) changes.target = input.target;
  if (task.rewardAmount !== input.rewardAmount) changes.rewardAmount = input.rewardAmount;
  if (task.isActive !== input.isActive) changes.isActive = input.isActive;
  if (task.order !== input.order) changes.order = input.order;
  return changes;
}
