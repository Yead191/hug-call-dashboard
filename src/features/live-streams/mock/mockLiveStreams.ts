import {
  LiveStreamEntity,
  LiveOverallStatistics,
  LiveViewerAnalytics,
  LiveReportItem,
  LiveGiftsData,
} from "../types/liveStream.types";

export const INITIAL_OVERALL_STATS: LiveOverallStatistics = {
  totalSessions: 12840,
  currentlyLive: 86,
  totalLiveViewers: 24580,
  peakConcurrentViewers: 32150,
  reportedSessions: 12,
  terminatedSessions: 34,
  todaySessions: 245,
  totalDiamondsReceived: 8456200,
};

let liveStreamsStore: LiveStreamEntity[] = [
  {
    id: "LIVE-2026-001",
    title: "Late Night Music & Chill Vibes",
    description: "Relaxing acoustic tunes, live vocal requests, conversation and late-night entertainment with Sarah.",
    thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80",
    category: "Entertainment",
    host: {
      id: "HOST-1001",
      name: "Sarah Ahmed",
      username: "sarah_live",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      email: "sarah@hugcall.live",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: null,
      totalEarnings: 450000,
      totalReports: 5,
      totalLiveSessions: 128,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "LIVE",
    currentViewers: 1284,
    peakViewers: 2450,
    diamondsReceived: 18500,
    totalReports: 0,
    startedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    durationSeconds: 10800,
    statistics: {
      currentViewers: 1284,
      peakViewers: 2450,
      totalUniqueViewers: 8500,
      diamondsReceived: 18500,
      totalGifts: 427,
      totalComments: 4520,
      newFollowers: 186,
      averageWatchDurationSeconds: 420,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p60",
    bitrate: 4500,
    serverRegion: "SG-1 (Singapore Central)",
  },
  {
    id: "LIVE-2026-002",
    title: "Gaming With Friends - Ranked Matches 🎮",
    description: "Road to Grandmaster squad games with voice comms. High adrenaline clutch moments!",
    thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
    category: "Gaming",
    host: {
      id: "HOST-1002",
      name: "Rahim Khan",
      username: "rahim_official",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      email: "rahim@starcreators.agency",
      registrationType: "AGENCY",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: { id: "AGENCY-001", name: "Star Creators", code: "AGN-101" },
      totalEarnings: 920000,
      totalReports: 7,
      totalLiveSessions: 240,
    },
    registrationType: "AGENCY",
    agency: { id: "AGENCY-001", name: "Star Creators", code: "AGN-101" },
    status: "LIVE",
    currentViewers: 850,
    peakViewers: 1200,
    diamondsReceived: 32000,
    totalReports: 3,
    startedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    durationSeconds: 7200,
    statistics: {
      currentViewers: 850,
      peakViewers: 1200,
      totalUniqueViewers: 4200,
      diamondsReceived: 32000,
      totalGifts: 310,
      totalComments: 2890,
      newFollowers: 95,
      averageWatchDurationSeconds: 340,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 1,
      terminationReason: null,
      actions: [
        {
          id: "MOD-002",
          type: "WARNING",
          reason: "LANGUAGE_GUIDELINES",
          description: "Moderator issued warning: Inappropriate abusive language reported in team audio.",
          performedBy: "Admin Super (Super Admin)",
          performedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
      ],
    },
    resolution: "1080p60",
    bitrate: 6000,
    serverRegion: "SG-2 (East Asia Edge)",
  },
  {
    id: "LIVE-2026-003",
    title: "Evening Talk Show & Talent Hunt 🎙️",
    description: "Special celebrity guests, listener call-ins, and talent performances across the region.",
    thumbnail: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=600&auto=format&fit=crop&q=80",
    category: "Talk Show",
    host: {
      id: "HOST-1003",
      name: "Nusrat Jahan",
      username: "nusrat_music",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "nusrat@dreament.com",
      registrationType: "AGENCY",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: { id: "AGENCY-002", name: "Dream Entertainment", code: "AGN-102" },
      totalEarnings: 1450000,
      totalReports: 2,
      totalLiveSessions: 380,
    },
    registrationType: "AGENCY",
    agency: { id: "AGENCY-002", name: "Dream Entertainment", code: "AGN-102" },
    status: "ENDED",
    currentViewers: 0,
    peakViewers: 3400,
    diamondsReceived: 65000,
    totalReports: 1,
    startedAt: new Date(Date.now() - 7 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    durationSeconds: 6300,
    statistics: {
      currentViewers: 0,
      peakViewers: 3400,
      totalUniqueViewers: 12500,
      diamondsReceived: 65000,
      totalGifts: 890,
      totalComments: 9400,
      newFollowers: 340,
      averageWatchDurationSeconds: 520,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p30",
    bitrate: 4000,
    serverRegion: "IN-1 (Mumbai Gateway)",
  },
  {
    id: "LIVE-2026-004",
    title: "Open Discussion & Community QnA",
    description: "Community discussion room. Forcibly shut down by Trust & Safety due to guideline violations.",
    thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&auto=format&fit=crop&q=80",
    category: "Social",
    host: {
      id: "HOST-1004",
      name: "Arif Hasan",
      username: "arif_live",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      email: "arif@example.com",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "suspended",
      agency: null,
      totalEarnings: 84000,
      totalReports: 18,
      totalLiveSessions: 42,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "TERMINATED",
    currentViewers: 0,
    peakViewers: 980,
    diamondsReceived: 1200,
    totalReports: 8,
    startedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
    durationSeconds: 2700,
    terminationReason: "COMMUNITY_GUIDELINE_VIOLATION",
    statistics: {
      currentViewers: 0,
      peakViewers: 980,
      totalUniqueViewers: 1900,
      diamondsReceived: 1200,
      totalGifts: 15,
      totalComments: 450,
      newFollowers: 4,
      averageWatchDurationSeconds: 150,
    },
    moderation: {
      chatEnabled: false,
      warningsIssued: 2,
      terminationReason: "COMMUNITY_GUIDELINE_VIOLATION",
      actions: [
        {
          id: "MOD-003",
          type: "WARNING",
          reason: "HARASSMENT",
          description: "First automated warning: Severe verbal altercation detected.",
          performedBy: "Trust & Safety Bot",
          performedAt: new Date(Date.now() - 9.5 * 3600 * 1000).toISOString(),
        },
        {
          id: "MOD-004",
          type: "TERMINATE",
          reason: "COMMUNITY_GUIDELINE_VIOLATION",
          description: "Administrative emergency termination executed. Stream broadcast severed and host suspended.",
          performedBy: "Chief Moderator (Admin)",
          performedAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
        },
      ],
    },
    resolution: "720p30",
    bitrate: 2500,
    serverRegion: "SG-1 (Singapore Central)",
  },
  {
    id: "LIVE-2026-005",
    title: "Acoustic Guitar Sessions & Song Requests 🎸",
    description: "Playing top Billboard hits, unplugged Hindi and Bengali classics with live fingerstyle guitar.",
    thumbnail: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    category: "Music",
    host: {
      id: "HOST-1005",
      name: "Maya Lin",
      username: "maya_acoustic",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      email: "maya@livehug.com",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: null,
      totalEarnings: 680000,
      totalReports: 0,
      totalLiveSessions: 165,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "LIVE",
    currentViewers: 2120,
    peakViewers: 3100,
    diamondsReceived: 45000,
    totalReports: 0,
    startedAt: new Date(Date.now() - 1.5 * 3600 * 1000).toISOString(),
    durationSeconds: 5400,
    statistics: {
      currentViewers: 2120,
      peakViewers: 3100,
      totalUniqueViewers: 9400,
      diamondsReceived: 45000,
      totalGifts: 620,
      totalComments: 6100,
      newFollowers: 280,
      averageWatchDurationSeconds: 490,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p60",
    bitrate: 5000,
    serverRegion: "SG-1 (Singapore Central)",
  },
  {
    id: "LIVE-2026-006",
    title: "Epic PK Battle: Team Fire vs Team Ice 🔥❄️",
    description: "Double host split screen PK challenge. Winner gets 100k bonus diamond prize pool!",
    thumbnail: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80",
    category: "PK Battle",
    host: {
      id: "HOST-1006",
      name: "Tariq Aziz",
      username: "tariq_pk",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
      email: "tariq@apextalent.com",
      registrationType: "AGENCY",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: { id: "AGENCY-003", name: "Apex Media", code: "AGN-103" },
      totalEarnings: 2100000,
      totalReports: 4,
      totalLiveSessions: 410,
    },
    registrationType: "AGENCY",
    agency: { id: "AGENCY-003", name: "Apex Media", code: "AGN-103" },
    status: "LIVE",
    currentViewers: 4200,
    peakViewers: 6800,
    diamondsReceived: 115000,
    totalReports: 2,
    startedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    durationSeconds: 2700,
    statistics: {
      currentViewers: 4200,
      peakViewers: 6800,
      totalUniqueViewers: 18400,
      diamondsReceived: 115000,
      totalGifts: 1840,
      totalComments: 14200,
      newFollowers: 610,
      averageWatchDurationSeconds: 580,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p60",
    bitrate: 6500,
    serverRegion: "SG-2 (East Asia Edge)",
  },
  {
    id: "LIVE-2026-007",
    title: "DJ Club Beats & Dance Floor Remixes 🎧",
    description: "Friday night EDM, electronic party anthems, and bass boost dance music stream.",
    thumbnail: "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=600&auto=format&fit=crop&q=80",
    category: "Dancing",
    host: {
      id: "HOST-1007",
      name: "Priya Sen",
      username: "priya_beats",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      email: "priya@starcreators.agency",
      registrationType: "AGENCY",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: { id: "AGENCY-001", name: "Star Creators", code: "AGN-101" },
      totalEarnings: 820000,
      totalReports: 1,
      totalLiveSessions: 195,
    },
    registrationType: "AGENCY",
    agency: { id: "AGENCY-001", name: "Star Creators", code: "AGN-101" },
    status: "LIVE",
    currentViewers: 1890,
    peakViewers: 2900,
    diamondsReceived: 28000,
    totalReports: 0,
    startedAt: new Date(Date.now() - 2.5 * 3600 * 1000).toISOString(),
    durationSeconds: 9000,
    statistics: {
      currentViewers: 1890,
      peakViewers: 2900,
      totalUniqueViewers: 7600,
      diamondsReceived: 28000,
      totalGifts: 480,
      totalComments: 5100,
      newFollowers: 210,
      averageWatchDurationSeconds: 460,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p60",
    bitrate: 5500,
    serverRegion: "IN-1 (Mumbai Gateway)",
  },
  {
    id: "LIVE-2026-008",
    title: "Late Night Mystery Podcast & Storytelling",
    description: "Urban legends, real-life unsolved mysteries, and voice roleplays.",
    thumbnail: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop&q=80",
    category: "Talk Show",
    host: {
      id: "HOST-1008",
      name: "Tanvir Ahmed",
      username: "tanvir_tales",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      email: "tanvir@hugcall.live",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: null,
      totalEarnings: 310000,
      totalReports: 0,
      totalLiveSessions: 75,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "ENDED",
    currentViewers: 0,
    peakViewers: 1400,
    diamondsReceived: 18000,
    totalReports: 0,
    startedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    durationSeconds: 7200,
    statistics: {
      currentViewers: 0,
      peakViewers: 1400,
      totalUniqueViewers: 3900,
      diamondsReceived: 18000,
      totalGifts: 230,
      totalComments: 1850,
      newFollowers: 85,
      averageWatchDurationSeconds: 410,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "720p30",
    bitrate: 3000,
    serverRegion: "SG-1 (Singapore Central)",
  },
  {
    id: "LIVE-2026-009",
    title: "Aggressive Political Debates - Unfiltered",
    description: "Repeated violations of anti-hate and community harassment policies.",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80",
    category: "Social",
    host: {
      id: "HOST-1009",
      name: "Kamran Malik",
      username: "kamran_voice",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
      email: "kamran@talkline.org",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "banned",
      agency: null,
      totalEarnings: 95000,
      totalReports: 32,
      totalLiveSessions: 54,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "TERMINATED",
    currentViewers: 0,
    peakViewers: 1850,
    diamondsReceived: 3400,
    totalReports: 14,
    startedAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    endedAt: new Date(Date.now() - 13 * 3600 * 1000).toISOString(),
    durationSeconds: 3600,
    terminationReason: "HARASSMENT_AND_HATE_SPEECH",
    statistics: {
      currentViewers: 0,
      peakViewers: 1850,
      totalUniqueViewers: 4200,
      diamondsReceived: 3400,
      totalGifts: 48,
      totalComments: 1240,
      newFollowers: 12,
      averageWatchDurationSeconds: 180,
    },
    moderation: {
      chatEnabled: false,
      warningsIssued: 3,
      terminationReason: "HARASSMENT_AND_HATE_SPEECH",
      actions: [
        {
          id: "MOD-005",
          type: "WARNING",
          reason: "HATE_SPEECH",
          description: "First automated penalty warning issued.",
          performedBy: "Automated Safety AI",
          performedAt: new Date(Date.now() - 13.8 * 3600 * 1000).toISOString(),
        },
        {
          id: "MOD-006",
          type: "TERMINATE",
          reason: "HARASSMENT_AND_HATE_SPEECH",
          description: "Administrative permanent ban & immediate stream severance applied.",
          performedBy: "Trust & Safety Lead (Admin)",
          performedAt: new Date(Date.now() - 13 * 3600 * 1000).toISOString(),
        },
      ],
    },
    resolution: "720p30",
    bitrate: 2800,
    serverRegion: "SG-1 (Singapore Central)",
  },
  {
    id: "LIVE-2026-010",
    title: "Cooking Traditional Desi Street Food Live 🍲",
    description: "Making authentic Biryani and kebabs from scratch. Answering live viewer culinary questions!",
    thumbnail: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80",
    category: "Entertainment",
    host: {
      id: "HOST-1010",
      name: "Rubina Akhtar",
      username: "rubina_chef",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      email: "rubina@desicook.com",
      registrationType: "INDIVIDUAL",
      verificationStatus: "approved",
      accountStatus: "active",
      agency: null,
      totalEarnings: 290000,
      totalReports: 0,
      totalLiveSessions: 94,
    },
    registrationType: "INDIVIDUAL",
    agency: null,
    status: "LIVE",
    currentViewers: 640,
    peakViewers: 1100,
    diamondsReceived: 9200,
    totalReports: 0,
    startedAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    durationSeconds: 3600,
    statistics: {
      currentViewers: 640,
      peakViewers: 1100,
      totalUniqueViewers: 2800,
      diamondsReceived: 9200,
      totalGifts: 195,
      totalComments: 1420,
      newFollowers: 76,
      averageWatchDurationSeconds: 380,
    },
    moderation: {
      chatEnabled: true,
      warningsIssued: 0,
      terminationReason: null,
      actions: [],
    },
    resolution: "1080p30",
    bitrate: 4200,
    serverRegion: "SG-1 (Singapore Central)",
  },
];

// Demo Gift History
export const DEFAULT_GIFT_DATA: LiveGiftsData = {
  summary: {
    totalDiamonds: 18500,
    totalGifts: 427,
    uniqueSenders: 186,
    averageGiftValue: 43,
  },
  topGiftSenders: [
    {
      userId: "USER-1001",
      name: "John Smith",
      username: "john_smith",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      diamondsSent: 4500,
      giftsSent: 45,
    },
    {
      userId: "USER-1002",
      name: "Maria Khan",
      username: "maria_k",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      diamondsSent: 3200,
      giftsSent: 38,
    },
    {
      userId: "USER-1005",
      name: "Farhan Ali",
      username: "farhan_vip",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
      diamondsSent: 2800,
      giftsSent: 22,
    },
    {
      userId: "USER-1008",
      name: "Chloe Bennett",
      username: "chloeb",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      diamondsSent: 1950,
      giftsSent: 16,
    },
  ],
  giftHistory: [
    {
      id: "GIFT-TX-001",
      sender: "John Smith",
      senderAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      gift: {
        name: "Diamond Crown",
        image: "👑",
        diamondValue: 100,
      },
      quantity: 5,
      totalDiamonds: 500,
      sentAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
    {
      id: "GIFT-TX-002",
      sender: "Maria Khan",
      senderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      gift: {
        name: "Golden Rose",
        image: "🌹",
        diamondValue: 50,
      },
      quantity: 10,
      totalDiamonds: 500,
      sentAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
    {
      id: "GIFT-TX-003",
      sender: "Farhan Ali",
      senderAvatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
      gift: {
        name: "Sports Car Rocket",
        image: "🏎️",
        diamondValue: 500,
      },
      quantity: 2,
      totalDiamonds: 1000,
      sentAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    },
    {
      id: "GIFT-TX-004",
      sender: "Chloe Bennett",
      senderAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
      gift: {
        name: "Magic Castle",
        image: "🏰",
        diamondValue: 1000,
      },
      quantity: 1,
      totalDiamonds: 1000,
      sentAt: new Date(Date.now() - 58 * 60 * 1000).toISOString(),
    },
  ],
};

// Demo Reports Data
export const DEFAULT_REPORTS_DATA: LiveReportItem[] = [
  {
    id: "REPORT-001",
    reporter: {
      id: "USER-1001",
      name: "John Smith",
      username: "john_smith",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    },
    reason: "INAPPROPRIATE_CONTENT",
    description: "Reported provocative and inappropriate behavior during the broadcast session.",
    status: "PENDING",
    reportedAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
  },
  {
    id: "REPORT-002",
    reporter: {
      id: "USER-1002",
      name: "Maria Khan",
      username: "maria_k",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    },
    reason: "HARASSMENT",
    description: "Audience member reported repeated abusive comments targeted at co-host in PK battle.",
    status: "REVIEWED",
    reportedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "REPORT-003",
    reporter: {
      id: "USER-1003",
      name: "David Lee",
      username: "davidlee",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    reason: "SPAM",
    description: "Repeated external third-party promotional links and spamming in stream comments.",
    status: "RESOLVED",
    reportedAt: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
  },
];

// Demo Viewer Analytics Data
export const DEFAULT_VIEWER_ANALYTICS: LiveViewerAnalytics = {
  summary: {
    currentViewers: 1284,
    peakViewers: 2450,
    totalUniqueViewers: 8500,
    averageWatchDurationSeconds: 420,
    totalJoins: 9200,
    totalLeaves: 7916,
  },
  chart: [
    { time: "12:30", viewers: 120 },
    { time: "12:45", viewers: 350 },
    { time: "13:00", viewers: 680 },
    { time: "13:15", viewers: 950 },
    { time: "13:30", viewers: 1450 },
    { time: "13:45", viewers: 2100 },
    { time: "14:00", viewers: 2450 },
    { time: "14:15", viewers: 1800 },
    { time: "14:30", viewers: 1284 },
  ],
};

// Store Selectors & Mutations
export const getLiveStreams = (): LiveStreamEntity[] => {
  return [...liveStreamsStore];
};

export const getLiveStreamById = (id: string): LiveStreamEntity | undefined => {
  return liveStreamsStore.find((s) => s.id === id);
};

export const getLiveOverallStats = (): LiveOverallStatistics => {
  const liveList = liveStreamsStore.filter((s) => s.status === "LIVE");
  const totalViewers = liveList.reduce((acc, s) => acc + s.currentViewers, 0);
  const totalDiamonds = liveStreamsStore.reduce((acc, s) => acc + s.diamondsReceived, 0);
  const reported = liveStreamsStore.filter((s) => s.totalReports > 0).length;
  const terminated = liveStreamsStore.filter((s) => s.status === "TERMINATED").length;

  return {
    ...INITIAL_OVERALL_STATS,
    currentlyLive: liveList.length,
    totalLiveViewers: totalViewers || INITIAL_OVERALL_STATS.totalLiveViewers,
    reportedSessions: reported || INITIAL_OVERALL_STATS.reportedSessions,
    terminatedSessions: terminated || INITIAL_OVERALL_STATS.terminatedSessions,
    totalDiamondsReceived: totalDiamonds || INITIAL_OVERALL_STATS.totalDiamondsReceived,
  };
};

export const getStreamViewerAnalytics = (streamId: string): LiveViewerAnalytics => {
  const stream = getLiveStreamById(streamId);
  if (!stream) return DEFAULT_VIEWER_ANALYTICS;

  return {
    summary: {
      currentViewers: stream.currentViewers,
      peakViewers: stream.peakViewers,
      totalUniqueViewers: stream.statistics.totalUniqueViewers,
      averageWatchDurationSeconds: stream.statistics.averageWatchDurationSeconds,
      totalJoins: Math.floor(stream.statistics.totalUniqueViewers * 1.1),
      totalLeaves: Math.floor(stream.statistics.totalUniqueViewers * 0.95),
    },
    chart: DEFAULT_VIEWER_ANALYTICS.chart.map((pt) => ({
      ...pt,
      viewers: Math.max(50, Math.floor((pt.viewers / 2450) * (stream.peakViewers || 1000))),
    })),
  };
};

export const getStreamGiftsData = (streamId: string): LiveGiftsData => {
  const stream = getLiveStreamById(streamId);
  if (!stream) return DEFAULT_GIFT_DATA;

  return {
    ...DEFAULT_GIFT_DATA,
    summary: {
      ...DEFAULT_GIFT_DATA.summary,
      totalDiamonds: stream.diamondsReceived,
      totalGifts: stream.statistics.totalGifts,
    },
  };
};

export const getStreamReports = (streamId: string): LiveReportItem[] => {
  const stream = getLiveStreamById(streamId);
  if (!stream || stream.totalReports === 0) return [];
  return DEFAULT_REPORTS_DATA.slice(0, stream.totalReports);
};

export const terminateStreamSession = (
  id: string,
  reason: string,
  description?: string,
  performedBy: string = "Platform Administrator"
): LiveStreamEntity => {
  const index = liveStreamsStore.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Stream not found");

  const current = liveStreamsStore[index];
  const newAction = {
    id: `MOD-${Date.now().toString().slice(-4)}`,
    type: "TERMINATE" as const,
    reason,
    description: description || `Severed live broadcast session: ${reason}`,
    performedBy,
    performedAt: new Date().toISOString(),
  };

  const updated: LiveStreamEntity = {
    ...current,
    status: "TERMINATED",
    currentViewers: 0,
    endedAt: new Date().toISOString(),
    terminationReason: reason,
    moderation: {
      ...current.moderation,
      chatEnabled: false,
      terminationReason: reason,
      actions: [newAction, ...(current.moderation.actions || [])],
    },
  };

  liveStreamsStore = [
    ...liveStreamsStore.slice(0, index),
    updated,
    ...liveStreamsStore.slice(index + 1),
  ];

  return updated;
};

export const issueStreamWarning = (
  id: string,
  reason: string,
  description: string,
  performedBy: string = "Platform Administrator"
): LiveStreamEntity => {
  const index = liveStreamsStore.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Stream not found");

  const current = liveStreamsStore[index];
  const newAction = {
    id: `MOD-${Date.now().toString().slice(-4)}`,
    type: "WARNING" as const,
    reason,
    description,
    performedBy,
    performedAt: new Date().toISOString(),
  };

  const updated: LiveStreamEntity = {
    ...current,
    moderation: {
      ...current.moderation,
      warningsIssued: current.moderation.warningsIssued + 1,
      actions: [newAction, ...(current.moderation.actions || [])],
    },
  };

  liveStreamsStore = [
    ...liveStreamsStore.slice(0, index),
    updated,
    ...liveStreamsStore.slice(index + 1),
  ];

  return updated;
};

export const toggleStreamChat = (
  id: string,
  enabled: boolean,
  performedBy: string = "Platform Administrator"
): LiveStreamEntity => {
  const index = liveStreamsStore.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Stream not found");

  const current = liveStreamsStore[index];
  const newAction = {
    id: `MOD-${Date.now().toString().slice(-4)}`,
    type: "CHAT_TOGGLE" as const,
    description: enabled ? "Chat room enabled by administrator" : "Chat room muted / disabled by administrator",
    performedBy,
    performedAt: new Date().toISOString(),
  };

  const updated: LiveStreamEntity = {
    ...current,
    moderation: {
      ...current.moderation,
      chatEnabled: enabled,
      actions: [newAction, ...(current.moderation.actions || [])],
    },
  };

  liveStreamsStore = [
    ...liveStreamsStore.slice(0, index),
    updated,
    ...liveStreamsStore.slice(index + 1),
  ];

  return updated;
};

export const resolveStreamReport = (
  _streamId: string,
  reportId: string,
  decision: "RESOLVED" | "DISMISSED"
) => {
  const item = DEFAULT_REPORTS_DATA.find((r) => r.id === reportId);
  if (item) {
    item.status = decision === "RESOLVED" ? "RESOLVED" : "REVIEWED";
  }
};
