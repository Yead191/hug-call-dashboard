import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CalendarDays,
  Check,
  Clock3,
  Download,
  LoaderCircle,
  Mail,
  MapPin,
  Play,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  HostApplication,
  HostApplicationStatus,
  useDeleteHostApplicationMutation,
  useGetHostApplicationsQuery,
  useReviewHostApplicationMutation,
} from "@/api/hostVerificationApi";
import { useGetDashboardPendingActionsQuery } from "@/api/dashboardApi";
import { normalizeApiError } from "@/api/apiError";
import { APP_CONFIG } from "@/config/app.config";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { PermissionGate } from "@/components/common/PermissionGate";
import { useDebounce } from "@/hooks/useDebounce";
import { getUserProfileImageUrl, formatUserDate } from "@/features/users/utils";

type StatusTab = "all" | HostApplicationStatus;
type ActionTarget = {
  applicant: HostApplication;
  action: "approve" | "reject" | "delete";
};

const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "all", label: "All applications" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function getAge(dateOfBirth?: string | null): number | null {
  if (!dateOfBirth) return null;
  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
}

function getLocation(applicant: HostApplication): string {
  if (applicant.location?.trim()) return applicant.location;
  return [applicant.city, applicant.country].filter(Boolean).join(", ") || "Location not provided";
}

function getVerificationMediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }

  const baseUrl =
    APP_CONFIG.assetUrl || APP_CONFIG.apiUrl.replace(/\/api\/v1\/?$/i, "");
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function statusStyle(status: HostApplicationStatus): string {
  if (status === "pending") return "border-amber-300/20 bg-amber-300/10 text-amber-200";
  if (status === "approved") return "border-emerald-300/20 bg-emerald-300/10 text-emerald-200";
  return "border-rose-300/20 bg-rose-300/10 text-rose-200";
}

