import { describe, expect, it } from "vitest";
import type { AdminTask, AdminTaskInput } from "./types/task.types";
import { filterAdminTasks, getAdminTaskPatch, getTaskUnitLabel } from "./utils";

const task: AdminTask = {
  _id: "task-1",
  type: "DAILY",
  title: "Follow 5 users",
  description: null,
  event: "FOLLOW",
  eventLabel: "Follow users",
  unit: "USERS",
  target: 5,
  rewardAmount: 100,
  isActive: true,
  order: 1,
  totalClaims: 3,
  totalDiamondsGiven: 300,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const input: AdminTaskInput = {
  type: "DAILY",
  title: "Follow 5 users",
  event: "FOLLOW",
  target: 5,
  rewardAmount: 100,
  isActive: true,
  order: 1,
};

describe("admin task helpers", () => {
  it("builds an edit patch containing only changed fields", () => {
    expect(getAdminTaskPatch(task, { ...input, rewardAmount: 150 })).toEqual({
      rewardAmount: 150,
    });
    expect(getAdminTaskPatch(task, input)).toEqual({});
  });

  it("filters tasks by type, active state, and searchable text", () => {
    expect(filterAdminTasks([task], "follow", "DAILY", "ACTIVE")).toEqual([task]);
    expect(filterAdminTasks([task], "missing", "ALL", "ALL")).toEqual([]);
    expect(filterAdminTasks([task], "", "ONE_TIME", "ALL")).toEqual([]);
  });

  it("uses explicit backend units in the target display", () => {
    expect(getTaskUnitLabel("SECONDS")).toBe("Seconds");
    expect(getTaskUnitLabel("USERS")).toBe("Users");
    expect(getTaskUnitLabel("TIMES")).toBe("Times");
  });
});
