import {
  AgencyEntity,
  HostEntity,
  AgencyAccountStatus,
  HostAccountStatus,
  HostCallRecord,
  HostReportRecord,
  WalletTransaction,
  SharedActivityLog,
} from "../types";

export const INITIAL_AGENCIES: AgencyEntity[] = [
  {
    id: "agn-001",
    code: "DRM-001",
    name: "Dream Agency",
    ownerName: "Elena Rostova",
    email: "agency@hugcall.com",
    phone: "+880 1711 000222",
    country: "Bangladesh",
    address: "Banani, Dhaka",
    logoUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    commissionRate: 8,
    totalEarningDiamonds: 186400,
    totalCommissionDiamonds: 14912,
    totalWithdrawalDiamonds: 8000,
    availableBalanceDiamonds: 6912,
    totalHosts: 6,
    activeHosts: 2,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1992-04-18",
    registeredVia: "admin",
    createdAt: "2025-03-01T12:00:00Z",
    lastActiveAt: "2026-11-18T08:00:00Z",
  },
  {
    id: "agn-01",
    code: "STR-001",
    name: "Star Agency",
    ownerName: "Ayesha Rahman",
    email: "contact@staragency.com",
    phone: "+880 1711 112233",
    country: "Bangladesh",
    address: "Gulshan-2, Dhaka 1212",
    logoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    commissionRate: 10,
    totalEarningDiamonds: 1450000,
    totalCommissionDiamonds: 145000,
    totalWithdrawalDiamonds: 80000,
    availableBalanceDiamonds: 65000,
    totalHosts: 124,
    activeHosts: 88,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1994-06-15",
    registeredVia: "admin",
    createdAt: "2025-01-15T10:00:00Z",
    lastActiveAt: "2026-11-16T14:30:00Z",
  },
  {
    id: "agn-02",
    code: "DRM-002",
    name: "Dream Team Network",
    ownerName: "Tariqul Islam",
    email: "tariq@dreamteam.live",
    phone: "+880 1819 223344",
    country: "Bangladesh",
    address: "Agrabad C/A, Chittagong",
    logoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    commissionRate: 10,
    totalEarningDiamonds: 980000,
    totalCommissionDiamonds: 98000,
    totalWithdrawalDiamonds: 50000,
    availableBalanceDiamonds: 48000,
    totalHosts: 98,
    activeHosts: 64,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1991-09-20",
    registeredVia: "self",
    createdAt: "2025-02-10T12:00:00Z",
    lastActiveAt: "2026-11-16T12:15:00Z",
  },
  {
    id: "agn-03",
    code: "RYL-003",
    name: "Royal Talent Agency",
    ownerName: "Nusrat Jahan",
    email: "management@royaltalent.io",
    phone: "+880 1912 334455",
    country: "Bangladesh",
    address: "Banani, Dhaka",
    logoUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    commissionRate: 9,
    totalEarningDiamonds: 640000,
    totalCommissionDiamonds: 57600,
    totalWithdrawalDiamonds: 30000,
    availableBalanceDiamonds: 27600,
    totalHosts: 76,
    activeHosts: 51,
    accountStatus: "pending",
    verificationStatus: "pending",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    documentBackImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1997-12-04",
    registeredVia: "self",
    createdAt: "2025-04-18T08:30:00Z",
    lastActiveAt: "2026-11-15T18:00:00Z",
  },
  {
    id: "agn-04",
    code: "GLX-004",
    name: "Galaxy Models & Talent",
    ownerName: "Salman Faris",
    email: "salman@galaxymodels.net",
    phone: "+880 1613 445566",
    country: "Bangladesh",
    address: "Dhanmondi, Dhaka",
    logoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    commissionRate: 8,
    totalEarningDiamonds: 510000,
    totalCommissionDiamonds: 40800,
    totalWithdrawalDiamonds: 25000,
    availableBalanceDiamonds: 15800,
    totalHosts: 65,
    activeHosts: 44,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1993-03-28",
    registeredVia: "admin",
    createdAt: "2025-06-01T15:00:00Z",
    lastActiveAt: "2026-11-16T10:45:00Z",
  },
  {
    id: "agn-05",
    code: "BRT-005",
    name: "Bright Stars Media",
    ownerName: "Mehedi Hasan",
    email: "info@brightstars.com",
    phone: "+880 1714 556677",
    country: "Bangladesh",
    address: "Uttara Sector 7, Dhaka",
    logoUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    commissionRate: 5,
    totalEarningDiamonds: 320000,
    totalCommissionDiamonds: 16000,
    totalWithdrawalDiamonds: 10000,
    availableBalanceDiamonds: 6000,
    totalHosts: 52,
    activeHosts: 0,
    accountStatus: "suspended",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    dateOfBirth: "1995-11-12",
    registeredVia: "self",
    createdAt: "2025-07-22T09:20:00Z",
    lastActiveAt: "2026-11-05T14:10:00Z",
    suspensionReason: "Suspicious host recruiting activities under internal investigation",
    suspensionDurationDays: 14,
  },
  {
    id: "agn-06",
    code: "APX-006",
    name: "Apex Global Creators",
    ownerName: "Farhana Akter",
    email: "contact@apexcreators.org",
    phone: "+880 1515 667788",
    country: "Bangladesh",
    address: "Zindabazar, Sylhet",
    logoUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    commissionRate: 10,
    totalEarningDiamonds: 180000,
    totalCommissionDiamonds: 18000,
    totalWithdrawalDiamonds: 12000,
    availableBalanceDiamonds: 6000,
    totalHosts: 38,
    activeHosts: 0,
    accountStatus: "banned",
    verificationStatus: "rejected",
    documentType: "NID",
    dateOfBirth: "1998-05-19",
    registeredVia: "self",
    createdAt: "2025-08-30T11:45:00Z",
    lastActiveAt: "2026-10-15T08:00:00Z",
    banReason: "Permanent ban issued for fraudulent payout requests and forged KYC docs",
  },
];

