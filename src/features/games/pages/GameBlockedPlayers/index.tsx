import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldBan, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import {
  useGetBlockedGamePlayersQuery,
  useUnblockGamePlayerMutation,
} from "@/api/gamesApi";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { PageLoader } from "@/components/common/PageLoader";
import { GameBlockDialog } from "@/features/games/admin/GameBlockDialog";
import type { GameBlockedPlayer } from "@/features/games/game.types";
import { getImageUrl } from "@/lib/getImageUrl";
import {
  GameError,
  GamePagination,
  dateTime,
  responseError,
} from "@/features/games/admin/shared";

const PAGE_SIZE = 25;

export const GameBlockedPlayersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [blockOpen, setBlockOpen] = useState(false);
  const [pendingUnblock, setPendingUnblock] = useState<GameBlockedPlayer | null>(null);
  const { data: response, isLoading, isFetching, error, refetch } = useGetBlockedGamePlayersQuery({ page, limit });
  const [unblockPlayer, { isLoading: isUnblocking }] = useUnblockGamePlayerMutation();
  const players = response?.data ?? [];

  const confirmUnblock = async () => {
    if (!pendingUnblock) return;
    const userId = pendingUnblock.user?._id ?? pendingUnblock.userId;
    if (!userId) {
      toast.error("The blocked player record does not contain a user ID.");
      return;
    }
    try {
      await unblockPlayer(userId).unwrap();
      toast.success(`${pendingUnblock.user?.name ?? "Player"} can play games again.`);
      setPendingUnblock(null);
    } catch (requestError) {
      toast.error(responseError(requestError).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-200">
            <ShieldBan className="h-3.5 w-3.5" /> Trust & safety
          </div>
          <h1 className="text-2xl font-black text-white">Blocked from games</h1>
          <p className="mt-1 text-sm text-slate-400">Manage players who cannot place bets in any game.</p>
        </div>
        <button type="button" onClick={() => setBlockOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6DF8FB] px-4 py-2.5 text-xs font-extrabold text-[#130538] hover:bg-[#86fbfe]">
          <ShieldBan className="h-4 w-4" /> Block player
        </button>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <GameError error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>{["Player", "Reason", "Blocked by", "Date", "Action"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/50">
                {players.map((record, index) => {
                  const userId = record.user?._id ?? record.userId;
                  const blockedBy = typeof record.blockedBy === "string" ? record.blockedBy : record.blockedBy?.name;
                  return (
                    <tr key={userId ?? index} className="hover:bg-[#2A1A50]/30">
                      <td className="px-4 py-3">
                        {userId ? (
                          <Link to={`/users/${encodeURIComponent(userId)}`} className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#6DF8FB]">
                            {record.user?.image ? <img src={getImageUrl(record.user.image)} alt="" className="h-8 w-8 rounded-full object-cover" /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-[#362168] text-[#6DF8FB]"><UserRound className="h-4 w-4" /></span>}
                            {record.user?.name ?? userId}
                          </Link>
                        ) : <span className="text-slate-400">{record.user?.name ?? "Unknown player"}</span>}
                      </td>
                      <td className="max-w-[360px] px-4 py-3 text-slate-300">{record.reason || "No reason provided"}</td>
                      <td className="px-4 py-3 text-slate-400">{blockedBy || "—"}</td>
                      <td className="px-4 py-3 text-slate-400">{dateTime(record.createdAt)}</td>
                      <td className="px-4 py-3">
                        <button type="button" disabled={!userId} onClick={() => setPendingUnblock(record)} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/10 disabled:opacity-40">
                          <ShieldCheck className="h-3.5 w-3.5" /> Unblock
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!players.length && <tr><td colSpan={5} className="py-8"><EmptyState title="No blocked players" description="There are no game blocks on this page." icon={ShieldCheck} /></td></tr>}
              </tbody>
            </table>
          </div>
          <GamePagination pagination={response?.pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} disabled={isFetching} />
        </div>
      )}

      <GameBlockDialog isOpen={blockOpen} onClose={() => setBlockOpen(false)} />
      <ConfirmDialog
        isOpen={Boolean(pendingUnblock)}
        onClose={() => setPendingUnblock(null)}
        onConfirm={confirmUnblock}
        title="Unblock this player?"
        description={`Allow ${pendingUnblock?.user?.name ?? "this player"} to place bets in all games again?`}
        confirmLabel="Unblock player"
        isLoading={isUnblocking}
      />
    </div>
  );
};

export default GameBlockedPlayersPage;
