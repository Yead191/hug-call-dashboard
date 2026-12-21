import React, { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Gift, MessageSquare, Radio, StopCircle, Users } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { formatNumber } from "@/lib/formatters";
import { getImageUrl } from "@/lib/getImageUrl";
import { EndLiveDialog } from "../../components/EndLiveDialog";
import {
  DashboardLive,
  DashboardLiveComment,
  DashboardLiveGift,
  DashboardLiveStatus,
  getDashboardRows,
  useEndDashboardLiveMutation,
  useGetDashboardLiveCommentsQuery,
  useGetDashboardLiveGiftsQuery,
  useGetDashboardLiveQuery,
} from "../../liveStreamsDashboardApi";

type DetailsTab = "overview" | "comments" | "gifts";

function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return "Unable to load this live stream. Please try again.";
}

function isActive(status: DashboardLiveStatus): boolean {
  return status === "LIVE" || status === "ENDING" || status === "FINALIZING";
}

function liveStatusLabel(live: DashboardLive): string {
  if (live.status !== "LIVE" || !live.paused) {
    return live.status === "ENDING" || live.status === "FINALIZING" ? "ENDING..." : live.status;
  }
  if (live.pauseReason === "CALL") return "On hold (host on a call)";
  if (live.pauseReason === "HOST") return "Paused by host";
  return "On hold";
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

const DetailSkeleton = () => (
  <div className="space-y-5 animate-pulse" aria-label="Loading live details">
    <div className="h-20 rounded-2xl border border-[#362168] bg-[#1F1142]" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-24 rounded-2xl border border-[#362168] bg-[#1F1142]" />
      ))}
    </div>
    <div className="h-72 rounded-2xl border border-[#362168] bg-[#1F1142]" />
  </div>
);

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
      <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
        {label}
        <Icon className="h-4 w-4 text-[#6DF8FB]" />
      </div>
      <div className="mt-3 text-2xl font-black text-white">{value}</div>
    </div>
  );
}