export const INITIAL_HOSTS: HostEntity[] = [
  {
    id: "hst-01",
    hostCode: "HST-8801",
    fullName: "Aria Thorne",
    username: "ariathorne",
    profile:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1722 001122",
    email: "aria.thorne@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2001-04-12",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-01",
    agencyName: "Star Agency",
    agencyCode: "STR-001",
    level: 18,
    isLive: true,
    totalStreams: 148,
    totalEarningDiamonds: 485000,
    totalWithdrawalDiamonds: 320000,
    availableBalanceDiamonds: 165000,
    receivedCallsCount: 1420,
    receivedReportsCount: 2,
    followersCount: 48900,
    liveHours: 342,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-02-15T10:30:00Z",
    lastActiveAt: "2026-11-16T15:20:00Z",
  },
  {
    id: "hst-02",
    hostCode: "HST-8802",
    fullName: "Liam Vance",
    username: "liamvance",
    profile:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1823 112233",
    email: "liam.vance@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "1999-08-25",
    hostType: "INDIVIDUAL",
    level: 12,
    isLive: false,
    totalStreams: 92,
    totalEarningDiamonds: 245000,
    totalWithdrawalDiamonds: 150000,
    availableBalanceDiamonds: 95000,
    receivedCallsCount: 880,
    receivedReportsCount: 0,
    followersCount: 24100,
    liveHours: 198,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
    registeredVia: "mobile_app",
    joinedAt: "2025-03-01T12:00:00Z",
    lastActiveAt: "2026-11-16T09:10:00Z",
  },
  {
    id: "hst-03",
    hostCode: "HST-8803",
    fullName: "Chloe Zhang",
    username: "chloez",
    profile:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1924 223344",
    email: "chloe.zhang@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2000-11-18",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-02",
    agencyName: "Dream Team Network",
    agencyCode: "DRM-002",
    level: 24,
    isLive: true,
    totalStreams: 210,
    totalEarningDiamonds: 890000,
    totalWithdrawalDiamonds: 600000,
    availableBalanceDiamonds: 290000,
    receivedCallsCount: 2650,
    receivedReportsCount: 4,
    followersCount: 82000,
    liveHours: 512,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-02-20T14:15:00Z",
    lastActiveAt: "2026-11-16T16:00:00Z",
  },
  {
    id: "hst-04",
    hostCode: "HST-8804",
    fullName: "Sophia Martinez",
    username: "sophiam",
    profile:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1625 334455",
    email: "sophia.m@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2002-07-09",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-03",
    agencyName: "Royal Talent Agency",
    agencyCode: "RYL-003",
    level: 15,
    isLive: true,
    totalStreams: 135,
    totalEarningDiamonds: 310000,
    totalWithdrawalDiamonds: 180000,
    availableBalanceDiamonds: 130000,
    receivedCallsCount: 940,
    receivedReportsCount: 1,
    followersCount: 39500,
    liveHours: 260,
    accountStatus: "active",
    verificationStatus: "pending",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-05-10T11:20:00Z",
    lastActiveAt: "2026-11-16T14:50:00Z",
  },
  {
    id: "hst-05",
    hostCode: "HST-8805",
    fullName: "Maya Lin",
    username: "mayalin_live",
    profile:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1726 445566",
    email: "maya.lin@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2003-01-30",
    hostType: "INDIVIDUAL",
    level: 9,
    isLive: false,
    totalStreams: 64,
    totalEarningDiamonds: 125000,
    totalWithdrawalDiamonds: 80000,
    availableBalanceDiamonds: 45000,
    receivedCallsCount: 420,
    receivedReportsCount: 0,
    followersCount: 18400,
    liveHours: 120,
    accountStatus: "active",
    verificationStatus: "rejected",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=80",
    rejectionReason: "Blurry or illegible document image. Please upload a high resolution photo.",
    registeredVia: "mobile_app",
    joinedAt: "2025-06-12T09:40:00Z",
    lastActiveAt: "2026-11-14T19:30:00Z",
  },
  {
    id: "hst-06",
    hostCode: "HST-8806",
    fullName: "Kevin Rashid",
    username: "kevin_live",
    profile:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1827 556677",
    email: "kevin.rashid@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2001-10-14",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-04",
    agencyName: "Galaxy Models & Talent",
    agencyCode: "GLX-004",
    level: 7,
    isLive: false,
    totalStreams: 45,
    totalEarningDiamonds: 85000,
    totalWithdrawalDiamonds: 40000,
    availableBalanceDiamonds: 45000,
    receivedCallsCount: 290,
    receivedReportsCount: 1,
    followersCount: 12800,
    liveHours: 95,
    accountStatus: "pending",
    verificationStatus: "resubmission_required",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
    rejectionReason:
      "Passport photo page was cut off. Please re-upload with all 4 corners visible.",
    registeredVia: "agency",
    joinedAt: "2025-07-05T13:10:00Z",
    lastActiveAt: "2026-11-12T16:40:00Z",
  },
  {
    id: "hst-07",
    hostCode: "HST-8807",
    fullName: "Samira Begum",
    username: "samira_b",
    profile:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1528 667788",
    email: "samira.b@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "1998-03-22",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-01",
    agencyName: "Star Agency",
    agencyCode: "STR-001",
    level: 11,
    isLive: false,
    totalStreams: 88,
    totalEarningDiamonds: 165000,
    totalWithdrawalDiamonds: 110000,
    availableBalanceDiamonds: 55000,
    receivedCallsCount: 610,
    receivedReportsCount: 5,
    followersCount: 21500,
    liveHours: 175,
    accountStatus: "suspended",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    suspensionReason: "Suspended for 7 days due to community guidelines report violation",
    suspensionDurationDays: 7,
    registeredVia: "admin",
    joinedAt: "2025-04-02T15:00:00Z",
    lastActiveAt: "2026-11-10T20:15:00Z",
  },
  {
    id: "hst-08",
    hostCode: "HST-8808",
    fullName: "Daniel Cruz",
    username: "dcruz_music",
    profile:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1729 778899",
    email: "daniel.cruz@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2004-02-17",
    hostType: "INDIVIDUAL",
    level: 5,
    isLive: false,
    totalStreams: 28,
    totalEarningDiamonds: 42000,
    totalWithdrawalDiamonds: 20000,
    availableBalanceDiamonds: 22000,
    receivedCallsCount: 160,
    receivedReportsCount: 0,
    followersCount: 7600,
    liveHours: 48,
    accountStatus: "pending",
    verificationStatus: "pending",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    documentBackImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    registeredVia: "mobile_app",
    joinedAt: "2025-09-14T08:00:00Z",
    lastActiveAt: "2026-11-16T11:00:00Z",
  },
  {
    id: "hst-09",
    hostCode: "HST-2041",
    fullName: "Farhana Akter",
    username: "farhana",
    profile:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1711 204101",
    email: "farhana@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2000-02-11",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 12,
    isLive: true,
    totalStreams: 86,
    totalEarningDiamonds: 184000,
    totalWithdrawalDiamonds: 90000,
    availableBalanceDiamonds: 94000,
    receivedCallsCount: 640,
    receivedReportsCount: 0,
    followersCount: 18200,
    liveHours: 210,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    documentBackImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-06-02T10:00:00Z",
    lastActiveAt: "2026-11-18T08:10:00Z",
  },
  {
    id: "hst-10",
    hostCode: "HST-2042",
    fullName: "Nabila Rahman",
    username: "nabila",
    profile:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1812 204202",
    email: "nabila@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2001-07-19",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 9,
    isLive: false,
    totalStreams: 54,
    totalEarningDiamonds: 126500,
    totalWithdrawalDiamonds: 60000,
    availableBalanceDiamonds: 66500,
    receivedCallsCount: 410,
    receivedReportsCount: 1,
    followersCount: 9800,
    liveHours: 140,
    accountStatus: "active",
    verificationStatus: "approved",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-08-14T10:00:00Z",
    lastActiveAt: "2026-11-17T19:00:00Z",
  },
  {
    id: "hst-11",
    hostCode: "HST-2043",
    fullName: "Rafi Chowdhury",
    username: "rafi",
    profile:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1913 204303",
    email: "rafi@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "1999-12-03",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 8,
    isLive: false,
    totalStreams: 31,
    totalEarningDiamonds: 98000,
    totalWithdrawalDiamonds: 40000,
    availableBalanceDiamonds: 58000,
    receivedCallsCount: 220,
    receivedReportsCount: 0,
    followersCount: 6400,
    liveHours: 88,
    accountStatus: "inactive",
    verificationStatus: "approved",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    documentBackImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2025-09-01T10:00:00Z",
    lastActiveAt: "2026-11-10T12:00:00Z",
  },
  {
    id: "hst-12",
    hostCode: "HST-2044",
    fullName: "Mitu Sultana",
    username: "mitu",
    profile:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1614 204404",
    email: "mitu@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2002-05-22",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 1,
    isLive: false,
    totalStreams: 0,
    totalEarningDiamonds: 0,
    totalWithdrawalDiamonds: 0,
    availableBalanceDiamonds: 0,
    receivedCallsCount: 0,
    receivedReportsCount: 0,
    followersCount: 0,
    liveHours: 0,
    accountStatus: "pending",
    verificationStatus: "pending",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    documentBackImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    registeredVia: "agency",
    joinedAt: "2026-11-16T09:00:00Z",
  },
  {
    id: "hst-13",
    hostCode: "HST-2045",
    fullName: "Sadia Islam",
    username: "sadia",
    profile:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1515 204505",
    email: "sadia@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "2001-01-30",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 1,
    isLive: false,
    totalStreams: 0,
    totalEarningDiamonds: 0,
    totalWithdrawalDiamonds: 0,
    availableBalanceDiamonds: 0,
    receivedCallsCount: 0,
    receivedReportsCount: 0,
    followersCount: 0,
    liveHours: 0,
    accountStatus: "pending",
    verificationStatus: "resubmission_required",
    documentType: "NID",
    documentImageUrl:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=80",
    rejectionReason: "The NID photo is blurry. Send a clear front and back.",
    registeredVia: "agency",
    joinedAt: "2026-11-12T09:00:00Z",
  },
  {
    id: "hst-14",
    hostCode: "HST-2046",
    fullName: "Imran Hossain",
    username: "imran",
    profile:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    phone: "+880 1716 204606",
    email: "imran@hugcall.live",
    country: "Bangladesh",
    dateOfBirth: "1998-09-09",
    hostType: "UNDER_AGENCY",
    agencyId: "agn-001",
    agencyName: "Dream Agency",
    agencyCode: "DRM-001",
    level: 6,
    isLive: false,
    totalStreams: 22,
    totalEarningDiamonds: 41000,
    totalWithdrawalDiamonds: 20000,
    availableBalanceDiamonds: 21000,
    receivedCallsCount: 90,
    receivedReportsCount: 4,
    followersCount: 3200,
    liveHours: 40,
    accountStatus: "suspended",
    verificationStatus: "approved",
    documentType: "PASSPORT",
    documentImageUrl:
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
    suspensionReason: "Platform safety review. Only an admin can lift this.",
    suspensionDurationDays: 7,
    registeredVia: "agency",
    joinedAt: "2025-10-20T10:00:00Z",
    lastActiveAt: "2026-11-08T16:00:00Z",
  },
];

