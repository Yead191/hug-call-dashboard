import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LoaderCircle,
  RefreshCw,
  Send,
  Smartphone,
  Users,
  XCircle,
} from "lucide-react";
import { useGetPushCampaignQuery } from "@/api/pushApi";
import type { PushStatus } from "@/api/pushApi";
import { normalizeApiError } from "@/api/apiError";
import { APP_CONFIG } from "@/config/app.config";
import { getPushCreatorDetails } from "@/features/push-notifications/utils";
import { ROUTES } from "@/routes/routePaths";

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function getStatusStyle(status: PushStatus): { label: string; className: string; icon: typeof Clock3 } {
  switch (status) {
    case "QUEUED":
      return {
        label: "Queued",
        className: "border-slate-400/20 bg-slate-400/10 text-slate-300",
        icon: Clock3,
      };
    case "SENDING":
      return {
        label: "Sending",
        className: "border-sky-400/20 bg-sky-400/10 text-sky-200",
        icon: Send,
      };
    case "COMPLETED":
      return {
        label: "Completed",
        className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
        icon: CheckCircle2,
      };
    case "FAILED":
      return {
        label: "Failed",
        className: "border-rose-400/20 bg-rose-400/10 text-rose-200",
        icon: XCircle,
      };
  }
}

function getImageUrl(image?: string | null): string | undefined {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image)) return image;
  const apiHost = APP_CONFIG.apiUrl.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
  return `${apiHost}/${image.replace(/^\/+/, "")}`;
}

