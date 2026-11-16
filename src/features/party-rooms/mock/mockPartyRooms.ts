import {
  PartyRoomEntity,
  PartyRoomOverallStats,
  PartyRoomSeat,
} from "../types/partyRoom.types";

export const INITIAL_OVERALL_STATS: PartyRoomOverallStats = {
  totalRooms: 1284,
  activeRooms: 86,
  totalParticipants: 2450,
  reportedRooms: 12,
  terminatedRooms: 19,
  totalDiamondsGenerated: 4280500,
};

const create12Seats = (
  occupiedCount: number,
  host: { id: string; name: string; username: string; avatar: string }
): PartyRoomSeat[] => {
  const mockSpeakers = [
    {
      name: "Alex Rivera",
      username: "alex_r",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      role: "CO_HOST" as const,
      isSpeaking: true,
      isMicMuted: false,
      diamonds: 3400,
    },
    {
      name: "Maria Khan",
      username: "maria_k",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: true,
      diamonds: 1800,
    },
    {
      name: "David Lee",
      username: "davidlee",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: true,
      isMicMuted: false,
      diamonds: 2200,
    },
    {
      name: "Chloe Bennett",
      username: "chloeb",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: false,
      diamonds: 950,
    },
    {
      name: "Farhan Ali",
      username: "farhan_vip",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: false,
      diamonds: 4100,
    },
    {
      name: "Priya Sen",
      username: "priya_beats",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: true,
      isMicMuted: false,
      diamonds: 1400,
    },
    {
      name: "Tanvir Ahmed",
      username: "tanvir_tales",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: true,
      diamonds: 800,
    },
    {
      name: "Amina Yusuf",
      username: "amina_y",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: false,
      diamonds: 1650,
    },
    {
      name: "Liam Chen",
      username: "liam_c",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: true,
      isMicMuted: false,
      diamonds: 2900,
    },
    {
      name: "Zoya Malik",
      username: "zoyaa",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: true,
      diamonds: 700,
    },
    {
      name: "Kazi Nabil",
      username: "nabil_k",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      role: "SPEAKER" as const,
      isSpeaking: false,
      isMicMuted: false,
      diamonds: 520,
    },
  ];

  const seats: PartyRoomSeat[] = [];

  // Seat 1 is ALWAYS the Room Host
  seats.push({
    seatIndex: 1,
    isLocked: false,
    participant: {
      userId: host.id,
      name: host.name,
      username: host.username,
      avatar: host.avatar,
      role: "HOST",
      isSpeaking: true,
      isMicMuted: false,
      joinedSeatAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      diamondsContributed: 8400,
    },
  });

  // Remaining 11 seats
  for (let i = 2; i <= 12; i++) {
    const isOccupied = i <= occupiedCount;
    if (isOccupied && mockSpeakers[i - 2]) {
      const spk = mockSpeakers[i - 2];
      seats.push({
        seatIndex: i,
        isLocked: false,
        participant: {
          userId: `usr-${100 + i}`,
          name: spk.name,
          username: spk.username,
          avatar: spk.avatar,
          role: spk.role,
          isSpeaking: spk.isSpeaking,
          isMicMuted: spk.isMicMuted,
          joinedSeatAt: new Date(Date.now() - (120 - i * 5) * 60 * 1000).toISOString(),
          diamondsContributed: spk.diamonds,
        },
      });
    } else {
      // Empty or locked slot
      seats.push({
        seatIndex: i,
        isLocked: i === 12, // slot 12 is reserved/locked
        participant: null,
      });
    }
  }

  return seats;
};