// Mock In-memory state store
let agenciesStore: AgencyEntity[] = [...INITIAL_AGENCIES];
let hostsStore: HostEntity[] = [...INITIAL_HOSTS];

// Agency API helpers
export const getAgencies = () => [...agenciesStore];
export const getAgencyById = (id: string) => agenciesStore.find((a) => a.id === id);

export const createAgencyRecord = (data: Partial<AgencyEntity>): AgencyEntity => {
  const newAgency: AgencyEntity = {
    id: `agn-${String(agenciesStore.length + 1).padStart(2, "0")}`,
    code: `AGN-${String(agenciesStore.length + 1).padStart(3, "0")}`,
    name: data.name?.trim() || "Untitled Agency",
    ownerName: data.ownerName?.trim() || "Agency Owner",
    email: data.email?.trim().toLowerCase() || "agency@hugcall.com",
    phone: data.phone?.trim() || "+880 1700 000000",
    country: data.country || "Bangladesh",
    address: data.address || "",
    logoUrl:
      data.logoUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    commissionRate: data.commissionRate ?? 10,
    totalEarningDiamonds: 0,
    totalCommissionDiamonds: 0,
    totalWithdrawalDiamonds: 0,
    availableBalanceDiamonds: 0,
    totalHosts: 0,
    activeHosts: 0,
    accountStatus: data.accountStatus || "active",
    verificationStatus: data.verificationStatus || "pending",
    documentType: data.documentType,
    documentImageUrl: data.documentImageUrl,
    documentBackImageUrl: data.documentBackImageUrl,
    dateOfBirth: data.dateOfBirth,
    registeredVia: "admin",
    createdAt: new Date().toISOString(),
  };

  agenciesStore = [newAgency, ...agenciesStore];
  return newAgency;
};

