import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing, ImagePlus, LoaderCircle, RefreshCw, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useGetPushCampaignsQuery, useSendPushMutation } from "@/api/pushApi";
import type { PushRole, PushStatus } from "@/api/pushApi";
import { normalizeApiError } from "@/api/apiError";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTES } from "@/routes/routePaths";

const HISTORY_LIMIT = 10;
const roles: { value: PushRole; label: string; detail: string }[] = [
  { value: "USER", label: "Users", detail: "Community members" },
  { value: "HOST", label: "Hosts", detail: "Creator accounts" },
  { value: "AGENCY", label: "Agencies", detail: "Agency accounts" },
];
const statuses: PushStatus[] = ["QUEUED", "SENDING", "COMPLETED", "FAILED"];

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function statusClass(status: PushStatus): string {
  switch (status) {
    case "QUEUED":
      return "border-slate-400/20 bg-slate-400/10 text-slate-300";
    case "SENDING":
      return "border-sky-400/20 bg-sky-400/10 text-sky-200";
    case "COMPLETED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-200";
    case "FAILED":
      return "border-rose-400/20 bg-rose-400/10 text-rose-200";
  }
}

export function PushCampaignListPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetRoles, setTargetRoles] = useState<PushRole[]>([]);
  const [image, setImage] = useState<File>();
  const [imagePreview, setImagePreview] = useState<string>();
  const [showSendConfirmation, setShowSendConfirmation] = useState(false);
  const [historyStatus, setHistoryStatus] = useState<PushStatus | "all">("all");
  const [historyPage, setHistoryPage] = useState(1);
  const [sendPush, sendState] = useSendPushMutation();
  const campaignsQuery = useGetPushCampaignsQuery({
    page: historyPage,
    limit: HISTORY_LIMIT,
    ...(historyStatus === "all" ? {} : { status: historyStatus }),
  });

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const cleanTitle = title.trim();
  const cleanDescription = description.trim();
  const formValid =
    cleanTitle.length >= 1 &&
    cleanTitle.length <= 100 &&
    cleanDescription.length >= 1 &&
    cleanDescription.length <= 500 &&
    targetRoles.length > 0;
  const audienceLabel = roles
    .filter((role) => targetRoles.includes(role.value))
    .map((role) => role.label)
    .join(" and ");

  const handleImageChange = (file?: File) => {
    if (file && !file.type.startsWith("image/")) {
      toast.error("Choose a valid image file.");
      return;
    }
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : undefined);
  };

  const toggleRole = (role: PushRole) => {
    setTargetRoles((current) =>
      current.includes(role) ? current.filter((value) => value !== role) : [...current, role]
    );
  };

  const submitCampaign = async () => {
    if (sendState.isLoading || !formValid) return;
    try {
      const campaign = await sendPush({
        title: cleanTitle,
        description: cleanDescription,
        targetRoles,
        ...(image ? { image } : {}),
      }).unwrap();
      toast.success("Push campaign queued.");
      setShowSendConfirmation(false);
      navigate(ROUTES.PUSH_CAMPAIGN_DETAILS(campaign._id));
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  const campaignError = campaignsQuery.error
    ? normalizeApiError(campaignsQuery.error).message
    : undefined;
  const pageCount = Math.max(1, campaignsQuery.currentData?.pagination.totalPage ?? 1);
  const displayedDescription =
    cleanDescription.length > 200 ? `${cleanDescription.slice(0, 200)}…` : cleanDescription;

  return (
    <div className="space-y-5">
      <header>
        <p className="mb-1 text-[11px] font-medium text-slate-500">
          Dashboard <span className="px-1 text-slate-700">/</span> Broadcasting
        </p>
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-[#6DF8FB]" />
          <h1 className="text-2xl font-bold tracking-tight text-white">Push Notifications</h1>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Compose a campaign and follow delivery progress across eligible app devices.
        </p>
      </header>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!formValid) return;
            setShowSendConfirmation(true);
          }}
          className="space-y-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Compose campaign</h2>
              <p className="mt-1 text-[11px] text-slate-500">The server queues delivery in the background.</p>
            </div>
            <Send className="h-4 w-4 text-[#6DF8FB]" />
          </div>

          <label className="block space-y-1.5">
            <span className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Title</span>
              <span className="font-normal tabular-nums text-slate-500">{title.length}/100</span>
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value.slice(0, 100))}
              maxLength={100}
              required
              className="h-11 w-full rounded-xl border border-[#362168] bg-[#130538] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#6DF8FB]/60"
              placeholder="Weekend bonus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Description</span>
              <span className="font-normal tabular-nums text-slate-500">{description.length}/500</span>
            </span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value.slice(0, 500))}
              maxLength={500}
              required
              rows={4}
              className="w-full resize-y rounded-xl border border-[#362168] bg-[#130538] px-3 py-2.5 text-sm leading-relaxed text-white outline-none placeholder:text-slate-600 focus:border-[#6DF8FB]/60"
              placeholder="Tell your audience what is new…"
            />
            <p className="text-[10px] text-slate-500">
              The push displays the first 200 characters. The full description is included in campaign data.
            </p>
          </label>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-slate-300">Audience</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {roles.map((role) => {
                const checked = targetRoles.includes(role.value);
                return (
                  <label
                    key={role.value}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                      checked
                        ? "border-[#6DF8FB]/35 bg-[#6DF8FB]/[0.06]"
                        : "border-[#362168] bg-[#130538]/70 hover:border-[#6DF8FB]/20"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRole(role.value)}
                      className="mt-0.5 accent-[#6DF8FB]"
                    />
                    <span>
                      <span className="block text-xs font-semibold text-white">{role.label}</span>
                      <span className="mt-0.5 block text-[10px] text-slate-500">{role.detail}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {targetRoles.length === 0 && (
              <p className="text-[10px] text-amber-200">Choose at least one audience role.</p>
            )}
          </fieldset>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300" htmlFor="push-image">
              Image <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="push-image"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 hover:border-[#6DF8FB]/35 hover:text-white"
              >
                <ImagePlus className="h-4 w-4 text-[#6DF8FB]" />
                Choose image
              </label>
              <input
                id="push-image"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  handleImageChange(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <span className="max-w-[220px] truncate text-[11px] text-slate-500">
                {image?.name ?? "No image selected"}
              </span>
              {image && (
                <button
                  type="button"
                  onClick={() => handleImageChange(undefined)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-200"
                >
                  <X className="h-3 w-3" />
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-[#362168] pt-4">
            <button
              type="submit"
              disabled={!formValid || sendState.isLoading}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 text-xs font-bold text-[#130538] transition-colors hover:bg-[#8dfbfc] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Review and send
            </button>
          </div>
        </form>

        <aside className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-[#362168] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Device preview</h2>
              <p className="mt-1 text-[11px] text-slate-500">Approximate notification appearance</p>
            </div>
            <span className="rounded-full border border-[#362168] bg-[#130538] px-2.5 py-1 text-[10px] text-slate-400">HugCall</span>
          </div>
          <div className="mx-auto mt-5 max-w-sm rounded-[2rem] border border-[#493276] bg-[#0d0722] p-3 shadow-2xl">
            <div className="flex justify-center pb-3">
              <span className="h-1 w-12 rounded-full bg-[#362168]" />
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3.5 backdrop-blur">
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#6DF8FB]/15 text-[#6DF8FB]">
                  <BellRing className="h-3 w-3" />
                </span>
                HUGCALL · NOW
              </div>
              <p className="mt-2 text-xs font-bold text-white">{cleanTitle || "Notification title"}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-slate-300">
                {displayedDescription || "Your push message preview will appear here."}
              </p>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Selected push notification preview"
                  className="mt-3 max-h-40 w-full rounded-xl object-cover"
                />
              )}
            </div>
          </div>
          <p className="mx-auto mt-3 max-w-sm text-center text-[10px] leading-relaxed text-slate-500">
            Banned/suspended accounts, users with push disabled, and accounts without registered devices are skipped.
          </p>
        </aside>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
        <div className="flex flex-col gap-3 border-b border-[#362168] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Campaign history</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              {campaignsQuery.currentData?.pagination.total ?? "—"} campaigns · newest first
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={historyStatus}
              onValueChange={(value) => {
                setHistoryStatus(value as PushStatus | "all");
                setHistoryPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-[150px] border-[#362168] bg-[#130538] text-xs text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              onClick={() => void campaignsQuery.refetch()}
              disabled={campaignsQuery.isFetching}
              aria-label="Refresh campaign history"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${campaignsQuery.isFetching ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {campaignError && (
          <div role="alert" className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-rose-200">
            <span>Could not load campaign history: {campaignError}</span>
            <button type="button" onClick={() => void campaignsQuery.refetch()} className="font-semibold underline">Retry</button>
          </div>
        )}

        {campaignsQuery.isLoading && !campaignsQuery.currentData ? (
          <div className="flex items-center justify-center gap-2 px-4 py-12 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading campaigns…
          </div>
        ) : campaignsQuery.currentData?.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#362168] bg-[#130538]/50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Campaign</th>
                  <th className="px-4 py-3.5">Audience</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Sent / Failed</th>
                  <th className="px-5 py-3.5">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/70">
                {campaignsQuery.currentData.data.map((campaign) => (
                  <tr
                    key={campaign._id}
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(ROUTES.PUSH_CAMPAIGN_DETAILS(campaign._id))}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigate(ROUTES.PUSH_CAMPAIGN_DETAILS(campaign._id));
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-white/[0.025] focus:bg-white/[0.04] focus:outline-none"
                  >
                    <td className="max-w-[240px] px-5 py-3.5">
                      <p className="truncate font-semibold text-white">{campaign.title}</p>
                      <p className="mt-1 truncate text-[10px] text-slate-500">{campaign.description}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {campaign.targetRoles.map((role) => (
                          <span key={role} className="rounded-full border border-[#362168] bg-[#130538] px-2 py-0.5 text-[9px] text-slate-300">
                            {role}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-slate-300">
                      {new Intl.NumberFormat("en-US").format(campaign.stats.sentCount)} /{" "}
                      {new Intl.NumberFormat("en-US").format(campaign.stats.failedCount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-400">{formatDate(campaign.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !campaignError ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-semibold text-slate-200">No campaigns yet</p>
            <p className="mt-1 text-xs text-slate-500">Send your first app notification from the form above.</p>
          </div>
        ) : null}

        {campaignsQuery.currentData && pageCount > 1 && (
          <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs">
            <span className="text-slate-500">
              Page {campaignsQuery.currentData.pagination.page} of {pageCount}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={historyPage <= 1 || campaignsQuery.isFetching}
                onClick={() => setHistoryPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={historyPage >= pageCount || campaignsQuery.isFetching}
                onClick={() => setHistoryPage((current) => Math.min(pageCount, current + 1))}
                className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={showSendConfirmation}
        onClose={() => setShowSendConfirmation(false)}
        onConfirm={submitCampaign}
        isLoading={sendState.isLoading}
        title="Confirm push campaign"
        description={`Send this notification to all ${audienceLabel || "selected audience"}? Suspended/banned accounts and users without eligible push devices will be skipped.`}
        confirmLabel="Queue campaign"
        isDestructive={false}
        icon={Send}
      />
    </div>
  );
}

export default PushCampaignListPage;
