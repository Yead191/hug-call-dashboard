import React, { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Coins,
  Eye,
  Info,
  Mic2,
  Radio,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  PartyRoomListParams,
  PartyRoomRow,
  PartyRoomStats,
  useEndPartyRoomMutation,
  useGetPartyRoomsQuery,
  useGetPartyRoomStatsQuery,
} from "@/api/partyRoomsAdminApi";
import { getApiErrorMessage, getApiErrorStatus, getUserProfileImageUrl } from "@/features/users/utils";
import { DataTablePagination } from "@/components/common/DataTablePagination/DataTablePagination";
import { ConfirmDialog } from "@/components/common/ConfirmDialog/ConfirmDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { useDebounce } from "@/hooks/useDebounce";
import { ROUTES } from "@/routes/routePaths";
import {
  formatPartyRoomDate,
  formatPartyRoomDuration,
  formatPartyRoomEndReason,
  formatPartyRoomNumber,
} from "../../utils/partyRoomFormatters";

type RoomStatusFilter = NonNullable<PartyRoomListParams["status"]>;

const STAT_CARDS: {
  key: keyof PartyRoomStats;
  label: string;
  icon: React.ElementType;
  tone: string;
}[] = [
  { key: "liveRooms", label: "Live rooms", icon: Radio, tone: "text-rose-300 bg-rose-500/10" },
  { key: "audienceNow", label: "Watching now", icon: Eye, tone: "text-cyan-300 bg-cyan-500/10" },
  { key: "seatedNow", label: "In seats now", icon: Mic2, tone: "text-violet-300 bg-violet-500/10" },
  { key: "roomsToday", label: "Rooms today", icon: CalendarDays, tone: "text-amber-300 bg-amber-500/10" },
  { key: "totalRooms", label: "Total rooms", icon: Users, tone: "text-sky-300 bg-sky-500/10" },
  { key: "giftCoinsToday", label: "Gift coins today", icon: Coins, tone: "text-emerald-300 bg-emerald-500/10" },
];

const STATUS_FILTERS: { value: RoomStatusFilter; label: string }[] = [
  { value: "LIVE", label: "Live" },
  { value: "ENDED", label: "Ended" },
  { value: "all", label: "All rooms" },
];

function isRoomStatusFilter(value: string | null): value is RoomStatusFilter {
  return value === "all" || value === "LIVE" || value === "ENDED";
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  isLoading,
}: {
  label: string;
  value: number | undefined;
  icon: React.ElementType;
  tone: string;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg shadow-black/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {isLoading ? "…" : formatPartyRoomNumber(value ?? 0)}
          </p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function RoomStatusBadge({ status }: { status: PartyRoomRow["status"] }) {
  return status === "LIVE" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
      Live
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-slate-600/70 bg-slate-700/40 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
      Ended
    </span>
  );
}