export const updateAgencyRecord = (id: string, data: Partial<AgencyEntity>): AgencyEntity => {
  const index = agenciesStore.findIndex((a) => a.id === id);
  if (index === -1) throw new Error("Agency not found");

  const updated: AgencyEntity = {
    ...agenciesStore[index],
    ...data,
  };

  agenciesStore = [...agenciesStore.slice(0, index), updated, ...agenciesStore.slice(index + 1)];
  return updated;
};

export const updateAgencyStatus = (
  id: string,
  accountStatus: AgencyAccountStatus,
  reason?: string,
  durationDays?: number
): AgencyEntity => {
  return updateAgencyRecord(id, {
    accountStatus,
    suspensionReason: accountStatus === "suspended" ? reason : undefined,
    suspensionDurationDays: accountStatus === "suspended" ? durationDays : undefined,
    banReason: accountStatus === "banned" ? reason : undefined,
  });
};

export const updateAgencyCommission = (
  id: string,
  newRate: number,
  _reason?: string
): AgencyEntity => {
  return updateAgencyRecord(id, { commissionRate: newRate });
};

// Host API helpers
export const getHosts = () => [...hostsStore];
export const getHostById = (id: string) => hostsStore.find((h) => h.id === id);
export const getHostsByAgencyId = (agencyId: string) =>
  hostsStore.filter((h) => h.agencyId === agencyId);

