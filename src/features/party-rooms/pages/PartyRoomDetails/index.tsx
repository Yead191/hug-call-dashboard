import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Coins,
  Eye,
  Gift,
  Info,
  Mic2,
  Radio,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  AdminUserRef,
  useEndPartyRoomMutation,
  useGetPartyRoomQuery,
  useGetPartyRoomSeatsQuery,
  useGetPartyRoomViewersQuery,
} from "@/api/partyRoomsAdminApi";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { DataTablePagination } from "@/components/common/DataTablePagination/DataTablePagination";
import { getApiErrorMessage, getApiErrorStatus, getUserProfileImageUrl } from "@/features/users/utils";
import { ROUTES } from "@/routes/routePaths";
import {
  formatPartyRoomDate,
  formatPartyRoomDuration,
  formatPartyRoomNumber,
} from "../../utils/partyRoomFormatters";

type RoomDetailsTab = "seats-now" | "seat-history" | "viewers" | "top-gifters";

const DETAIL_TABS: { id: RoomDetailsTab; label: string }[] = [
  { id: "seats-now", label: "Seats now" },
  { id: "seat-history", label: "Seat history" },
  { id: "viewers", label: "Viewers" },
  { id: "top-gifters", label: "Top gifters" },
];

function UserIdentity({ user, compact = false }: { user: AdminUserRef; compact?: boolean }) {
  const imageUrl = getUserProfileImageUrl(user.profile);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          className={`${compact ? "h-8 w-8" : "h-10 w-10"} shrink-0 rounded-full border border-[#493274] object-cover`}
        />
      ) : (
        <span
          className={`${compact ? "h-8 w-8" : "h-10 w-10"} flex shrink-0 items-center justify-center rounded-full border border-[#493274] bg-[#362168] font-semibold text-slate-200`}
        >
          {(user.name || "?").slice(0, 1).toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-medium text-slate-100">{user.name || "Unknown user"}</span>
        {user.email && <span className="block truncate text-[11px] text-slate-500">{user.email}</span>}
      </span>
    </span>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#2A1A50] text-slate-400">
        <Users className="h-5 w-5" />
      </span>
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

export const PartyRoomDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<RoomDetailsTab>("seats-now");
  const [seatHistoryPage, setSeatHistoryPage] = useState(1);
  const [seatHistoryLimit, setSeatHistoryLimit] = useState(20);
  const [viewersPage, setViewersPage] = useState(1);
  const [viewersLimit, setViewersLimit] = useState(20);
  const [isEndDialogOpen, setIsEndDialogOpen] = useState(false);

  const roomQuery = useGetPartyRoomQuery(id ?? "", {
    skip: !id,
  });
  const seatsQuery = useGetPartyRoomSeatsQuery(
    { id: id ?? "", page: seatHistoryPage, limit: seatHistoryLimit },
    { skip: !id || activeTab !== "seat-history" }
  );
  const viewersQuery = useGetPartyRoomViewersQuery(
    { id: id ?? "", page: viewersPage, limit: viewersLimit },
    { skip: !id || activeTab !== "viewers" }
  );
  const [endPartyRoom, endRoomMutation] = useEndPartyRoomMutation();

  const room = roomQuery.data;
  const refetchRoom = roomQuery.refetch;

  useEffect(() => {
    if (activeTab !== "seats-now" || room?.status !== "LIVE") return;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") void refetchRoom();
    }, 5_000);
    return () => window.clearInterval(intervalId);
  }, [activeTab, room?.status, refetchRoom]);

  const handleEndRoom = async () => {
    if (!id || !room) return;
    try {
      await endPartyRoom(id).unwrap();
      toast.success("Room ended");
      setIsEndDialogOpen(false);
    } catch (error) {
      if (getApiErrorStatus(error) === 409) {
        toast.info("This room has already ended. The room data has been refreshed.");
        setIsEndDialogOpen(false);
        void roomQuery.refetch();
        return;
      }
      toast.error(getApiErrorMessage(error));
    }
  };

  if (!id || roomQuery.isError) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300">
          <Info className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-bold text-white">
          {!id ? "Party room not found" : "Unable to load party room"}
        </h1>
        <p className="text-sm text-slate-400">
          {!id ? "A room ID was not provided." : getApiErrorMessage(roomQuery.error)}
        </p>
        <div className="mt-2 flex gap-2">
          {id && (
            <button
              type="button"
              onClick={() => void roomQuery.refetch()}
              className="rounded-xl border border-[#493274] bg-[#2A1A50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#362168]"
            >
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(ROUTES.PARTY_ROOMS)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 py-2 text-sm font-semibold text-[#130538]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to rooms
          </button>
        </div>
      </div>
    );
  }

  if (roomQuery.isLoading || !room) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-16 text-center text-sm text-slate-400">
        Loading party room…
      </div>
    );
  }

  const isLive = room.status === "LIVE";
  const hostImage = getUserProfileImageUrl(room.host.profile);
  const statChips = [
    { label: "Watching now", value: formatPartyRoomNumber(room.audienceCount), icon: Eye },
    { label: "Peak audience", value: formatPartyRoomNumber(room.peakAudience), icon: Radio },
    { label: "Unique viewers", value: formatPartyRoomNumber(room.uniqueViewers), icon: Users },
    { label: "In seats", value: formatPartyRoomNumber(room.seatedCount), icon: Mic2 },
    { label: "Requests waiting", value: formatPartyRoomNumber(room.pendingRequests), icon: Clock3 },
  ];

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => navigate(ROUTES.PARTY_ROOMS)}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Party rooms
      </button>

      <section className="rounded-2xl border border-[#362168] bg-gradient-to-br from-[#24134b] to-[#1F1142] p-5 shadow-xl shadow-black/10 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {isLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                  Live
                </span>
              ) : (
                <span className="rounded-full border border-slate-600/70 bg-slate-700/40 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                  Ended
                </span>
              )}
              {isLive && !room.hostConnected && (
                <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                  Host away
                </span>
              )}
            </div>
            <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {room.title || "Untitled room"}
            </h1>
            <p className="mt-1 font-mono text-xs text-slate-500">{room.partyRoomId}</p>

            <button
              type="button"
              onClick={() => navigate(ROUTES.USER_DETAILS(room.host._id))}
              className="mt-5 inline-flex max-w-full items-center gap-3 rounded-xl border border-[#493274] bg-[#130538]/60 p-2.5 text-left transition-colors hover:border-[#6DF8FB]/40"
            >
              {hostImage ? (
                <img
                  src={hostImage}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-full border border-[#493274] object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#493274] bg-[#362168] font-semibold text-white">
                  {(room.host.name || "?").slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Hosted by
                </span>
                <span className="mt-0.5 flex items-center gap-1 truncate text-sm font-semibold text-slate-100">
                  {room.host.name || "Unknown host"}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                </span>
              </span>
            </button>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                Started {formatPartyRoomDate(room.startedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-slate-500" />
                Duration {formatPartyRoomDuration(room.durationSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              type="button"
              onClick={() => void roomQuery.refetch()}
              disabled={roomQuery.isFetching}
              aria-label="Refresh room details"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#493274] bg-[#2A1A50] px-3 text-sm font-medium text-slate-200 hover:bg-[#362168] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${roomQuery.isFetching ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            {isLive && (
              <button
                type="button"
                onClick={() => setIsEndDialogOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/20"
              >
                <XCircle className="h-4 w-4" />
                End room
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Room statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
        {statChips.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-[#362168] bg-[#1F1142] p-3.5">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon className="h-4 w-4" />
              <span className="text-[11px] font-medium">{label}</span>
            </div>
            <p className="mt-2 text-lg font-bold text-white">{value}</p>
          </div>
        ))}
        <div className="rounded-xl border border-[#362168] bg-[#1F1142] p-3.5">
          <div className="flex items-center gap-2 text-amber-300">
            <Coins className="h-4 w-4" />
            <span className="text-[11px] font-medium">Gift coins</span>
          </div>
          <p className="mt-2 text-lg font-bold text-white">
            {formatPartyRoomNumber(room.gifts.totalGiftValue)}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Host {formatPartyRoomNumber(room.gifts.hostGiftValue)} · Seats{" "}
            {formatPartyRoomNumber(room.gifts.seatGiftValue)}
          </p>
        </div>
        <div className="rounded-xl border border-[#362168] bg-[#1F1142] p-3.5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Gift className="h-4 w-4" />
            <span className="text-[11px] font-medium">Coins shared</span>
          </div>
          <p className="mt-2 text-lg font-bold text-white">
            {formatPartyRoomNumber(room.gifts.sharedCoins)}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            {formatPartyRoomNumber(room.gifts.successfulGiftCount)} successful gifts
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl shadow-black/10">
        <div className="flex gap-1 overflow-x-auto border-b border-[#362168] px-3 pt-3 sm:px-4">
          {DETAIL_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`shrink-0 rounded-t-lg border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
              {tab.id === "seat-history" && (
                <span className="ml-1.5 text-[10px] text-slate-500">
                  {formatPartyRoomNumber(room.seatHistoryCount)}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "seats-now" && (
          <div className="p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Current seats</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {isLive ? "Seat occupancy refreshes every 5 seconds." : "This room has ended."}
                </p>
              </div>
              <span className="rounded-full border border-[#493274] bg-[#130538]/70 px-2.5 py-1 text-xs font-semibold text-slate-300">
                {formatPartyRoomNumber(room.seats.length)} occupied
              </span>
            </div>
            {room.seats.length === 0 ? (
              <EmptyState
                title={isLive ? "No one is seated" : "No active seats"}
                description={
                  isLive
                    ? "Seat occupants will appear here while they are on stage."
                    : "Seat occupants are released when a party room ends."
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {room.seats.map((seat, index) => (
                  <div
                    key={seat.seatId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#493274]/80 bg-[#130538]/50 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-bold text-violet-200">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <UserIdentity user={seat.user} compact />
                        <p className="mt-1 text-[10px] text-slate-500">
                          Seated {formatPartyRoomDuration(seat.seatedSeconds)}
                        </p>
                      </div>
                    </div>
                    <span
                      title={seat.connected ? "Connected" : "Connection lost"}
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        seat.connected ? "bg-emerald-400" : "bg-rose-400"
                      }`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "seat-history" && (
          <>
            {seatsQuery.isError ? (
              <div className="p-8 text-center text-sm text-rose-200">
                {getApiErrorMessage(seatsQuery.error)}
                <button
                  type="button"
                  onClick={() => void seatsQuery.refetch()}
                  className="ml-2 underline underline-offset-4"
                >
                  Retry
                </button>
              </div>
            ) : seatsQuery.isLoading ? (
              <div className="p-10 text-center text-sm text-slate-400">Loading seat history…</div>
            ) : (seatsQuery.data?.data.length ?? 0) === 0 ? (
              <EmptyState
                title="No seat history"
                description="People who take a seat in this room will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#362168] bg-[#130538]/60 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Seated at</th>
                      <th className="px-4 py-3">Left at</th>
                      <th className="px-4 py-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#362168]/70">
                    {seatsQuery.data?.data.map((seat) => (
                      <tr key={seat.seatId} className="hover:bg-[#2A1A50]/30">
                        <td className="px-4 py-3"><UserIdentity user={seat.user} compact /></td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                              seat.status === "APPROVED"
                                ? "bg-emerald-500/10 text-emerald-300"
                                : seat.status === "REMOVED"
                                  ? "bg-rose-500/10 text-rose-300"
                                  : "bg-slate-500/10 text-slate-300"
                            }`}
                          >
                            {seat.status === "APPROVED" ? "Sitting now" : seat.status === "REMOVED" ? "Removed" : "Left"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {formatPartyRoomDate(seat.seatedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {formatPartyRoomDate(seat.endedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-300">
                          {formatPartyRoomDuration(seat.seatedSeconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {seatsQuery.data?.pagination && (
              <DataTablePagination
                meta={{
                  page: seatsQuery.data.pagination.page,
                  limit: seatsQuery.data.pagination.limit,
                  total: seatsQuery.data.pagination.total,
                  totalPages: Math.max(1, seatsQuery.data.pagination.totalPage),
                }}
                onPageChange={setSeatHistoryPage}
                onLimitChange={(limit) => {
                  setSeatHistoryLimit(limit);
                  setSeatHistoryPage(1);
                }}
                disabled={seatsQuery.isFetching}
              />
            )}
          </>
        )}

        {activeTab === "viewers" && (
          <>
            <div className="flex items-start gap-2 border-b border-[#362168] bg-cyan-500/5 px-4 py-3 text-[11px] leading-relaxed text-cyan-100/80">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
              Unique viewer tracking began with this release. Older rooms may have no viewer history.
            </div>
            {viewersQuery.isError ? (
              <div className="p-8 text-center text-sm text-rose-200">
                {getApiErrorMessage(viewersQuery.error)}
                <button
                  type="button"
                  onClick={() => void viewersQuery.refetch()}
                  className="ml-2 underline underline-offset-4"
                >
                  Retry
                </button>
              </div>
            ) : viewersQuery.isLoading ? (
              <div className="p-10 text-center text-sm text-slate-400">Loading viewers…</div>
            ) : (viewersQuery.data?.data.length ?? 0) === 0 ? (
              <EmptyState
                title="No viewer history"
                description="Audience members who join this room will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#362168] bg-[#130538]/60 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Viewer</th>
                      <th className="px-4 py-3">First joined</th>
                      <th className="px-4 py-3">Last joined</th>
                      <th className="px-4 py-3">Times joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#362168]/70">
                    {viewersQuery.data?.data.map((viewer) => (
                      <tr key={viewer.user._id} className="hover:bg-[#2A1A50]/30">
                        <td className="px-4 py-3"><UserIdentity user={viewer.user} compact /></td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {formatPartyRoomDate(viewer.firstJoinedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {formatPartyRoomDate(viewer.lastJoinedAt)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-white">
                          {formatPartyRoomNumber(viewer.joinCount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {viewersQuery.data?.pagination && (
              <DataTablePagination
                meta={{
                  page: viewersQuery.data.pagination.page,
                  limit: viewersQuery.data.pagination.limit,
                  total: viewersQuery.data.pagination.total,
                  totalPages: Math.max(1, viewersQuery.data.pagination.totalPage),
                }}
                onPageChange={setViewersPage}
                onLimitChange={(limit) => {
                  setViewersLimit(limit);
                  setViewersPage(1);
                }}
                disabled={viewersQuery.isFetching}
              />
            )}
          </>
        )}

        {activeTab === "top-gifters" && (
          <div className="p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Top gifters</h2>
                <p className="mt-1 text-xs text-slate-500">Ranked by coins spent in this room.</p>
              </div>
              <Gift className="h-5 w-5 text-amber-300" />
            </div>
            {room.topGifters.length === 0 ? (
              <EmptyState
                title="No gifts recorded"
                description="Top gifters will appear here once gifts are sent in the room."
              />
            ) : (
              <div className="space-y-2">
                {room.topGifters.map((gifter, index) => (
                  <div
                    key={gifter.user._id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#493274]/80 bg-[#130538]/50 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          index === 0
                            ? "bg-amber-400/15 text-amber-200"
                            : "bg-[#362168] text-slate-300"
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <UserIdentity user={gifter.user} compact />
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="inline-flex items-center gap-1 font-semibold text-amber-200">
                        <Coins className="h-3.5 w-3.5" />
                        {formatPartyRoomNumber(gifter.coins)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {formatPartyRoomNumber(gifter.gifts)} gifts
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <div className="sr-only" aria-live="polite">
        {roomQuery.isFetching && activeTab === "seats-now" ? "Refreshing current seats" : ""}
      </div>

      <ConfirmDialog
        isOpen={isEndDialogOpen}
        onClose={() => setIsEndDialogOpen(false)}
        onConfirm={handleEndRoom}
        title="End party room?"
        description="End this party room for everyone? All occupied seats will be freed."
        confirmLabel="End room"
        isDestructive
        isLoading={endRoomMutation.isLoading}
      />
    </div>
  );
};

export default PartyRoomDetailsPage;
