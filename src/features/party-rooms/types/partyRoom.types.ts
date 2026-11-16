export type PartyRoomStatus = "LIVE" | "REPORTED" | "ENDED" | "TERMINATED";

export type PartyRoomPrivacy = "PUBLIC" | "PASSWORD_PROTECTED" | "AGENCY_EXCLUSIVE";

export type PartyRoomCategory =
  | "Music Lounge"
  | "Friends Zone"
  | "Gaming Club"
  | "Night Talk"
  | "Karaoke"
  | "Dating & Chill"
  | "Community Q&A";

export type ParticipantRole = "HOST" | "CO_HOST" | "SPEAKER" | "AUDIENCE";

export type PartyRoomTab = "ALL" | "LIVE" | "REPORTED" | "ENDED" | "TERMINATED";

export interface PartyRoomHost {
  id: string;
  name: string;
  username: string;
  avatar: string;
  hostCode?: string;
  agency?: {
    id: string;
    name: string;
  } | null;
  verificationStatus: "approved" | "pending" | "rejected" | "VERIFIED";
  accountStatus: "active" | "suspended" | "banned";
  totalEarnings?: number;
  totalRoomsHosted?: number;
}

export interface PartyRoomSeat {
  seatIndex: number; // 1 to 12
  isLocked: boolean;
  participant?: {
    userId: string;
    name: string;
    username: string;
    avatar: string;
    role: ParticipantRole;
    isSpeaking: boolean;
    isMicMuted: boolean;
    joinedSeatAt: string;
    diamondsContributed: number;
  } | null;
}

export interface PartyRoomAudienceMember {
  userId: string;
  name: string;
  username: string;
  avatar: string;
  joinedAt: string;
  diamondsGifted: number;
  isChatBanned?: boolean;
}

export interface PartyRoomReport {
  id: string;
  reporter: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
  targetType: "ROOM" | "SPEAKER" | "HOST";
  targetUser?: string;
  reason:
    | "INAPPROPRIATE_AUDIO"
    | "HARASSMENT"
    | "SPAM"
    | "UNDERAGE"
    | "COPYRIGHT_MUSIC"
    | "HATE_SPEECH"
    | "OTHER";
  description: string;
  status: "PENDING" | "REVIEWED" | "RESOLVED";
  reportedAt: string;
}

export interface PartyRoomActivityLog {
  id: string;
  type:
    | "ROOM_CREATED"
    | "JOINED_AUDIENCE"
    | "LEFT_AUDIENCE"
    | "TOOK_SEAT"
    | "LEFT_SEAT"
    | "MIC_MUTED_BY_ADMIN"
    | "KICKED_FROM_SEAT"
    | "KICKED_FROM_ROOM"
    | "CHAT_MUTED"
    | "GIFT_SENT"
    | "WARNING_ISSUED"
    | "ROOM_CLOSED";
  description: string;
  performedBy?: string;
  targetUser?: string;
  timestamp: string;
}

export interface PartyRoomStatistics {
  totalParticipants: number;
  peakParticipants: number;
  currentAudienceCount: number;
  diamondsReceived: number;
  totalGifts: number;
  totalChatMessages: number;
}

export interface PartyRoomEntity {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  category: PartyRoomCategory;
  privacy: PartyRoomPrivacy;
  status: PartyRoomStatus;
  host: PartyRoomHost;
  totalSeats: number; // e.g. 12 or 8
  occupiedSeats: number;
  seats: PartyRoomSeat[];
  audience: PartyRoomAudienceMember[];
  reports: PartyRoomReport[];
  activityLogs: PartyRoomActivityLog[];
  statistics: PartyRoomStatistics;
  chatEnabled: boolean;
  seatRequestsEnabled: boolean;
  warningsIssued: number;
  terminationReason?: string | null;
  startedAt: string;
  endedAt?: string | null;
  durationSeconds: number;
}

export interface PartyRoomOverallStats {
  totalRooms: number;
  activeRooms: number;
  totalParticipants: number;
  reportedRooms: number;
  terminatedRooms: number;
  totalDiamondsGenerated: number;
}

export interface PartyRoomFilterState {
  search: string;
  tab: PartyRoomTab;
  category: string | "ALL";
  privacy: string | "ALL";
  status: string | "ALL";
  sortBy: "participants" | "diamonds" | "startedAt" | "reports";
  sortOrder: "asc" | "desc";
  page: number;
  pageSize: number;
}

export interface PartyRoomColumnVisibility {
  room: boolean;
  host: boolean;
  participants: boolean;
  diamonds: boolean;
  privacy: boolean;
  status: boolean;
  actions: boolean;
}