export const createHostRecord = (data: Partial<HostEntity>): HostEntity => {
  let agencyDetails: Partial<HostEntity> = {};
  if (data.hostType === "UNDER_AGENCY" && data.agencyId) {
    const agn = getAgencyById(data.agencyId);
    if (agn) {
      agencyDetails = {
        agencyId: agn.id,
        agencyName: agn.name,
        agencyCode: agn.code,
      };
      updateAgencyRecord(agn.id, { totalHosts: agn.totalHosts + 1 });
    } else {
      agencyDetails = {
        agencyId: data.agencyId,
        agencyName: data.agencyName,
        agencyCode: data.agencyCode,
      };
    }
  }

  const newHost: HostEntity = {
    id: `hst-${String(hostsStore.length + 1).padStart(2, "0")}`,
    hostCode: `HST-${String(8800 + hostsStore.length + 1)}`,
    fullName: data.fullName?.trim() || "New Host",
    username: data.username?.trim().toLowerCase() || `host_${Date.now()}`,
    profile:
      data.profile ||
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    phone: data.phone?.trim() || "+880 1700 000000",
    email: data.email?.trim().toLowerCase() || "host@hugcall.live",
    country: data.country || "Bangladesh",
    dateOfBirth: data.dateOfBirth,
    hostType: data.hostType || "INDIVIDUAL",
    ...agencyDetails,
    level: 1,
    isLive: false,
    totalStreams: 0,
    totalEarningDiamonds: 0,
    totalWithdrawalDiamonds: 0,
    availableBalanceDiamonds: 0,
    receivedCallsCount: 0,
    receivedReportsCount: 0,
    followersCount: 0,
    liveHours: 0,
    accountStatus: data.accountStatus || "active",
    verificationStatus: data.verificationStatus || "pending",
    documentType: data.documentType,
    documentImageUrl: data.documentImageUrl,
    documentBackImageUrl: data.documentBackImageUrl,
    registeredVia: data.registeredVia || "admin",
    joinedAt: new Date().toISOString(),
  };

  hostsStore = [newHost, ...hostsStore];
  return newHost;
};