function LiveComments({ comments }: { comments: DashboardLiveComment[] }) {
  if (!comments.length)
    return (
      <EmptyState title="No comments" description="No comments are available for this live." />
    );
  return (
    <div className="divide-y divide-[#362168]/60">
      {comments.map((comment) => (
        <article
          key={comment.commentId}
          className={`flex gap-3 px-4 py-4 ${comment.moderationStatus === "HIDDEN" ? "opacity-50" : ""}`}
        >
          {comment.user.profile ? (
            <img src={getImageUrl(comment.user.profile)} alt="" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <span className="h-9 w-9 rounded-full bg-[#362168]" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-white">
                {comment.user.name || "Unknown user"}
              </span>
              {comment.moderationStatus === "HIDDEN" && (
                <span className="rounded-full bg-slate-600/30 px-2 py-0.5 text-[10px] text-slate-300">
                  Hidden
                </span>
              )}
              <time className="ml-auto text-[10px] text-slate-500">
                {formatDate(comment.createdAt)}
              </time>
            </div>
            <p className="mt-1 break-words text-sm text-slate-300">{comment.message}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function LiveGifts({ gifts }: { gifts: DashboardLiveGift[] }) {
  if (!gifts.length)
    return <EmptyState title="No gifts" description="No gifts have been sent during this live." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#130538]/70 text-[10px] uppercase text-slate-400">
          <tr>
            <th className="px-4 py-3">Sender</th>
            <th className="px-4 py-3">Gift</th>
            <th className="px-4 py-3">Quantity</th>
            <th className="px-4 py-3">Coins to host</th>
            <th className="px-4 py-3">Sent</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#362168]/60">
          {gifts.map((gift) => (
            <tr key={gift.transactionId} className="text-slate-300">
              <td className="px-4 py-3 font-semibold text-white">
                {gift.sender.name || "Unknown user"}
              </td>
              <td className="px-4 py-3">
                {gift.giftEmoji || "🎁"} {gift.giftName}
              </td>
              <td className="px-4 py-3">{formatNumber(gift.quantity)}</td>
              <td className="px-4 py-3 font-semibold text-[#6DF8FB]">
                {formatNumber(gift.amount)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                {formatDate(gift.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const LiveStreamDetailsPage: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (
    ["overview", "comments", "gifts"].includes(searchParams.get("tab") || "")
      ? searchParams.get("tab")
      : "overview"
  ) as DetailsTab;
  const [isEndOpen, setIsEndOpen] = useState(false);
  const [endError, setEndError] = useState("");
  const [endLive, { isLoading: isEnding }] = useEndDashboardLiveMutation();
  const liveQuery = useGetDashboardLiveQuery(id, {
    skip: !id,
    pollingInterval: 7000,
    skipPollingIfUnfocused: true,
    refetchOnMountOrArgChange: true,
  });
  const commentsQuery = useGetDashboardLiveCommentsQuery(
    { liveId: id },
    { skip: !id || activeTab !== "comments" }
  );
  const giftsQuery = useGetDashboardLiveGiftsQuery(id, { skip: !id || activeTab !== "gifts" });

  const live = liveQuery.data?.data;
  const setTab = (tab: DetailsTab) => {
    setSearchParams((previous) => {
      if (tab === "overview") previous.delete("tab");
      else previous.set("tab", tab);
      return previous;
    });
  };
  const endCurrentLive = async (reason?: string) => {
    if (!live) return;
    try {
      await endLive({ liveId: live.liveId, reason }).unwrap();
      toast.success(`Live “${live.title}” ended successfully.`);
      setIsEndOpen(false);
      setEndError("");
      liveQuery.refetch();
    } catch (error) {
      const message = getErrorMessage(error);
      setEndError(message);
      toast.error(message);
    }
  };

  if (liveQuery.isLoading) return <DetailSkeleton />;
  if (liveQuery.isError) {
    return (
      <ErrorState message={getErrorMessage(liveQuery.error)} onRetry={() => liveQuery.refetch()} />
    );
  }
  if (!live) {
    return (
      <EmptyState
        title="Live stream not found"
        description="This stream may have been removed or the ID is incorrect."
        action={
          <button
            onClick={() => navigate("/live-streams")}
            className="text-sm font-semibold text-[#6DF8FB]"
          >
            Back to live streams
          </button>
        }
      />
    );
  }

  const isLive = isActive(live.status);
  const isPaused = live.status === "LIVE" && Boolean(live.paused);
  const comments = getDashboardRows(commentsQuery.data);
  const gifts = getDashboardRows(giftsQuery.data);
  const topGifters = live.topGifters || [];
  const tabClass = (tab: DetailsTab) =>
    `border-b-2 px-4 py-3 text-xs font-bold capitalize ${
      activeTab === tab
        ? "border-[#6DF8FB] text-[#6DF8FB]"
        : "border-transparent text-slate-400 hover:text-white"
    }`;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate("/live-streams")}
            className="mt-1 rounded-lg border border-[#362168] p-2 text-slate-300 hover:bg-[#2A1A50]"
            aria-label="Back to live streams"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-white">{live.title || "Untitled live"}</h1>
              <span
                className={`rounded-full border px-2 py-1 text-[10px] font-bold ${isPaused ? "border-amber-500/30 bg-amber-500/10 text-amber-300" : isLive ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-slate-500/30 bg-slate-500/10 text-slate-300"}`}
              >
                {liveStatusLabel(live)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Hosted by {live.host.name || "Unknown host"} · Started {formatDate(live.startedAt)}
            </p>
          </div>
        </div>
        {isLive && (
          <button
            type="button"
            onClick={() => {
              setEndError("");
              setIsEndOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
          >
            <StopCircle className="h-4 w-4" /> End live
          </button>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric label="Current viewers" value={formatNumber(live.viewerCount || 0)} icon={Users} />
        <Metric label="Total views" value={formatNumber(live.totalViews || 0)} icon={Users} />
        <Metric label="Peak viewers" value={formatNumber(live.peakViewers || 0)} icon={Radio} />
        <Metric label="Gift coins" value={formatNumber(live.giftCoins || 0)} icon={Gift} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
        <nav className="flex gap-2 border-b border-[#362168] px-3">
          {(["overview", "comments", "gifts"] as DetailsTab[]).map((tab) => (
            <button type="button" key={tab} onClick={() => setTab(tab)} className={tabClass(tab)}>
              {tab === "comments" ? (
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5" /> Comments{" "}
                  {live.commentCount != null && `(${live.commentCount})`}
                </span>
              ) : tab === "gifts" ? (
                <span className="inline-flex items-center gap-2">
                  <Gift className="h-3.5 w-3.5" /> Gifts
                </span>
              ) : (
                "Overview"
              )}
            </button>
          ))}
        </nav>
        {activeTab === "overview" && (
          <div className="grid gap-6 p-5 lg:grid-cols-2">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["Live ID", live.liveId],
                ["Room ID", live.roomId || "—"],
                [
                  "Host connection",
                  live.hostConnected === false
                    ? "Disconnected"
                    : live.hostConnected
                      ? "Connected"
                      : "Unknown",
                ],
                [
                  "Call rate / minute",
                  live.callRatePerMinute == null ? "—" : `${formatNumber(live.callRatePerMinute)} diamonds/min`,
                ],
                ["Duration", `${Math.floor((live.durationSeconds || 0) / 60)}m`],
                ["End reason", live.endReason || live.failureReason || "—"],
                ["Ended at", formatDate(live.endedAt)],
                ["Pending reports", formatNumber(live.pendingReports || live.totalReports || 0)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-[#362168] bg-[#130538]/50 p-3">
                  <dt className="text-[10px] uppercase text-slate-500">{label}</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-200">{value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h2 className="mb-3 text-sm font-bold text-white">Top gifters</h2>
              {topGifters.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#362168] p-5 text-sm text-slate-400">
                  No gifts recorded.
                </p>
              ) : (
                <div className="space-y-2">
                  {topGifters.map((gifter, index) => (
                    <div
                      key={gifter.user._id}
                      className="flex items-center justify-between rounded-xl bg-[#130538]/60 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-[#6DF8FB]">#{index + 1}</span>
                        {gifter.user.profile ? (
                          <img
                            src={getImageUrl(gifter.user.profile)}
                            alt=""
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="h-8 w-8 rounded-full bg-[#362168]" />
                        )}
                        <span className="text-sm font-semibold text-white">{gifter.user.name}</span>
                      </div>
                      <span className="text-xs text-slate-300">
                        {formatNumber(gifter.coins)} coins · {gifter.gifts} gifts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {activeTab === "comments" &&
          (commentsQuery.isError ? (
            <ErrorState
              message={getErrorMessage(commentsQuery.error)}
              onRetry={() => commentsQuery.refetch()}
            />
          ) : commentsQuery.isLoading ? (
            <div className="space-y-3 p-5 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 rounded-xl bg-[#362168]" />
              ))}
            </div>
          ) : (
            <LiveComments comments={comments} />
          ))}
        {activeTab === "gifts" &&
          (giftsQuery.isError ? (
            <ErrorState
              message={getErrorMessage(giftsQuery.error)}
              onRetry={() => giftsQuery.refetch()}
            />
          ) : giftsQuery.isLoading ? (
            <div className="space-y-3 p-5 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-12 rounded-xl bg-[#362168]" />
              ))}
            </div>
          ) : (
            <LiveGifts gifts={gifts} />
          ))}
      </section>

      <EndLiveDialog
        key={`${isEndOpen}-${live.liveId}`}
        open={isEndOpen}
        title={live.title}
        isLoading={isEnding}
        error={endError}
        onClose={() => setIsEndOpen(false)}
        onConfirm={endCurrentLive}
      />
    </div>
  );
};

export default LiveStreamDetailsPage;
