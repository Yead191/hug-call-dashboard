import React, { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Users, StopCircle } from "lucide-react";
import { toast } from "sonner";
import {
  useGetLiveStreamsQuery,
  useTerminateStreamMutation,
} from "../../api/liveStreamsApi";
import { LiveStreamEntity } from "@/mocks/data/mockEntities";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { PermissionGate } from "@/components/common/PermissionGate";
import { formatDiamonds, formatNumber } from "@/lib/formatters";
import { formatDateTime } from "@/lib/date";

export const LiveStreamListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");

  const [selectedStream, setSelectedStream] = useState<LiveStreamEntity | null>(null);
  const [isTerminateOpen, setIsTerminateOpen] = useState(false);

  const { data: response, isLoading } = useGetLiveStreamsQuery({
    page,
    limit,
    search,
  });

  const [terminateStream, { isLoading: isTerminating }] = useTerminateStreamMutation();

  const handleTerminate = async () => {
    if (!selectedStream) return;
    try {
      await terminateStream({
        id: selectedStream.id,
        reason: "Administrative intervention - Safety policy enforcement",
      }).unwrap();
      toast.success(`Stream "${selectedStream.title}" has been terminated.`);
      setIsTerminateOpen(false);
    } catch {
      toast.error("Failed to terminate live broadcast.");
    }
  };

  const columns = useMemo<ColumnDef<LiveStreamEntity>[]>(
    () => [
      {
        id: "stream",
        header: "Live Broadcast",
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-[#362168] shrink-0 bg-[#2A1A50]">
                <img
                  src={s.thumbnailUrl}
                  alt={s.title}
                  className="w-full h-full object-cover"
                />
                {s.status === "LIVE" && (
                  <span className="absolute top-1 left-1 px-1 py-0.2 rounded text-[8px] font-bold bg-rose-600 text-white uppercase tracking-wider">
                    LIVE
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-white text-xs line-clamp-1 max-w-xs">
                  {s.title}
                </div>
                <div className="text-[11px] text-slate-400">
                  By {s.streamerName} • <span className="text-[#A78BFA] font-medium">{s.category}</span>
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "viewers",
        header: "Audience",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Users className="w-3.5 h-3.5 text-[#6DF8FB]" />
            {formatNumber(row.original.viewersCount)} Watching
          </div>
        ),
      },
      {
        id: "diamonds",
        header: "Diamonds Generated",
        cell: ({ row }) => (
          <div className="text-xs font-bold text-[#6DF8FB]">
            {formatDiamonds(row.original.diamondsEarned)}
          </div>
        ),
      },
      {
        id: "startedAt",
        header: "Started",
        cell: ({ row }) => (
          <span className="text-xs text-slate-400">
            {formatDateTime(row.original.startedAt)}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Moderation",
        cell: ({ row }) => {
          const s = row.original;
          if (s.status !== "LIVE") {
            return <span className="text-xs text-slate-500">Ended</span>;
          }

          return (
            <PermissionGate permission="live_streams:moderate">
              <button
                type="button"
                onClick={() => {
                  setSelectedStream(s);
                  setIsTerminateOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
              >
                <StopCircle className="w-3.5 h-3.5" />
                Terminate Stream
              </button>
            </PermissionGate>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Streams Overseer"
        description="Monitor active video streams, inspect audience telemetry, and execute real-time content moderation."
      />

      <div className="p-4 rounded-xl bg-[#1F1142] border border-[#362168] flex items-center justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search by title, host, category..."
        />
      </div>

      <div className="space-y-0">
        <DataTable
          columns={columns}
          data={response?.data || []}
          isLoading={isLoading}
          emptyTitle="No streams currently broadcasting"
        />

        <DataTablePagination
          meta={response?.meta}
          onPageChange={setPage}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          disabled={isLoading}
        />
      </div>

      <ConfirmDialog
        isOpen={isTerminateOpen}
        onClose={() => setIsTerminateOpen(false)}
        onConfirm={handleTerminate}
        title={`Terminate Live Stream: "${selectedStream?.title}"?`}
        description={`Are you sure you want to forcibly stop this live broadcast by ${selectedStream?.streamerName}? The video session will be severed immediately.`}
        confirmLabel="Terminate Broadcast"
        isDestructive
        isLoading={isTerminating}
        icon={StopCircle}
      />
    </div>
  );
};

export default LiveStreamListPage;