export const updateHostRecord = (id: string, data: Partial<HostEntity>): HostEntity => {
  const index = hostsStore.findIndex((h) => h.id === id);
  if (index === -1) throw new Error("Host not found");

  const updated: HostEntity = {
    ...hostsStore[index],
    ...data,
  };

  hostsStore = [...hostsStore.slice(0, index), updated, ...hostsStore.slice(index + 1)];
  return updated;
};

export const updateHostStatus = (
  id: string,
  accountStatus: HostAccountStatus,
  reason?: string,
  durationDays?: number
): HostEntity => {
  return updateHostRecord(id, {
    accountStatus,
    suspensionReason: accountStatus === "suspended" ? reason : undefined,
    suspensionDurationDays: accountStatus === "suspended" ? durationDays : undefined,
    banReason: accountStatus === "banned" ? reason : undefined,
  });
};

export const reassignHostAgencyRecord = (
  hostId: string,
  destinationAgencyId?: string,
  _reason?: string
): HostEntity => {
  const host = getHostById(hostId);
  if (!host) throw new Error("Host not found");

  if (!destinationAgencyId || destinationAgencyId === "INDIVIDUAL_DETACH") {
    return updateHostRecord(hostId, {
      hostType: "INDIVIDUAL",
      agencyId: undefined,
      agencyName: undefined,
      agencyCode: undefined,
    });
  }

  const destinationAgency = getAgencyById(destinationAgencyId);
  if (!destinationAgency) throw new Error("Destination agency not found");

  return updateHostRecord(hostId, {
    hostType: "UNDER_AGENCY",
    agencyId: destinationAgency.id,
    agencyName: destinationAgency.name,
    agencyCode: destinationAgency.code,
  });
};

