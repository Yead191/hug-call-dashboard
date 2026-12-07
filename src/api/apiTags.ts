export const API_TAGS = {
  Auth: "Auth",
  User: "User",
  Admin: "Admin",
  Agency: "Agency",
  Host: "Host",
  Verification: "Verification",
  LiveStream: "LiveStream",
  PartyRoom: "PartyRoom",
  Game: "Game",
  DiamondPackage: "DiamondPackage",
  CoinPackage: "CoinPackage",
  PushCampaign: "PushCampaign",
  BuyRequest: "BuyRequest",
  Withdrawal: "Withdrawal",
  Transaction: "Transaction",
  Report: "Report",
  Ban: "Ban",
  Suspension: "Suspension",
  Earnings: "Earnings",
  Commission: "Commission",
  DiamondSale: "DiamondSale",
  Dispute: "Dispute",
  SupportTicket: "SupportTicket",
  Notification: "Notification",
  AuditLog: "AuditLog",
  SystemLog: "SystemLog",
  RolePermission: "RolePermission",
  Settings: "Settings",
} as const;

export type ApiTag = (typeof API_TAGS)[keyof typeof API_TAGS];

export const ALL_API_TAGS: ApiTag[] = Object.values(API_TAGS);