let partyRoomsStore: PartyRoomEntity[] = [
  {
    id: "ROOM-8801",
    title: "Music Lounge",
    description: "Live song requests, guitar sessions, and friendly late-night talks with talented voices.",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    category: "Music Lounge",
    privacy: "PUBLIC",
    status: "LIVE",
    host: {
      id: "HOST-1001",
      name: "Sarah Ahmed",
      username: "sarah_live",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8801",
      agency: null,
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 450000,
      totalRoomsHosted: 85,
    },
    totalSeats: 12,
    occupiedSeats: 10,
    seats: create12Seats(10, {
      id: "HOST-1001",
      name: "Sarah Ahmed",
      username: "sarah_live",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [
      {
        userId: "AUD-101",
        name: "Robin Roy",
        username: "robin_r",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
        joinedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
        diamondsGifted: 500,
      },
      {
        userId: "AUD-102",
        name: "Sumi Akter",
        username: "sumi_cute",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
        joinedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        diamondsGifted: 1200,
      },
      {
        userId: "AUD-103",
        name: "Jahid Hasan",
        username: "jahid_vip",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        joinedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        diamondsGifted: 350,
      },
    ],
    reports: [],
    activityLogs: [
      {
        id: "ACT-001",
        type: "ROOM_CREATED",
        description: "Sarah Ahmed initiated room 'Music Lounge' with 12 open mic slots.",
        timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
      {
        id: "ACT-002",
        type: "TOOK_SEAT",
        description: "Alex Rivera assigned Co-Host role and took Seat #2.",
        targetUser: "Alex Rivera",
        timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
      },
      {
        id: "ACT-003",
        type: "GIFT_SENT",
        description: "Farhan Ali sent Magic Castle (1,000 💎) to the stage.",
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      },
    ],
    statistics: {
      totalParticipants: 480,
      peakParticipants: 620,
      currentAudienceCount: 142,
      diamondsReceived: 45200,
      totalGifts: 380,
      totalChatMessages: 3890,
    },
    chatEnabled: true,
    seatRequestsEnabled: true,
    warningsIssued: 0,
    startedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    durationSeconds: 7200,
  },
  {
    id: "ROOM-8802",
    title: "Friends Zone",
    description: "Daily hangout room for friends, banter, voice games, and casual gossip.",
    coverUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&auto=format&fit=crop&q=80",
    category: "Friends Zone",
    privacy: "PUBLIC",
    status: "LIVE",
    host: {
      id: "HOST-1002",
      name: "Rahim Khan",
      username: "rahim_official",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8802",
      agency: { id: "AGENCY-001", name: "Star Creators" },
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 920000,
      totalRoomsHosted: 140,
    },
    totalSeats: 12,
    occupiedSeats: 7,
    seats: create12Seats(7, {
      id: "HOST-1002",
      name: "Rahim Khan",
      username: "rahim_official",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [],
    reports: [],
    activityLogs: [
      {
        id: "ACT-004",
        type: "ROOM_CREATED",
        description: "Rahim Khan opened 'Friends Zone' voice party.",
        timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
    ],
    statistics: {
      totalParticipants: 320,
      peakParticipants: 410,
      currentAudienceCount: 88,
      diamondsReceived: 28400,
      totalGifts: 240,
      totalChatMessages: 1950,
    },
    chatEnabled: true,
    seatRequestsEnabled: true,
    warningsIssued: 0,
    startedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    durationSeconds: 5400,
  },
  {
    id: "ROOM-8803",
    title: "Gaming Club",
    description: "Squad comms for Battle Royale and custom tournament rooms.",
    coverUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
    category: "Gaming Club",
    privacy: "PASSWORD_PROTECTED",
    status: "ENDED",
    host: {
      id: "HOST-1004",
      name: "Arif Hasan",
      username: "arif_live",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8804",
      agency: null,
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 84000,
      totalRoomsHosted: 42,
    },
    totalSeats: 12,
    occupiedSeats: 0,
    seats: create12Seats(0, {
      id: "HOST-1004",
      name: "Arif Hasan",
      username: "arif_live",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [],
    reports: [],
    activityLogs: [
      {
        id: "ACT-005",
        type: "ROOM_CREATED",
        description: "Arif Hasan opened 'Gaming Club'.",
        timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      },
      {
        id: "ACT-006",
        type: "ROOM_CLOSED",
        description: "Room closed naturally after 3 hours.",
        timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      },
    ],
    statistics: {
      totalParticipants: 180,
      peakParticipants: 290,
      currentAudienceCount: 0,
      diamondsReceived: 14200,
      totalGifts: 110,
      totalChatMessages: 840,
    },
    chatEnabled: true,
    seatRequestsEnabled: false,
    warningsIssued: 0,
    startedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    durationSeconds: 10800,
  },
  {
    id: "ROOM-8804",
    title: "Night Talk",
    description: "Late night unfiltered confessions and advice. Flagged for heated verbal argument.",
    coverUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=600&auto=format&fit=crop&q=80",
    category: "Night Talk",
    privacy: "PUBLIC",
    status: "REPORTED",
    host: {
      id: "HOST-1003",
      name: "Nusrat Jahan",
      username: "nusrat_music",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8803",
      agency: { id: "AGENCY-002", name: "Dream Entertainment" },
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 1450000,
      totalRoomsHosted: 195,
    },
    totalSeats: 12,
    occupiedSeats: 9,
    seats: create12Seats(9, {
      id: "HOST-1003",
      name: "Nusrat Jahan",
      username: "nusrat_music",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [],
    reports: [
      {
        id: "REP-P01",
        reporter: {
          id: "USR-99",
          name: "Siam Ahmed",
          username: "siam_99",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        },
        targetType: "SPEAKER",
        targetUser: "David Lee (Seat #4)",
        reason: "HARASSMENT",
        description: "Speaker on seat #4 is using abusive slurs and personal insults continuously.",
        status: "PENDING",
        reportedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      },
      {
        id: "REP-P02",
        reporter: {
          id: "USR-98",
          name: "Tania Roy",
          username: "taniaroy",
          avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        },
        targetType: "ROOM",
        reason: "INAPPROPRIATE_AUDIO",
        description: "Explicit adult sounds played over microphone in public room.",
        status: "PENDING",
        reportedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      },
    ],
    activityLogs: [
      {
        id: "ACT-007",
        type: "ROOM_CREATED",
        description: "Nusrat Jahan opened 'Night Talk'.",
        timestamp: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      },
      {
        id: "ACT-008",
        type: "WARNING_ISSUED",
        description: "Automated audio alert: Explicit audio detected on speaker mic.",
        timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      },
    ],
    statistics: {
      totalParticipants: 560,
      peakParticipants: 710,
      currentAudienceCount: 210,
      diamondsReceived: 54100,
      totalGifts: 490,
      totalChatMessages: 4120,
    },
    chatEnabled: true,
    seatRequestsEnabled: true,
    warningsIssued: 1,
    startedAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    durationSeconds: 4500,
  },
  {
    id: "ROOM-8805",
    title: "Karaoke Nonstop 🎤",
    description: "Sing your favorite songs, duet battles, and live vocal ratings.",
    coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80",
    category: "Karaoke",
    privacy: "PUBLIC",
    status: "LIVE",
    host: {
      id: "HOST-1005",
      name: "Maya Lin",
      username: "maya_acoustic",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8805",
      agency: null,
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 680000,
      totalRoomsHosted: 110,
    },
    totalSeats: 12,
    occupiedSeats: 11,
    seats: create12Seats(11, {
      id: "HOST-1005",
      name: "Maya Lin",
      username: "maya_acoustic",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [],
    reports: [],
    activityLogs: [],
    statistics: {
      totalParticipants: 620,
      peakParticipants: 840,
      currentAudienceCount: 310,
      diamondsReceived: 82000,
      totalGifts: 750,
      totalChatMessages: 6400,
    },
    chatEnabled: true,
    seatRequestsEnabled: true,
    warningsIssued: 0,
    startedAt: new Date(Date.now() - 100 * 60 * 1000).toISOString(),
    durationSeconds: 6000,
  },
  {
    id: "ROOM-8806",
    title: "Star Creators Agency Lounge 👑",
    description: "Exclusive talent discussion & strategy meeting for Star Creators hosts.",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80",
    category: "Community Q&A",
    privacy: "AGENCY_EXCLUSIVE",
    status: "LIVE",
    host: {
      id: "HOST-1007",
      name: "Priya Sen",
      username: "priya_beats",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      hostCode: "HST-8807",
      agency: { id: "AGENCY-001", name: "Star Creators" },
      verificationStatus: "approved",
      accountStatus: "active",
      totalEarnings: 820000,
      totalRoomsHosted: 95,
    },
    totalSeats: 12,
    occupiedSeats: 8,
    seats: create12Seats(8, {
      id: "HOST-1007",
      name: "Priya Sen",
      username: "priya_beats",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    }),
    audience: [],
    reports: [],
    activityLogs: [],
    statistics: {
      totalParticipants: 190,
      peakParticipants: 240,
      currentAudienceCount: 65,
      diamondsReceived: 38000,
      totalGifts: 290,
      totalChatMessages: 1800,
    },
    chatEnabled: true,
    seatRequestsEnabled: true,
    warningsIssued: 0,
    startedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    durationSeconds: 2400,
  },
];

// Selectors
export const getPartyRooms = (): PartyRoomEntity[] => {
  return [...partyRoomsStore];
};

export const getPartyRoomById = (id: string): PartyRoomEntity | undefined => {
  return partyRoomsStore.find((r) => r.id === id);
};

export const getPartyRoomOverallStats = (): PartyRoomOverallStats => {
  const active = partyRoomsStore.filter((r) => r.status === "LIVE" || r.status === "REPORTED").length;
  const reported = partyRoomsStore.filter((r) => r.status === "REPORTED" || r.reports.length > 0).length;
  const terminated = partyRoomsStore.filter((r) => r.status === "TERMINATED").length;

  return {
    ...INITIAL_OVERALL_STATS,
    activeRooms: active || INITIAL_OVERALL_STATS.activeRooms,
    reportedRooms: reported || INITIAL_OVERALL_STATS.reportedRooms,
    terminatedRooms: terminated || INITIAL_OVERALL_STATS.terminatedRooms,
  };
};

// Moderation Actions
export const muteParticipantMic = (
  roomId: string,
  seatIndex: number,
  mute: boolean,
  performedBy: string = "Admin"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const updatedSeats = room.seats.map((seat) => {
    if (seat.seatIndex === seatIndex && seat.participant) {
      return {
        ...seat,
        participant: {
          ...seat.participant,
          isMicMuted: mute,
          isSpeaking: mute ? false : seat.participant.isSpeaking,
        },
      };
    }
    return seat;
  });

  const seatTarget = room.seats.find((s) => s.seatIndex === seatIndex)?.participant?.name || `Seat #${seatIndex}`;
  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "MIC_MUTED_BY_ADMIN" as const,
    description: mute
      ? `Administrator muted microphone of ${seatTarget}.`
      : `Administrator restored microphone of ${seatTarget}.`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    seats: updatedSeats,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const kickParticipantFromSeat = (
  roomId: string,
  seatIndex: number,
  reason: string = "Moved by administrator",
  performedBy: string = "Admin"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const target = room.seats.find((s) => s.seatIndex === seatIndex)?.participant;

  const updatedSeats = room.seats.map((seat) => {
    if (seat.seatIndex === seatIndex) {
      return {
        ...seat,
        participant: null,
      };
    }
    return seat;
  });

  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "KICKED_FROM_SEAT" as const,
    description: `Dropped ${target?.name || `Seat #${seatIndex}`} from mic to audience (${reason}).`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    seats: updatedSeats,
    occupiedSeats: Math.max(0, room.occupiedSeats - 1),
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const closePartyRoom = (
  roomId: string,
  reason: string,
  note?: string,
  performedBy: string = "Platform Administrator"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "ROOM_CLOSED" as const,
    description: `Room forcibly severed and terminated: ${reason}. Note: ${note || "None"}`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    status: "TERMINATED",
    endedAt: new Date().toISOString(),
    terminationReason: reason,
    chatEnabled: false,
    seatRequestsEnabled: false,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const togglePartyRoomChat = (
  roomId: string,
  enabled: boolean,
  performedBy: string = "Admin"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "CHAT_MUTED" as const,
    description: enabled ? "Room chat enabled." : "Room chat muted and frozen.",
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    chatEnabled: enabled,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const toggleSeatLock = (
  roomId: string,
  seatIndex: number,
  isLocked: boolean,
  performedBy: string = "Admin"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const updatedSeats = room.seats.map((s) => {
    if (s.seatIndex === seatIndex) {
      return {
        ...s,
        isLocked,
        participant: isLocked ? null : s.participant,
      };
    }
    return s;
  });

  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "WARNING_ISSUED" as const,
    description: isLocked
      ? `Seat #${seatIndex} locked by administrator.`
      : `Seat #${seatIndex} unlocked by administrator.`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    seats: updatedSeats,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const kickAudienceMember = (
  roomId: string,
  userId: string,
  performedBy: string = "Admin"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const member = room.audience.find((a) => a.userId === userId);
  const updatedAudience = room.audience.filter((a) => a.userId !== userId);

  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "KICKED_FROM_ROOM" as const,
    description: `Audience listener ${member?.name || userId} kicked from room.`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    audience: updatedAudience,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const resolvePartyRoomReport = (
  roomId: string,
  reportId: string,
  status: "RESOLVED" | "REVIEWED" = "RESOLVED"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const updatedReports = room.reports.map((rep) => {
    if (rep.id === reportId) {
      return { ...rep, status };
    }
    return rep;
  });

  const updated: PartyRoomEntity = {
    ...room,
    reports: updatedReports,
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};

export const issuePartyRoomWarning = (
  roomId: string,
  reason: string,
  performedBy: string = "Platform Safety"
): PartyRoomEntity => {
  const index = partyRoomsStore.findIndex((r) => r.id === roomId);
  if (index === -1) throw new Error("Room not found");

  const room = partyRoomsStore[index];
  const newLog = {
    id: `ACT-${Date.now().toString().slice(-4)}`,
    type: "WARNING_ISSUED" as const,
    description: `Official moderation warning issued: ${reason}`,
    performedBy,
    timestamp: new Date().toISOString(),
  };

  const updated: PartyRoomEntity = {
    ...room,
    warningsIssued: room.warningsIssued + 1,
    activityLogs: [newLog, ...room.activityLogs],
  };

  partyRoomsStore = [
    ...partyRoomsStore.slice(0, index),
    updated,
    ...partyRoomsStore.slice(index + 1),
  ];

  return updated;
};