function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Users;
}) {
  return (
    <div className="rounded-xl border border-[#362168] bg-[#130538]/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <Icon className="h-4 w-4 text-[#6DF8FB]/70" />
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums text-white">
        {new Intl.NumberFormat("en-US").format(value)}
      </p>
    </div>
  );
}

export function PushCampaignDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaignQuery = useGetPushCampaignQuery(id ?? "", { skip: !id });
  const campaign = campaignQuery.currentData;
  const campaignStatus = campaign?.status;
  const refetchCampaign = campaignQuery.refetch;

  useEffect(() => {
    if (campaignStatus !== "QUEUED" && campaignStatus !== "SENDING") return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refetchCampaign();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [campaignStatus, refetchCampaign]);

  if (!id) {
    return <CampaignError message="Campaign ID is missing from this page URL." onBack={() => navigate(ROUTES.PUSH_NOTIFICATIONS)} />;
  }

  if (campaignQuery.isError && !campaign) {
    return (
      <CampaignError
        message={normalizeApiError(campaignQuery.error).message}
        onBack={() => navigate(ROUTES.PUSH_NOTIFICATIONS)}
        onRetry={() => void campaignQuery.refetch()}
      />
    );
  }

  if (!campaign) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
        <span className="inline-flex items-center gap-2 text-xs text-slate-400">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
          Loading campaign…
        </span>
      </div>
    );
  }

  const status = getStatusStyle(campaign.status);
  const StatusIcon = status.icon;
  const imageUrl = getImageUrl(campaign.image);
  const creator = getPushCreatorDetails(campaign.createdBy);
  const processedDevices = campaign.stats.sentCount + campaign.stats.failedCount;
  const progress =
    campaign.stats.targetDevices > 0
      ? Math.min(100, Math.round((processedDevices / campaign.stats.targetDevices) * 100))
      : campaign.status === "COMPLETED"
        ? 100
        : 0;
  const isProcessing = campaign.status === "QUEUED" || campaign.status === "SENDING";

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => navigate(ROUTES.PUSH_NOTIFICATIONS)}
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to campaigns
      </button>

      {campaignQuery.isError && (
        <p role="status" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-200">
          Latest progress could not be refreshed: {normalizeApiError(campaignQuery.error).message}
        </p>
      )}

      <section className="rounded-2xl border border-[#362168] bg-gradient-to-br from-[#21164a] to-[#1F1142] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#6DF8FB]">
              <BellRing className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">Push campaign</p>
              <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-white">{campaign.title}</h1>
              <p className="mt-1 text-[11px] text-slate-500">Campaign ID: {campaign._id}</p>
            </div>
          </div>
          <span className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}>
            <StatusIcon className={`h-3.5 w-3.5 ${campaign.status === "SENDING" ? "animate-pulse" : ""}`} />
            {status.label}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#362168]/80 bg-[#130538]/55 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Full description</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">{campaign.description}</p>
          </div>
          <div className="rounded-xl border border-[#362168]/80 bg-[#130538]/55 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Audience roles</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {campaign.targetRoles.map((role) => (
                <span key={role} className="rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 px-2.5 py-1 text-[10px] font-semibold text-[#9dfbfc]">
                  {role}
                </span>
              ))}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
              <dt className="text-slate-500">Created</dt><dd className="text-right text-slate-300">{formatDate(campaign.createdAt)}</dd>
              <dt className="text-slate-500">Created by</dt>
              <dd className="min-w-0 text-right text-slate-300">
                <span className="block truncate">{creator.name}</span>
                {creator.email && <span className="block truncate text-[10px] text-slate-500">{creator.email}</span>}
              </dd>
              <dt className="text-slate-500">Started</dt><dd className="text-right text-slate-300">{formatDate(campaign.startedAt)}</dd>
              <dt className="text-slate-500">Completed</dt><dd className="text-right text-slate-300">{formatDate(campaign.completedAt)}</dd>
            </dl>
          </div>
        </div>

        {imageUrl && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Campaign image</p>
            <img src={imageUrl} alt={`${campaign.title} campaign`} className="max-h-80 w-full rounded-xl border border-[#362168] object-contain object-left" />
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Delivery progress</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Processed devices include successful and failed deliveries.
              {isProcessing ? " Totals update as the worker processes batches." : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void campaignQuery.refetch()}
            disabled={campaignQuery.isFetching}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#362168] bg-[#130538] px-3 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${campaignQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
        <div className="mt-5 flex items-center justify-between text-xs">
          <span className="font-semibold tabular-nums text-white">
            {new Intl.NumberFormat("en-US").format(processedDevices)}{" "}
            <span className="font-normal text-slate-500">
              / {new Intl.NumberFormat("en-US").format(campaign.stats.targetDevices)} devices
            </span>
          </span>
          <span className="font-semibold tabular-nums text-[#6DF8FB]">{progress}%</span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-[#362168]"
          role="progressbar"
          aria-label="Campaign delivery progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r from-[#6DF8FB] to-[#A78BFA] transition-[width] duration-500 ${campaign.status === "SENDING" ? "animate-pulse" : ""}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        {isProcessing && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-sky-200">
            <LoaderCircle className="h-3 w-3 animate-spin" />
            Progress refreshes every 3 seconds while this page is open.
          </p>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <MetricCard label="Target users" value={campaign.stats.targetUsers} icon={Users} />
        <MetricCard label="Target devices" value={campaign.stats.targetDevices} icon={Smartphone} />
        <MetricCard label="Sent" value={campaign.stats.sentCount} icon={CheckCircle2} />
        <MetricCard label="Failed" value={campaign.stats.failedCount} icon={CircleAlert} />
        <MetricCard label="Invalid tokens removed" value={campaign.stats.invalidTokensRemoved} icon={XCircle} />
      </section>

      {campaign.status === "FAILED" && campaign.error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-400/25 bg-rose-400/[0.07] p-4 text-xs text-rose-200">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Campaign delivery stopped</p>
            <p className="mt-1 leading-relaxed">{campaign.error}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function CampaignError({
  message,
  onBack,
  onRetry,
}: {
  message: string;
  onBack: () => void;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-12 text-center">
      <p className="text-base font-semibold text-white">Unable to load campaign</p>
      <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-400">{message}</p>
      <div className="mt-5 flex justify-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg border border-[#362168] bg-[#130538] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg bg-[#6DF8FB] px-4 py-2 text-xs font-semibold text-[#130538] hover:bg-[#8dfbfc]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to campaigns
        </button>
      </div>
    </div>
  );
}

export default PushCampaignDetailsPage;
