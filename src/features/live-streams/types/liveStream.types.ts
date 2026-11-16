export type LiveStreamStatus = "LIVE" | "ENDED" | "TERMINATED";

export type LiveStreamCategory =
  | "Entertainment"
  | "Gaming"
  | "Talk Show"
  | "Music"
  | "Social"
  | "Dancing"
  | "PK Battle";

export type LiveListTab = "ALL" | "LIVE" | "REPORTED" | "ENDED" | "TERMINATED";

export interface LiveStreamHost {
  id: string;
  name: string;
  username: string;
  avatar: string;
  email?: string;
  registrationType: "INDIVIDUAL" | "AGENCY";
  verificationStatus?: "approved" | "pending" | "rejected" | "VERIFIED";
  accountStatus?: "active" | "suspended" | "banned" | "ACTIVE";
  agency?: {
    id: string;
    name: string;
    code?: string;
  } | null;
  totalEarnings?: number;
  totalReports?: number;
  totalLiveSessions?: number;
}

export interface LiveStreamStatistics {
  currentViewers: number;
  peakViewers: number;
  totalUniqueViewers: number;
  diamondsReceived: number;
  totalGifts: number;
  totalComments: number;
  newFollowers: number;
  averageWatchDurationSeconds: number;
}

export interface LiveModerationAction {
  id: string;
  type: "WARNING" | "TERMINATE" | "CHAT_TOGGLE" | "NOTE";
  reason?: string;
  description: string;
  performedBy: string;
  performedAt: string;
}

export interface LiveStreamModeration {
  chatEnabled: boolean;
  warningsIssued: number;
  terminationReason?: string | null;
  actions?: LiveModerationAction[];
}

export interface LiveStreamEntity {
  id: string;
  title: string;
  description?: string;
  thumbnail: string;
  category: string;
  host: LiveStreamHost;
  registrationType: "INDIVIDUAL" | "AGENCY";
  agency?: {
    id: string;
    name: string;
    code?: string;
  } | null;
  status: LiveStreamStatus;
  currentViewers: number;
  peakViewers: number;
  diamondsReceived: number;
  totalReports: number;
  startedAt: string;
  endedAt?: string | null;
  durationSeconds: number;
  terminationReason?: string | null;
  statistics: LiveStreamStatistics;
  moderation: LiveStreamModeration;
  resolution?: string;
  bitrate?: number;
  serverRegion?: string;
}

export interface LiveOverallStatistics {
  totalSessions: number;
  currentlyLive: number;
  totalLiveViewers: number;
  peakConcurrentViewers: number;
  reportedSessions: number;
  terminatedSessions: number;
  todaySessions: number;
  totalDiamondsReceived: number;
}

export interface LiveViewerAnalytics {
  summary: {
    currentViewers: number;
    peakViewers: number;
    totalUniqueViewers: number;
    averageWatchDurationSeconds: number;
    totalJoins: number;
    totalLeaves: number;
  };
  chart: Array<{
    time: string;
    viewers: number;
  }>;
}

export interface LiveReportItem {
  id: string;
  reporter: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  reason:
    | "INAPPROPRIATE_CONTENT"
    | "HARASSMENT"
    | "SPAM"
    | "UNDERAGE"
    | "COPYRIGHT"
    | "VIOLENCE"
    | "OTHER";
  description: string;
  status: "PENDING" | "REVIEWED" | "RESOLVED";
  reportedAt: string;
}

export interface LiveGiftSender {
  userId: string;
  name: string;
  username: string;
  avatar: string;
  diamondsSent: number;
  giftsSent: number;
}

export interface LiveGiftHistoryItem {
  id: string;
  sender: string;
  senderAvatar?: string;
  gift: {
    name: string;
    image: string;
    diamondValue: number;
  };
  quantity: number;
  totalDiamonds: number;
  sentAt: string;
}

export interface LiveGiftsData {
  summary: {
    totalDiamonds: number;
    totalGifts: number;
    uniqueSenders: number;
    averageGiftValue: number;
  };
  topGiftSenders: LiveGiftSender[];
  giftHistory: LiveGiftHistoryItem[];
}

export interface LiveStreamFilterState {
  search: string;
  tab: LiveListTab;
  status: LiveStreamStatus | "ALL";
  category: string | "ALL";
  affiliation: "ALL" | "INDIVIDUAL" | "AGENCY";
  hasReports: "ALL" | "YES" | "NO";
  sortBy: "currentViewers" | "diamondsReceived" | "startedAt" | "durationSeconds" | "totalReports";
  sortOrder: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface LiveStreamColumnVisibility {
  stream: boolean;
  host: boolean;
  audience: boolean;
  diamonds: boolean;
  duration: boolean;
  reports: boolean;
  status: boolean;
  actions: boolean;
}
