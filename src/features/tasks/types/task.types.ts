export type AdminTaskType = "DAILY" | "ONE_TIME";
export type AdminTaskUnit = "SECONDS" | "USERS" | "TIMES";

export interface AdminTaskEvent {
  event: string;
  label: string;
  unit: AdminTaskUnit;
  types: AdminTaskType[];
  fixedTarget: number | null;
  description: string;
}

export interface AdminTask {
  _id: string;
  type: AdminTaskType;
  title: string;
  description: string | null;
  event: string;
  eventLabel: string;
  unit: AdminTaskUnit;
  target: number;
  rewardAmount: number;
  isActive: boolean;
  order: number;
  totalClaims: number;
  totalDiamondsGiven: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTaskInput {
  type: AdminTaskType;
  title: string;
  description?: string;
  event: string;
  target: number;
  rewardAmount: number;
  isActive: boolean;
  order: number;
}

export type AdminTaskUpdate = Partial<AdminTaskInput>;
