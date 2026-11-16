import React, { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  getLiveStreams,
  getLiveOverallStats,
  terminateStreamSession,
  issueStreamWarning,
  toggleStreamChat,
} from "../../mock/mockLiveStreams";
import {
  LiveStreamEntity,
  LiveStreamFilterState,
  LiveListTab,
  LiveStreamColumnVisibility,
} from "../../types/liveStream.types";
import {
  LiveStreamStatsCards,
  LiveStreamFilterBar,
  LiveStreamTable,
  TerminateStreamModal,
  IssueWarningModal,
} from "./components";

export const LiveStreamListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [streams, setStreams] = useState<LiveStreamEntity[]>(() => getLiveStreams());

  // Filter state synced from URL query params
  const filter: LiveStreamFilterState = useMemo(() => {
    return {
      search: searchParams.get("search") || "",
      tab: (searchParams.get("tab") as LiveListTab) || "ALL",
      status: (searchParams.get("status") as LiveStreamFilterState["status"]) || "ALL",
      category: searchParams.get("category") || "ALL",
      affiliation:
        (searchParams.get("affiliation") as LiveStreamFilterState["affiliation"]) || "ALL",
      hasReports: "ALL",
      sortBy: (searchParams.get("sortBy") as LiveStreamFilterState["sortBy"]) || "currentViewers",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
      page: Number(searchParams.get("page")) || 1,
      pageSize: 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<LiveStreamFilterState>) => {
      setSearchParams((prev) => {
        Object.entries(patch).forEach(([key, val]) => {
          if (val === undefined || val === "" || val === "ALL") {
            prev.delete(key);
          } else {
            prev.set(key, String(val));
          }
        });
        return prev;
      });
    },
    [setSearchParams]
  );

  // Column visibility state (only core columns ON by default to perfectly fit laptop screens)
  const [columnVisibility, setColumnVisibility] = useState<LiveStreamColumnVisibility>({
    stream: true,
    host: true,
    audience: true,
    diamonds: true,
    duration: false, // secondary — toggle via Columns menu
    reports: false,  // secondary — toggle via Columns menu
    status: true,
    actions: true,
  });

  const toggleColumn = (col: keyof LiveStreamColumnVisibility) => {
    setColumnVisibility((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  // Modals
  const [streamToTerminate, setStreamToTerminate] = useState<LiveStreamEntity | null>(null);
  const [streamToWarn, setStreamToWarn] = useState<LiveStreamEntity | null>(null);

  // Overall KPI stats
  const overallStats = useMemo(() => getLiveOverallStats(), []);

  // Filtered & Sorted streams
  const filteredStreams = useMemo(() => {
    return streams
      .filter((s) => {
        if (filter.tab === "LIVE" && s.status !== "LIVE") return false;
        if (filter.tab === "REPORTED" && s.totalReports === 0) return false;
        if (filter.tab === "ENDED" && s.status !== "ENDED") return false;
        if (filter.tab === "TERMINATED" && s.status !== "TERMINATED") return false;

        if (filter.search.trim()) {
          const q = filter.search.toLowerCase();
          const match =
            s.title.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q) ||
            s.host.name.toLowerCase().includes(q) ||
            s.host.username.toLowerCase().includes(q) ||
            (s.agency?.name && s.agency.name.toLowerCase().includes(q));
          if (!match) return false;
        }

        if (filter.status !== "ALL" && s.status !== filter.status) return false;
        if (filter.category !== "ALL" && s.category !== filter.category) return false;
        if (filter.affiliation !== "ALL") {
          if (filter.affiliation === "INDIVIDUAL" && s.registrationType !== "INDIVIDUAL") {
            return false;
          }
          if (filter.affiliation === "AGENCY" && s.registrationType !== "AGENCY") {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const factor = filter.sortOrder === "asc" ? 1 : -1;
        if (filter.sortBy === "currentViewers") {
          return (a.currentViewers - b.currentViewers) * factor;
        }
        if (filter.sortBy === "diamondsReceived") {
          return (a.diamondsReceived - b.diamondsReceived) * factor;
        }
        if (filter.sortBy === "totalReports") {
          return (a.totalReports - b.totalReports) * factor;
        }
        if (filter.sortBy === "durationSeconds") {
          return (a.durationSeconds - b.durationSeconds) * factor;
        }
        return (new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()) * factor;
      });
  }, [streams, filter]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      ALL: streams.length,
      LIVE: streams.filter((s) => s.status === "LIVE").length,
      REPORTED: streams.filter((s) => s.totalReports > 0).length,
      ENDED: streams.filter((s) => s.status === "ENDED").length,
      TERMINATED: streams.filter((s) => s.status === "TERMINATED").length,
    };
  }, [streams]);

  // Moderation Handlers
  const handleConfirmTerminate = (data: { reason: string; note: string; suspendHost: boolean }) => {
    if (!streamToTerminate) return;
    try {
      terminateStreamSession(streamToTerminate.id, data.reason, data.note);
      setStreams(getLiveStreams());
      toast.error(
        `Stream "${streamToTerminate.title}" was terminated. Connection severed immediately.`
      );
    } finally {
      setStreamToTerminate(null);
    }
  };

  const handleConfirmWarning = (data: {
    reason: string;
    description: string;
    severity: string;
  }) => {
    if (!streamToWarn) return;
    try {
      issueStreamWarning(streamToWarn.id, data.reason, data.description);
      setStreams(getLiveStreams());
      toast.warning(`Warning banner dispatched to host @${streamToWarn.host.username}.`);
    } finally {
      setStreamToWarn(null);
    }
  };

  const handleToggleChat = (stream: LiveStreamEntity) => {
    const nextState = !stream.moderation.chatEnabled;
    toggleStreamChat(stream.id, nextState);
    setStreams(getLiveStreams());
    if (nextState) {
      toast.success(`Chat enabled for stream "${stream.title}"`);
    } else {
      toast.warning(`Chat room muted / disabled for stream "${stream.title}"`);
    }
  };

  const exportCsv = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        "ID,Title,Category,Host,Username,Affiliation,Status,CurrentViewers,PeakViewers,Diamonds,Reports,StartedAt",
      ]
        .concat(
          filteredStreams.map(
            (s) =>
              `"${s.id}","${s.title}","${s.category}","${s.host.name}","${s.host.username}","${s.registrationType}","${s.status}",${s.currentViewers},${s.peakViewers},${s.diamondsReceived},${s.totalReports},"${s.startedAt}"`
          )
        )
        .join("\n");
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encoded);
    link.setAttribute(
      "download",
      `live_streams_export_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Live stream records exported to CSV");
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Overseer Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Live Streams Overseer</h1>
          <p className="text-xs text-slate-400">
            Real-time broadcast monitoring, audience telemetry, diamond earnings, and live safety
            moderation.
          </p>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <LiveStreamStatsCards
        stats={overallStats}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      {/* Filters Bar with Tabs */}
      <LiveStreamFilterBar
        filter={filter}
        onFilterChange={updateFilters}
        tabCounts={tabCounts}
        columnVisibility={columnVisibility}
        onToggleColumn={toggleColumn}
        onExportCsv={exportCsv}
        onClearFilters={() =>
          updateFilters({
            search: "",
            tab: "ALL",
            status: "ALL",
            category: "ALL",
            affiliation: "ALL",
          })
        }
        activeFilterCount={
          (filter.search ? 1 : 0) +
          (filter.status !== "ALL" ? 1 : 0) +
          (filter.category !== "ALL" ? 1 : 0) +
          (filter.affiliation !== "ALL" ? 1 : 0)
        }
      />

      {/* High-Density Stream Table */}
      <LiveStreamTable
        streams={filteredStreams}
        columnVisibility={columnVisibility}
        filter={filter}
        onSortChange={(col) =>
          updateFilters({
            sortBy: col,
            sortOrder: filter.sortBy === col && filter.sortOrder === "asc" ? "desc" : "asc",
          })
        }
        onTerminate={(stream) => setStreamToTerminate(stream)}
        onIssueWarning={(stream) => setStreamToWarn(stream)}
        onToggleChat={handleToggleChat}
      />

      {/* Terminate Stream Safety Modal */}
      <TerminateStreamModal
        isOpen={Boolean(streamToTerminate)}
        stream={streamToTerminate}
        onClose={() => setStreamToTerminate(null)}
        onConfirm={handleConfirmTerminate}
      />

      {/* In-Stream Warning Modal */}
      <IssueWarningModal
        isOpen={Boolean(streamToWarn)}
        stream={streamToWarn}
        onClose={() => setStreamToWarn(null)}
        onConfirm={handleConfirmWarning}
      />
    </div>
  );
};

export default LiveStreamListPage;
