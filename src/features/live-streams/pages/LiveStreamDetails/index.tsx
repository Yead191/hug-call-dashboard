import React, { useState, useMemo } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { FileText, TrendingUp, Gift, ShieldAlert, Sliders, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import {
  getLiveStreamById,
  getStreamViewerAnalytics,
  getStreamGiftsData,
  getStreamReports,
  terminateStreamSession,
  issueStreamWarning,
  toggleStreamChat,
} from "../../mock/mockLiveStreams";
import {
  LiveStreamDetailsHeader,
  LiveStreamPlayerCard,
  LiveStreamHostCard,
  LiveStreamMetricsCards,
  LiveStreamOverviewTab,
  LiveStreamViewerAnalyticsTab,
  LiveStreamGiftsTab,
  LiveStreamReportsTab,
  LiveStreamModerationTab,
} from "./components";
import { TerminateStreamModal, IssueWarningModal } from "../LiveStreamList/components";

type DetailTab = "overview" | "analytics" | "gifts" | "reports" | "moderation";

export const LiveStreamDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Find stream entity from store
  const [stream, setStream] = useState(() => (id ? getLiveStreamById(id) : undefined));

  // Current active tab from URL query params
  const activeTab = (searchParams.get("tab") as DetailTab) || "overview";

  const setActiveTab = (tab: DetailTab) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  // Modals state
  const [isTerminateOpen, setIsTerminateOpen] = useState(false);
  const [isWarnOpen, setIsWarnOpen] = useState(false);

  // Computed data
  const viewerAnalytics = useMemo(() => (id ? getStreamViewerAnalytics(id) : undefined), [id]);
  const giftsData = useMemo(() => (id ? getStreamGiftsData(id) : undefined), [id]);
  const reports = useMemo(() => (id ? getStreamReports(id) : []), [id]);

  if (!stream) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Live Stream Session Not Found</h2>
        <p className="text-xs text-slate-400">
          The broadcast ID <span className="font-mono text-purple-400">{id}</span> does not exist or
          has been permanently pruned.
        </p>
        <button
          type="button"
          onClick={() => navigate("/live-streams")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Live Overseer</span>
        </button>
      </div>
    );
  }

  const handleConfirmTerminate = (data: { reason: string; note: string; suspendHost: boolean }) => {
    try {
      const updated = terminateStreamSession(stream.id, data.reason, data.note);
      setStream({ ...updated });
      toast.error(`Broadcast severed. Live stream "${stream.title}" terminated.`);
    } finally {
      setIsTerminateOpen(false);
    }
  };

  const handleConfirmWarning = (data: {
    reason: string;
    description: string;
    severity: string;
  }) => {
    try {
      const updated = issueStreamWarning(stream.id, data.reason, data.description);
      setStream({ ...updated });
      toast.warning(`Warning banner dispatched to host @${stream.host.username}.`);
    } finally {
      setIsWarnOpen(false);
    }
  };

  const handleToggleChat = () => {
    const nextState = !stream.moderation.chatEnabled;
    const updated = toggleStreamChat(stream.id, nextState);
    setStream({ ...updated });
    if (nextState) {
      toast.success("Live chat enabled for broadcast room.");
    } else {
      toast.warning("Live chat muted and disabled.");
    }
  };

  const tabs: { id: DetailTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: FileText },
    { id: "analytics", label: "Viewer Analytics", icon: TrendingUp },
    { id: "gifts", label: "Gifts & Diamonds", icon: Gift },
    { id: "reports", label: "Reports & Safety", icon: ShieldAlert, badge: reports.length },
    {
      id: "moderation",
      label: "Moderation & Logs",
      icon: Sliders,
      badge: stream.moderation.warningsIssued,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Title & Action Controls */}
      <LiveStreamDetailsHeader
        stream={stream}
        onTerminate={() => setIsTerminateOpen(true)}
        onIssueWarning={() => setIsWarnOpen(true)}
        onToggleChat={handleToggleChat}
      />

      {/* Hero 2-Column Section: Simulated Player + Host Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <LiveStreamPlayerCard stream={stream} />
        </div>
        <div className="lg:col-span-1">
          <LiveStreamHostCard host={stream.host} isLiveNow={stream.status === "LIVE"} />
        </div>
      </div>

      {/* 8-Grid Live Session Telemetry Metrics Strip */}
      <LiveStreamMetricsCards statistics={stream.statistics} />

      {/* Tab Navigation Navigation Strip */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
                isActive
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span
                  className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                    isActive
                      ? "bg-[#6DF8FB] text-[#130538]"
                      : "bg-[#1F1142] text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "overview" && <LiveStreamOverviewTab stream={stream} />}
      {activeTab === "analytics" && viewerAnalytics && (
        <LiveStreamViewerAnalyticsTab analytics={viewerAnalytics} />
      )}
      {activeTab === "gifts" && giftsData && <LiveStreamGiftsTab giftsData={giftsData} />}
      {activeTab === "reports" && (
        <LiveStreamReportsTab reports={reports} onOpenTerminate={() => setIsTerminateOpen(true)} />
      )}
      {activeTab === "moderation" && (
        <LiveStreamModerationTab
          stream={stream}
          onToggleChat={handleToggleChat}
          onOpenWarning={() => setIsWarnOpen(true)}
          onOpenTerminate={() => setIsTerminateOpen(true)}
        />
      )}

      {/* Terminate Modal */}
      <TerminateStreamModal
        isOpen={isTerminateOpen}
        stream={stream}
        onClose={() => setIsTerminateOpen(false)}
        onConfirm={handleConfirmTerminate}
      />

      {/* In-Stream Warning Modal */}
      <IssueWarningModal
        isOpen={isWarnOpen}
        stream={stream}
        onClose={() => setIsWarnOpen(false)}
        onConfirm={handleConfirmWarning}
      />
    </div>
  );
};

export default LiveStreamDetailsPage;