// Verification Review Helpers
export const approveEntityVerification = (entityType: "AGENCY" | "HOST", id: string) => {
  if (entityType === "AGENCY") {
    return updateAgencyRecord(id, { verificationStatus: "approved", rejectionReason: undefined });
  } else {
    return updateHostRecord(id, { verificationStatus: "approved", rejectionReason: undefined });
  }
};

export const rejectEntityVerification = (
  entityType: "AGENCY" | "HOST",
  id: string,
  reason: string
) => {
  if (entityType === "AGENCY") {
    return updateAgencyRecord(id, { verificationStatus: "rejected", rejectionReason: reason });
  } else {
    return updateHostRecord(id, { verificationStatus: "rejected", rejectionReason: reason });
  }
};

export const requestEntityResubmission = (
  entityType: "AGENCY" | "HOST",
  id: string,
  note: string
) => {
  if (entityType === "AGENCY") {
    return updateAgencyRecord(id, {
      verificationStatus: "resubmission_required",
      rejectionReason: note,
    });
  } else {
    return updateHostRecord(id, {
      verificationStatus: "resubmission_required",
      rejectionReason: note,
    });
  }
};

export const MOCK_WALLET_TRANSACTIONS: Record<string, WalletTransaction[]> = {
  "agn-01": [
    {
      id: "tx-101",
      entityId: "agn-01",
      entityType: "AGENCY",
      type: "COMMISSION",
      amountDiamonds: 48500,
      status: "COMPLETED",
      reference: "COMM-NOV-W2",
      createdAt: "2026-11-15T18:00:00Z",
      note: "Host recruitment earnings cut (10%) for Week 2 November",
    },
    {
      id: "tx-102",
      entityId: "agn-01",
      entityType: "AGENCY",
      type: "WITHDRAWAL",
      amountDiamonds: 50000,
      status: "COMPLETED",
      reference: "WD-994201",
      createdAt: "2026-11-12T14:30:00Z",
      note: "bKash agent settlement to +8801711112233",
    },
    {
      id: "tx-103",
      entityId: "agn-01",
      entityType: "AGENCY",
      type: "COMMISSION",
      amountDiamonds: 45000,
      status: "COMPLETED",
      reference: "COMM-NOV-W1",
      createdAt: "2026-11-08T18:00:00Z",
      note: "Host recruitment earnings cut (10%) for Week 1 November",
    },
    {
      id: "tx-104",
      entityId: "agn-01",
      entityType: "AGENCY",
      type: "WITHDRAWAL",
      amountDiamonds: 30000,
      status: "COMPLETED",
      reference: "WD-981244",
      createdAt: "2026-10-28T11:15:00Z",
      note: "Bank transfer payout to City Bank Ltd",
    },
  ],
  "agn-02": [
    {
      id: "tx-201",
      entityId: "agn-02",
      entityType: "AGENCY",
      type: "COMMISSION",
      amountDiamonds: 35000,
      status: "COMPLETED",
      reference: "COMM-NOV-W2",
      createdAt: "2026-11-15T18:00:00Z",
      note: "Weekly commission settlement from 64 active creators",
    },
    {
      id: "tx-202",
      entityId: "agn-02",
      entityType: "AGENCY",
      type: "WITHDRAWAL",
      amountDiamonds: 50000,
      status: "COMPLETED",
      reference: "WD-992144",
      createdAt: "2026-11-10T16:00:00Z",
      note: "Nagad payout settlement",
    },
  ],
};