export const HostVerificationPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const notificationUserId = searchParams.get("user") ?? "";
  const [selectedTab, setSelectedTab] = useState<StatusTab>("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [actionTarget, setActionTarget] = useState<ActionTarget | null>(null);
  const [videoTarget, setVideoTarget] = useState<HostApplication | null>(null);
  const activeTab = notificationUserId ? "pending" : selectedTab;
  const activeSearch = notificationUserId || search;
  const debouncedSearch = useDebounce(activeSearch.trim(), 350);

  const query = useGetHostApplicationsQuery({
    status: activeTab === "all" ? undefined : activeTab,
    searchTerm: debouncedSearch || undefined,
    page,
    limit,
  });
  const pendingActionsQuery = useGetDashboardPendingActionsQuery();
  const [reviewApplication, reviewState] = useReviewHostApplicationMutation();
  const [deleteApplication, deleteState] = useDeleteHostApplicationMutation();
  const response = query.currentData;
  const applicants = response?.data ?? [];
  const pendingCount =
    pendingActionsQuery.currentData?.data.items.find((item) => item.key === "hostVerification")
      ?.count ?? null;
  const pagination = useMemo(
    () => ({
      page: response?.pagination.page ?? page,
      limit: response?.pagination.limit ?? limit,
      total: response?.pagination.total ?? 0,
      totalPages: response?.pagination.totalPage ?? 1,
    }),
    [limit, page, response]
  );
  const isActionLoading = reviewState.isLoading || deleteState.isLoading;

  const refresh = () => {
    void query.refetch();
    void pendingActionsQuery.refetch();
  };

  const handleAction = async () => {
    if (!actionTarget) return;
    const { applicant, action } = actionTarget;

    try {
      if (action === "delete") {
        const result = await deleteApplication(applicant._id).unwrap();
        toast.success(result.message || "Host application deleted.");
      } else {
        const hostStatus = action === "approve" ? "approved" : "rejected";
        const result = await reviewApplication({
          userId: applicant._id,
          hostStatus,
        }).unwrap();
        toast.success(
          result.message ||
            (hostStatus === "approved"
              ? "User approved as host."
              : "Host verification rejected.")
        );
      }

      setActionTarget(null);
      if (applicants.length === 1 && page > 1) setPage((current) => current - 1);
    } catch (error) {
      const normalized = normalizeApiError(error);
      toast.error(normalized.message);

      if (
        normalized.status === 400 ||
        normalized.status === 404 ||
        normalized.status === 409 ||
        normalized.errorType === "HOST_APPLICATION_NOT_PENDING" ||
        normalized.errorType === "HOST_APPLICATION_CHANGED" ||
        normalized.errorType === "HOST_APPLICATION_NOT_FOUND" ||
        normalized.errorType === "HOST_APPLICATION_APPROVED"
      ) {
        setActionTarget(null);
        void query.refetch();
        void pendingActionsQuery.refetch();
      }
    }
  };

  const dialogCopy = actionTarget
    ? {
        approve: {
          title: "Approve host application?",
          description: `${actionTarget.applicant.name} will become a host. They will need to sign in again to receive a HOST session.`,
          confirmLabel: "Approve application",
          isDestructive: false,
        },
        reject: {
          title: "Reject host application?",
          description: `${actionTarget.applicant.name} will be notified that their application was rejected.`,
          confirmLabel: "Reject application",
          isDestructive: true,
        },
        delete: {
          title: "Delete this application?",
          description: `The account for ${actionTarget.applicant.name} will remain a USER and can apply again. No notification will be sent.`,
          confirmLabel: "Delete application",
          isDestructive: true,
        },
      }[actionTarget.action]
    : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium text-slate-500">
            Membership <span className="px-1 text-slate-700">/</span>{" "}
            <span className="text-slate-300">Host verification</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">Host verification</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Review user applications and approve, reject, or remove an application.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={query.isFetching || pendingActionsQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#362168] bg-[#1F1142] px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${query.isFetching || pendingActionsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </header>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Application status">
            {STATUS_TABS.map((tab) => {
              const isSelected = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  id={`host-verification-tab-${tab.value}`}
                  role="tab"
                  aria-controls="host-applications-panel"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (notificationUserId) {
                      const nextParams = new URLSearchParams(searchParams);
                      nextParams.delete("user");
                      setSearchParams(nextParams, { replace: true });
                    }
                    setSelectedTab(tab.value);
                    setPage(1);
                  }}
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-[#6DF8FB]/30 bg-[#6DF8FB]/10 text-[#6DF8FB]"
                      : "border-transparent text-slate-400 hover:border-[#362168] hover:bg-[#2A1A50] hover:text-white"
                  }`}
                >
                  {tab.label}
                  {tab.value === "pending" && pendingCount !== null && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        isSelected ? "bg-[#6DF8FB]/15 text-[#6DF8FB]" : "bg-[#2A1A50] text-slate-300"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <label className="relative block w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={activeSearch}
              onChange={(event) => {
                if (notificationUserId) {
                  const nextParams = new URLSearchParams(searchParams);
                  nextParams.delete("user");
                  setSearchParams(nextParams, { replace: true });
                }
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, email or phone"
              aria-label="Search host applications"
              className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-10 pr-3.5 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
            />
          </label>
        </div>
        <div className="mt-4 flex items-center gap-2 border-t border-[#362168]/70 pt-3 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#6DF8FB]/70" />
          <span>
            Approving changes the account role to HOST. Approved applications cannot be deleted.
          </span>
        </div>
      </section>

      {query.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">
          <span>
            {response ? "Could not refresh host applications" : "Could not load host applications"}:{" "}
            {normalizeApiError(query.error).message}
          </span>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {query.isLoading && !response ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading host applications…
          </span>
        </div>
      ) : !query.isError || response ? (
        <section
          id="host-applications-panel"
          role="tabpanel"
          aria-labelledby={`host-verification-tab-${activeTab}`}
          className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]"
        >
          {applicants.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-[#6DF8FB]/15 bg-[#6DF8FB]/[0.06] text-[#6DF8FB]">
                <UserCheck className="h-5 w-5" />
              </div>
              <h2 className="text-sm font-semibold text-white">
                {search.trim() ? "No matching applications" : "No applications in this view"}
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                {search.trim()
                  ? "Try another name, email, or phone number."
                  : "New host applications will appear here when users apply from the app."}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px] table-fixed text-left">
                  <thead className="border-b border-[#362168] bg-[#1A0D38]">
                    <tr className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="w-[175px] px-3 py-3.5">Applicant</th>
                      <th className="w-[200px] px-3 py-3.5">Contact</th>
                      <th className="w-[75px] px-3 py-3.5">Age</th>
                      <th className="w-[150px] px-3 py-3.5">Location</th>
                      <th className="w-[165px] px-3 py-3.5">Applied</th>
                      <th className="w-[100px] px-3 py-3.5">Status</th>
                      <th className="w-[245px] px-3 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#362168]/70">
                    {applicants.map((applicant) => {
                      const imageUrl = getUserProfileImageUrl(applicant.profile);
                      const age = getAge(applicant.dateOfBirth);
                      return (
                        <tr key={applicant._id} className="transition-colors hover:bg-white/[0.02]">
                          <td className="px-3 py-4">
                            <div className="flex items-center gap-3">
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt=""
                                  className="h-10 w-10 shrink-0 rounded-full border border-[#362168] object-cover"
                                />
                              ) : (
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#362168] bg-[#2A1A50] text-slate-400">
                                  <UserRound className="h-4 w-4" />
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-white">
                                  {applicant.name}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-4">
                            <div className="space-y-1.5">
                              <p className="flex items-center gap-2 text-[11px] text-slate-300">
                                <Mail className="h-3 w-3 shrink-0 text-slate-500" />
                                <span className="max-w-48 truncate">{applicant.email}</span>
                              </p>
                              {applicant.contact && (
                                <p className="flex items-center gap-2 text-[11px] text-slate-500">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  {applicant.contact}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-4 text-xs text-slate-300">
                            {age === null ? "—" : `${age} years`}
                          </td>
                          <td className="px-3 py-4">
                            <span className="flex max-w-44 items-center gap-1.5 text-[11px] text-slate-300">
                              <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
                              <span className="truncate">{getLocation(applicant)}</span>
                            </span>
                          </td>
                          <td className="px-3 py-4">
                            <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-slate-400">
                              <CalendarDays className="h-3 w-3 text-slate-500" />
                              {formatUserDate(applicant.hostAppliedAt, true)}
                            </span>
                          </td>
                          <td className="px-3 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyle(applicant.hostStatus)}`}
                            >
                              {applicant.hostStatus === "pending" && (
                                <Clock3 className="h-3 w-3" />
                              )}
                              {applicant.hostStatus === "approved" && <Check className="h-3 w-3" />}
                              {applicant.hostStatus === "rejected" && <X className="h-3 w-3" />}
                              {applicant.hostStatus}
                            </span>
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setVideoTarget(applicant)}
                                aria-label={`Watch ${applicant.name}'s face verification video`}
                                title="Watch face verification video"
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#6DF8FB]/20 bg-[#6DF8FB]/[0.05] px-2 text-[10px] font-semibold text-[#9dfbfc] transition-colors hover:bg-[#6DF8FB]/10"
                              >
                                <Play className="h-3 w-3" />
                                <span>Watch video</span>
                              </button>
                              {applicant.hostStatus === "pending" ? (
                                <PermissionGate permission="verification:review">
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setActionTarget({ applicant, action: "approve" })}
                                      disabled={isActionLoading}
                                      aria-label={`Approve ${applicant.name}'s application`}
                                      title="Approve application"
                                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-300/15 bg-emerald-300/[0.06] px-2 text-[10px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-300/10 disabled:opacity-50"
                                    >
                                      <Check className="h-3 w-3" />
                                      <span className="hidden 2xl:inline">Approve</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActionTarget({ applicant, action: "reject" })}
                                      disabled={isActionLoading}
                                      aria-label={`Reject ${applicant.name}'s application`}
                                      title="Reject application"
                                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-300/15 bg-rose-300/[0.04] px-2 text-[10px] font-semibold text-rose-200 transition-colors hover:bg-rose-300/10 disabled:opacity-50"
                                    >
                                      <X className="h-3 w-3" />
                                      <span className="hidden 2xl:inline">Reject</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActionTarget({ applicant, action: "delete" })}
                                      disabled={isActionLoading}
                                      aria-label={`Delete ${applicant.name}'s application`}
                                      title="Delete application"
                                      className="grid h-8 w-8 place-items-center rounded-lg border border-[#362168] text-slate-500 transition-colors hover:border-rose-300/20 hover:bg-rose-300/[0.06] hover:text-rose-200 disabled:opacity-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                </PermissionGate>
                              ) : applicant.hostStatus === "rejected" ? (
                                <PermissionGate permission="verification:review">
                                  <button
                                    type="button"
                                    onClick={() => setActionTarget({ applicant, action: "delete" })}
                                    disabled={isActionLoading}
                                    aria-label={`Delete ${applicant.name}'s application`}
                                    title="Delete application"
                                    className="grid h-8 w-8 place-items-center rounded-lg border border-[#362168] text-slate-500 transition-colors hover:border-rose-300/20 hover:bg-rose-300/[0.06] hover:text-rose-200 disabled:opacity-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </PermissionGate>
                              ) : (
                                <span className="text-[10px] text-slate-600">No actions</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <DataTablePagination
                meta={pagination}
                onPageChange={setPage}
                onLimitChange={(nextLimit) => {
                  if (PAGE_SIZE_OPTIONS.includes(nextLimit)) {
                    setLimit(nextLimit);
                    setPage(1);
                  }
                }}
                disabled={query.isFetching}
              />
            </>
          )}
        </section>
      ) : null}

      <Dialog.Root open={Boolean(videoTarget)} onOpenChange={(open) => !open && setVideoTarget(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] max-h-[92vh] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-base font-bold text-white">
                  Face verification video
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-slate-400">
                  Review the video and compare it with the applicant profile photo.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close video preview"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#2A1A50] hover:text-white"
              >
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            {videoTarget && (
              <div className="mt-5 grid gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
                <div className="space-y-2">
                  {getVerificationMediaUrl(videoTarget.profile) ? (
                    <img
                      src={getVerificationMediaUrl(videoTarget.profile)}
                      alt={`${videoTarget.name} profile`}
                      className="aspect-square w-full rounded-xl border border-[#362168] object-cover"
                    />
                  ) : (
                    <div className="grid aspect-square w-full place-items-center rounded-xl border border-[#362168] bg-[#130538] text-slate-500">
                      <UserRound className="h-8 w-8" />
                    </div>
                  )}
                  <p className="truncate text-xs font-semibold text-white">{videoTarget.name}</p>
                  <p className="truncate text-[10px] text-slate-400">{videoTarget.email}</p>
                </div>
                <div className="min-w-0">
                  {videoTarget.faceVerificationVideo ? (
                    <>
                      <video
                        src={getVerificationMediaUrl(videoTarget.faceVerificationVideo)}
                        controls
                        playsInline
                        preload="metadata"
                        className="max-h-[480px] w-full rounded-xl bg-black object-contain"
                      />
                      <a
                        href={getVerificationMediaUrl(videoTarget.faceVerificationVideo)}
                        download
                        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#362168] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#6DF8FB]/40 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download video
                      </a>
                    </>
                  ) : (
                    <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-[#362168] bg-[#130538]/60 px-5 text-center text-sm text-slate-400">
                      No video (applied before this update)
                    </div>
                  )}
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {actionTarget && dialogCopy && (
        <ConfirmDialog
          isOpen
          onClose={() => {
            if (!isActionLoading) setActionTarget(null);
          }}
          onConfirm={handleAction}
          title={dialogCopy.title}
          description={dialogCopy.description}
          confirmLabel={dialogCopy.confirmLabel}
          isDestructive={dialogCopy.isDestructive}
          isLoading={isActionLoading}
          icon={actionTarget.action === "approve" ? UserCheck : Trash2}
        />
      )}
    </div>
  );
};

export default HostVerificationPage;