export const PartyRoomListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const hostId = searchParams.get("hostId") || undefined;
  const [status, setStatus] = useState<RoomStatusFilter>(() => {
    const urlStatus = searchParams.get("status");
    if (isRoomStatusFilter(urlStatus)) return urlStatus;
    return hostId ? "all" : "LIVE";
  });
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm.trim(), 400);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [roomToEnd, setRoomToEnd] = useState<PartyRoomRow | null>(null);

  const statsQuery = useGetPartyRoomStatsQuery(undefined, {
    pollingInterval: 15_000,
    skipPollingIfUnfocused: true,
  });
  const roomsQuery = useGetPartyRoomsQuery(
    {
      status,
      searchTerm: debouncedSearchTerm || undefined,
      hostId,
      page,
      limit,
    },
    {
      pollingInterval: status === "LIVE" ? 10_000 : 0,
      skipPollingIfUnfocused: true,
    }
  );
  const [endPartyRoom, endRoomMutation] = useEndPartyRoomMutation();

  const rooms = roomsQuery.data?.data ?? [];
  const pagination = roomsQuery.data?.pagination;

  const handleStatusChange = (nextStatus: RoomStatusFilter) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const handleEndRoom = async () => {
    if (!roomToEnd) return;

    try {
      await endPartyRoom(roomToEnd.partyRoomId).unwrap();
      toast.success("Room ended");
      setRoomToEnd(null);
    } catch (error) {
      if (getApiErrorStatus(error) === 409) {
        toast.info("This room has already ended. The room data has been refreshed.");
        setRoomToEnd(null);
        void roomsQuery.refetch();
        void statsQuery.refetch();
        return;
      }
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Party Rooms"
        description="Monitor live rooms, audience activity, seat occupancy and gifting."
      />

      <section aria-label="Party room statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {STAT_CARDS.map(({ key, label, icon, tone }) => (
          <StatCard
            key={key}
            label={label}
            value={statsQuery.data?.[key]}
            icon={icon}
            tone={tone}
            isLoading={statsQuery.isLoading}
          />
        ))}
      </section>

      {statsQuery.isError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-200">
          <span>{getApiErrorMessage(statsQuery.error)}</span>
          <button
            type="button"
            onClick={() => void statsQuery.refetch()}
            className="font-semibold underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl shadow-black/10">
        <div className="flex flex-col gap-4 border-b border-[#362168] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-[#362168] bg-[#130538] p-1">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleStatusChange(filter.value)}
                aria-pressed={status === filter.value}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  status === filter.value
                    ? "bg-[#6DF8FB] text-[#130538] shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by title or host"
                className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                void roomsQuery.refetch();
                void statsQuery.refetch();
              }}
              disabled={roomsQuery.isFetching || statsQuery.isFetching}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#362168] bg-[#2A1A50] px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-[#362168] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${roomsQuery.isFetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {hostId && (
          <div className="flex items-center gap-2 border-b border-[#362168] bg-cyan-500/5 px-4 py-2.5 text-xs text-cyan-100">
            <Info className="h-4 w-4 shrink-0 text-cyan-300" />
            Showing rooms for host <span className="font-mono">{hostId}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Room activity</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live totals refresh automatically every 10 seconds.
            </p>
          </div>
          {pagination && (
            <span className="text-xs text-slate-400">
              {formatPartyRoomNumber(pagination.total)} rooms
            </span>
          )}
        </div>

        {roomsQuery.isError ? (
          <div className="m-4 flex flex-col items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-10 text-center">
            <p className="text-sm text-rose-200">{getApiErrorMessage(roomsQuery.error)}</p>
            <button
              type="button"
              onClick={() => void roomsQuery.refetch()}
              className="rounded-lg border border-rose-400/30 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/10"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1160px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#362168] bg-[#130538]/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Host</th>
                  <th className="px-4 py-3">Started</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Watching</th>
                  <th className="px-4 py-3">Peak</th>
                  <th className="px-4 py-3">Viewers</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Gifts</th>
                  <th className="px-4 py-3">End reason</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/70">
                {roomsQuery.isLoading ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-14 text-center text-sm text-slate-400">
                      Loading party rooms…
                    </td>
                  </tr>
                ) : rooms.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-14 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center">
                        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#2A1A50] text-slate-400">
                          <Radio className="h-5 w-5" />
                        </span>
                        <p className="text-sm font-semibold text-white">No party rooms found</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Try another status or search term.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rooms.map((room) => {
                    const imageUrl = getUserProfileImageUrl(room.host.profile);
                    return (
                      <tr
                        key={room.partyRoomId}
                        tabIndex={0}
                        onClick={() => navigate(ROUTES.PARTY_ROOM_DETAILS(room.partyRoomId))}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            navigate(ROUTES.PARTY_ROOM_DETAILS(room.partyRoomId));
                          }
                        }}
                        className="cursor-pointer outline-none transition-colors hover:bg-[#2A1A50]/50 focus-visible:bg-[#2A1A50]/70"
                      >
                        <td className="max-w-[230px] px-4 py-3.5">
                          <div className="flex flex-col items-start gap-1.5">
                            <RoomStatusBadge status={room.status} />
                            <span className="truncate font-semibold text-white" title={room.title}>
                              {room.title || "Untitled room"}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {room.partyRoomId}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              navigate(ROUTES.USER_DETAILS(room.host._id));
                            }}
                            className="flex items-center gap-2.5 text-left"
                          >
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt=""
                                className="h-8 w-8 rounded-full border border-[#493274] object-cover"
                              />
                            ) : (
                              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#493274] bg-[#362168] font-semibold text-slate-200">
                                {(room.host.name || "?").slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <span className="flex flex-col">
                              <span className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-[#6DF8FB]">
                                {room.host.name || "Unknown host"}
                                <ArrowUpRight className="h-3 w-3" />
                              </span>
                              {room.status === "LIVE" && !room.hostConnected && (
                                <span className="mt-0.5 w-fit rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                  Host away
                                </span>
                              )}
                            </span>
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-400">
                          {formatPartyRoomDate(room.startedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 className="h-3.5 w-3.5 text-slate-500" />
                            {formatPartyRoomDuration(room.durationSeconds)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-cyan-200">
                          {room.status === "LIVE" ? formatPartyRoomNumber(room.audienceCount) : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {formatPartyRoomNumber(room.peakAudience)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {formatPartyRoomNumber(room.uniqueViewers)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {formatPartyRoomNumber(room.seatedCount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                            <Coins className="h-3.5 w-3.5" />
                            {formatPartyRoomNumber(room.giftCoins)}
                          </span>
                          <span className="mt-1 block text-[10px] text-slate-500">
                            {formatPartyRoomNumber(room.giftCount)} gifts
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-400">
                          {room.status === "ENDED"
                            ? formatPartyRoomEndReason(room.endReason)
                            : "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                navigate(ROUTES.PARTY_ROOM_DETAILS(room.partyRoomId));
                              }}
                              className="rounded-lg border border-[#493274] bg-[#2A1A50] px-2.5 py-1.5 font-semibold text-slate-200 hover:border-[#6DF8FB]/40 hover:text-white"
                            >
                              View
                            </button>
                            {room.status === "LIVE" && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setRoomToEnd(room);
                                }}
                                aria-label={`End ${room.title || "party room"}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/20"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                End
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {!roomsQuery.isError && pagination && (
          <>
            <div className="flex items-start gap-2 border-t border-[#362168] px-4 py-3 text-[11px] text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Peak audience and unique viewer tracking began with this release. Older rooms may show zero.
            </div>
            <DataTablePagination
              meta={{
                page: pagination.page,
                limit: pagination.limit,
                total: pagination.total,
                totalPages: Math.max(1, pagination.totalPage),
              }}
              onPageChange={setPage}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
              disabled={roomsQuery.isFetching}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(roomToEnd)}
        onClose={() => setRoomToEnd(null)}
        onConfirm={handleEndRoom}
        title="End party room?"
        description={`End "${roomToEnd?.title || "this party room"}" for everyone? All occupied seats will be freed.`}
        confirmLabel="End room"
        isDestructive
        isLoading={endRoomMutation.isLoading}
      />
    </div>
  );
};

export default PartyRoomListPage;