export const MOCK_ACTIVITY_LOGS: Record<string, SharedActivityLog[]> = {
  "agn-01": [
    {
      id: "act-101",
      entityId: "agn-01",
      entityType: "AGENCY",
      action: "Verification Approved",
      actorName: "Super Admin (Alex Rivera)",
      actorRole: "SUPER_ADMIN",
      description: "Reviewed National ID card and approved official agency verification status.",
      ipAddress: "103.114.98.12",
      timestamp: "2026-11-15T09:12:00Z",
      severity: "INFO",
    },
    {
      id: "act-102",
      entityId: "agn-01",
      entityType: "AGENCY",
      action: "Recruited Host Aria Thorne",
      actorName: "Ayesha Rahman (Owner)",
      actorRole: "AGENCY_MANAGER",
      description: "Recruited and registered new host Aria Thorne under agency code STR-001.",
      ipAddress: "103.114.98.88",
      timestamp: "2026-11-14T11:20:00Z",
      severity: "INFO",
    },
    {
      id: "act-103",
      entityId: "agn-01",
      entityType: "AGENCY",
      action: "Commission Payout Executed",
      actorName: "Finance System",
      actorRole: "SYSTEM",
      description: "Executed automated weekly settlement of 48,500 diamonds.",
      ipAddress: "127.0.0.1",
      timestamp: "2026-11-08T18:00:00Z",
      severity: "INFO",
    },
  ],
  "agn-05": [
    {
      id: "act-501",
      entityId: "agn-05",
      entityType: "AGENCY",
      action: "Agency Suspended",
      actorName: "Super Admin (Alex Rivera)",
      actorRole: "SUPER_ADMIN",
      description:
        "Suspended agency for 14 days due to investigation into host recruiting complaints.",
      ipAddress: "103.114.98.12",
      timestamp: "2026-11-05T14:10:00Z",
      reason: "Suspicious host recruiting activities under internal investigation",
      severity: "CRITICAL",
    },
  ],
};

export const getWalletTransactionsByEntity = (entityId: string): WalletTransaction[] => {
  return (
    MOCK_WALLET_TRANSACTIONS[entityId] || [
      {
        id: `tx-default-${entityId}`,
        entityId,
        entityType: "AGENCY",
        type: "COMMISSION",
        amountDiamonds: 12500,
        status: "COMPLETED",
        reference: `COMM-${entityId.toUpperCase()}`,
        createdAt: "2026-11-14T10:00:00Z",
        note: "Platform automated ledger record",
      },
    ]
  );
};

export const getActivityLogsByEntity = (entityId: string): SharedActivityLog[] => {
  return (
    MOCK_ACTIVITY_LOGS[entityId] || [
      {
        id: `act-default-${entityId}`,
        entityId,
        entityType: "AGENCY",
        action: "Account Provisioned",
        actorName: "System Administrator",
        actorRole: "ADMIN",
        description: "Organization profile registered on HugCall platform.",
        ipAddress: "103.114.98.12",
        timestamp: "2026-11-01T10:00:00Z",
        severity: "INFO",
      },
    ]
  );
};

export const getHostCalls = (hostId: string): HostCallRecord[] => {
  return [
    {
      id: `call-1-${hostId}`,
      callerUsername: "john_doe99",
      callerprofile:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80",
      durationSeconds: 420,
      earnedDiamonds: 1250,
      status: "COMPLETED",
      createdAt: "2026-11-16T11:45:00Z",
    },
    {
      id: `call-2-${hostId}`,
      callerUsername: "vip_gamer_bd",
      callerprofile:
        "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80",
      durationSeconds: 980,
      earnedDiamonds: 3200,
      status: "COMPLETED",
      createdAt: "2026-11-15T21:10:00Z",
    },
    {
      id: `call-3-${hostId}`,
      callerUsername: "stream_fanatic",
      callerprofile:
        "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=80",
      durationSeconds: 180,
      earnedDiamonds: 500,
      status: "COMPLETED",
      createdAt: "2026-11-14T19:30:00Z",
    },
    {
      id: `call-4-${hostId}`,
      callerUsername: "user_78119",
      callerprofile:
        "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80",
      durationSeconds: 45,
      earnedDiamonds: 0,
      status: "DROPPED",
      createdAt: "2026-11-13T14:15:00Z",
    },
  ];
};

export const getHostReports = (hostId: string): HostReportRecord[] => {
  return [
    {
      id: `rep-1-${hostId}`,
      reportId: `RPT-2026-${hostId.slice(-2)}01`,
      reporterUsername: "safety_moderator_bot",
      reason: "Inappropriate language during live call",
      details: "Automated audio sentiment analysis triggered threshold warning at 04:12 mark.",
      status: "INVESTIGATING",
      severity: "MEDIUM",
      createdAt: "2026-11-15T16:20:00Z",
    },
  ];
};
