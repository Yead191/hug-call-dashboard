import {
  AgencyAccountStatus,
  HostAccountStatus,
  VerificationStatus,
} from "../types";

export interface StatusBadgeConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const AGENCY_ACCOUNT_STATUS_CONFIG: Record<AgencyAccountStatus, StatusBadgeConfig> = {
  active: {
    label: "Active",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-400",
  },
  pending: {
    label: "Pending Review",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  suspended: {
    label: "Suspended",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-400",
  },
  banned: {
    label: "Banned",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
  },
};

export const HOST_ACCOUNT_STATUS_CONFIG: Record<HostAccountStatus, StatusBadgeConfig> = {
  active: {
    label: "Active",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-400",
  },
  inactive: {
    label: "Inactive",
    badgeClass: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    dotClass: "bg-slate-400",
  },
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  suspended: {
    label: "Suspended",
    badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    dotClass: "bg-orange-400",
  },
  banned: {
    label: "Banned",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
  },
};

export const VERIFICATION_STATUS_CONFIG: Record<VerificationStatus, StatusBadgeConfig> = {
  approved: {
    label: "Verified",
    badgeClass: "bg-[#6DF8FB]/15 text-[#6DF8FB] border-[#6DF8FB]/30",
    dotClass: "bg-[#6DF8FB]",
  },
  pending: {
    label: "Pending Verification",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  rejected: {
    label: "Verification Rejected",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dotClass: "bg-rose-400",
  },
  resubmission_required: {
    label: "Resubmission Required",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    dotClass: "bg-purple-400",
  },
  not_submitted: {
    label: "Not Submitted",
    badgeClass: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    dotClass: "bg-slate-500",
  },
};
