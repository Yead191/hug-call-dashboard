import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coins,
  Gem,
  Gamepad2,
  Gift,
  Globe2,
  Headphones,
  Heart,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import {
  useGetDashboardUserActivityQuery,
  useGetDashboardUserDetailsQuery,
  useGetDashboardUserModerationHistoryQuery,
} from "@/api/usersApi";
import { useAuth } from "@/hooks/useAuth";
import type {
  DashboardUserProfile,
  UserActivityCategory,
  UserActivityItem,
  UserDetailsStats,
} from "@/api/usersApi";
import type { UserModerationAction } from "../../components/UserModerationDialog";
import { UserModerationDialog } from "../../components/UserModerationDialog";
import { WalletCreditDialog } from "../../components/WalletCreditDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatUserDate,
  getApiErrorMessage,
  getApiErrorStatus,
  getLoginTypeLabel,
  getUserProfileImageUrl,
} from "../../utils";

const numberFormatter = new Intl.NumberFormat("en-US");
const ACTIVITY_LIMIT = 20;

const categories: { value: UserActivityCategory | "all"; label: string }[] = [
  { value: "all", label: "All activity" },
  { value: "purchase", label: "Purchases" },
  { value: "wallet", label: "Wallet" },
  { value: "call", label: "Calls" },
  { value: "live", label: "Live & party" },
  { value: "support", label: "Support" },
  { value: "social", label: "Social" },
  { value: "account", label: "Account" },
];

function formatNumber(value?: number | null): string {
  return numberFormatter.format(value ?? 0);
}

function formatDuration(seconds?: number | null): string {
  const safeSeconds = Math.max(0, Math.floor(seconds ?? 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;
  return hours > 0
    ? `${hours}h ${minutes}m`
    : `${minutes}m ${remainingSeconds}s`;
}

function getActivityValue(data: Record<string, unknown>, key: string): string | undefined {
  const value = data[key];
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return undefined;
}

function getActivityNumber(data: Record<string, unknown>, key: string): number {
  const value = data[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function getActivityCurrency(data: Record<string, unknown>): "coins" | "diamonds" {
  return getActivityValue(data, "currency")?.toUpperCase() === "DIAMOND"
    ? "diamonds"
    : "coins";
}

function describeActivity(activity: UserActivityItem): string {
  const data = activity.data;
  const who = activity.otherUser?.name ?? "Deleted user";
  const coins = formatNumber(getActivityNumber(data, "coins"));
  const giftName = getActivityValue(data, "giftName") ?? "gift";
  const emoji = getActivityValue(data, "giftEmoji");
  const quantity = getActivityValue(data, "quantity") ?? "1";
  const status = getActivityValue(data, "status");
  const currency = getActivityCurrency(data);
  const currencyAmount = formatNumber(
    getActivityNumber(data, currency === "diamonds" ? "diamonds" : "coins") ||
      getActivityNumber(data, "amount")
  );

  switch (activity.type) {
    case "DIAMOND_PURCHASE": {
      const diamonds =
        getActivityNumber(data, "diamonds") || getActivityNumber(data, "quantity");
      const amount = formatNumber(getActivityNumber(data, "amount"));
      return `Bought ${formatNumber(diamonds)} diamonds for ৳${amount}${status ? ` (${status.toLowerCase()})` : ""}`;
    }
    case "PURCHASE": {
      const amount = formatNumber(getActivityNumber(data, "amount"));
      const purchasedCoins = formatNumber(getActivityNumber(data, "coins"));
      return `Bought ${purchasedCoins} coins for ৳${amount}${status ? ` (${status.toLowerCase()})` : ""}`;
    }
    case "GIFT_SENT": {
      const diamonds = getActivityNumber(data, "diamonds");
      const adminCommission = getActivityNumber(data, "adminCommission");
      const giftValue =
        diamonds > 0
          ? `${formatNumber(diamonds)} diamonds spent${
              getActivityNumber(data, "coins") > 0
                ? ` · ${formatNumber(getActivityNumber(data, "coins"))} coins received`
                : ""
            }${
              adminCommission > 0
                ? ` · ${formatNumber(adminCommission)} diamonds admin commission`
                : ""
            }`
          : `${currencyAmount} ${currency}`;
      return `Sent ${emoji ? `${emoji} ` : ""}${giftName} ×${quantity} (${giftValue}) to ${who}`;
    }
    case "GIFT_RECEIVED":
      return `Received ${emoji ? `${emoji} ` : ""}${giftName} (${currencyAmount} ${currency}) from ${who}`;
    case "PARTY_SHARE_SENT":
      return `Shared ${currencyAmount} ${currency} with ${who}`;
    case "PARTY_SHARE_RECEIVED":
      return `Received ${currencyAmount} ${currency} from ${who}`;
    case "ADMIN_CREDIT":
      return `Admin added ${currencyAmount} ${currency}`;
    case "GAME_BET":
      return `Bet ${formatNumber(getActivityNumber(data, "coins"))} ${currency} in a game`;
    case "GAME_WIN":
      return `Won ${formatNumber(getActivityNumber(data, "coins"))} ${currency} in a game`;
    case "WITHDRAWAL": {
      const amount = getActivityNumber(data, "amount");
      return `Requested withdrawal of ${coins} coins${amount > 0 ? ` (৳${formatNumber(amount)})` : ""}${
        status ? ` · ${status.toLowerCase()}` : ""
      }`;
    }
    case "WITHDRAWAL_REFUND":
      return `Received ${coins} coins back from a rejected withdrawal`;
    case "CALL": {
      const direction = getActivityValue(data, "direction") === "OUTGOING" ? "to" : "from";
      const callType = getActivityValue(data, "callType") ?? "Call";
      const duration = getActivityNumber(data, "durationSeconds");
      return `${callType} call ${direction} ${who}${status ? ` · ${status.toLowerCase()}` : ""}${
        duration > 0 ? ` · ${formatDuration(duration)}` : ""
      }`;
    }
    case "LIVE":
      return `Went live: "${getActivityValue(data, "title") ?? "Untitled"}"${
        status ? ` · ${status.toLowerCase()}` : ""
      }`;
    case "PARTY_ROOM":
      return `Hosted party room "${getActivityValue(data, "title") ?? "Untitled"}"${
        status ? ` · ${status.toLowerCase()}` : ""
      }`;
    case "SUPPORT_TICKET":
      return `Opened ticket ${getActivityValue(data, "ticketNo") ?? ""}: ${
        getActivityValue(data, "subject") ?? "Support request"
      }${status ? ` · ${status.toLowerCase()}` : ""}`;
    case "FOLLOWED":
      return `Followed ${who}`;
    case "BLOCKED":
      return `Blocked ${who}`;
    case "REFERRED":
      return `Referred ${who}${status ? ` · ${status.toLowerCase()}` : ""}`;
    case "HOST_APPLIED":
      return `Applied to become a host${
        getActivityValue(data, "hostStatus")
          ? ` · ${getActivityValue(data, "hostStatus")?.toLowerCase()}`
          : ""
      }`;
    case "SIGNED_UP":
      return `Joined with ${getLoginTypeLabel(getActivityValue(data, "loginType")) ?? "Email"}`;
    case "BANNED":
      return `Permanently banned by ${who}${
        getActivityValue(data, "reason") ? `: ${getActivityValue(data, "reason")}` : ""
      }`;
    case "SUSPENDED": {
      const durationDays = getActivityNumber(data, "durationDays");
      const bannedUntil = getActivityValue(data, "bannedUntil");
      return `Suspended by ${who} for ${durationDays || "a limited"} days${
        bannedUntil ? ` until ${formatUserDate(bannedUntil, true)}` : ""
      }${getActivityValue(data, "reason") ? `: ${getActivityValue(data, "reason")}` : ""}`;
    }
    case "UNBANNED":
      return `Restriction lifted by ${who}${
        getActivityValue(data, "reason") ? `: ${getActivityValue(data, "reason")}` : ""
      }`;
    default:
      return activity.type.replaceAll("_", " ").toLowerCase();
  }
}

function getActivityIcon(type: string) {
  if (
    type === "PURCHASE" ||
    type === "DIAMOND_PURCHASE" ||
    type === "ADMIN_CREDIT" ||
    type.startsWith("WITHDRAWAL")
  ) {
    return Wallet;
  }
  if (type.startsWith("GIFT") || type.startsWith("PARTY_SHARE")) return Gift;
  if (type === "CALL") return Phone;
  if (type === "LIVE" || type === "PARTY_ROOM") return Video;
  if (type.startsWith("GAME_")) return Gamepad2;
  if (type === "SUPPORT_TICKET") return Headphones;
  if (type === "FOLLOWED" || type === "BLOCKED" || type === "REFERRED") return Heart;
  if (type === "BANNED" || type === "SUSPENDED" || type === "UNBANNED") return Ban;
  return UserRound;
}

function UserAvatar({ user }: { user: DashboardUserProfile }) {
  const imageUrl = getUserProfileImageUrl(user.profile);
  const [imageFailed, setImageFailed] = useState(false);
  const [firstName = "U"] = user.name.trim().split(/\s+/);

  return (
    <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#493276] bg-[#2b1d50] text-lg font-bold text-[#aeb1cd]">
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        firstName.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}

function getStatus(user: DashboardUserProfile) {
  if (user.isBanned) {
    if (user.banType === "TEMPORARY") {
      return {
        label: "Suspended",
        icon: Clock3,
        className: "border-amber-400/20 bg-amber-400/10 text-amber-200",
      };
    }
    return {
      label: "Banned",
      icon: Ban,
      className: "border-rose-400/20 bg-rose-400/10 text-rose-200",
    };
  }
  if (user.verified) {
    return {
      label: "Active",
      icon: CheckCircle2,
      className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
    };
  }
  return {
    label: "Unverified",
    icon: ShieldCheck,
    className: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  };
}

function getUserLocation(user: DashboardUserProfile): string {
  const location =
    typeof user.location === "string" && user.location.trim() ? user.location.trim() : undefined;
  return (
    location ??
    ([user.city, user.country].filter((value): value is string => Boolean(value)).join(", ") || "—")
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail?: string;
  icon: typeof Coins;
}) {
  return (
    <div className="rounded-xl border border-[#362168] bg-[#130538]/55 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <Icon className="h-3.5 w-3.5 shrink-0 text-[#6DF8FB]/70" />
      </div>
      <p className="mt-2 text-base font-semibold tabular-nums text-white">{value}</p>
      {detail && <p className="mt-1 text-[10px] text-slate-500">{detail}</p>}
    </div>
  );
}

function buildStats(stats: UserDetailsStats, user: DashboardUserProfile) {
  return [
    { label: "Coin balance", value: formatNumber(user.coins), icon: Coins },
    { label: "Diamond balance", value: formatNumber(user.diamonds), icon: Gem },
    {
      label: "Coins spent",
      value: formatNumber(user.totalCoinsSpent),
      icon: Wallet,
    },
    {
      label: "Diamonds spent",
      value: formatNumber(user.totalDiamondsSpent),
      icon: Gem,
    },
    {
      label: "Diamonds purchased",
      value: formatNumber(user.totalDiamondsPurchased),
      icon: Gem,
    },
    {
      label: "Coins received",
      value: formatNumber(user.totalCoinsReceived),
      icon: Gift,
    },
    {
      label: "Coin purchases",
      value: formatNumber(stats.purchases?.successCount),
      detail: `${formatNumber(stats.purchases?.coins)} coins · ৳${formatNumber(stats.purchases?.amount)}`,
      icon: Wallet,
    },
    {
      label: "Diamond purchases",
      value: formatNumber(stats.diamondPurchases?.count),
      detail: `${formatNumber(stats.diamondPurchases?.diamonds)} diamonds`,
      icon: Gem,
    },
    {
      label: "Gifts sent",
      value: formatNumber(stats.gifts?.sentCount),
      detail: `${formatNumber(stats.gifts?.diamondsSent)} diamonds · ${formatNumber(stats.gifts?.coinsSent)} coins received`,
      icon: Gift,
    },
    {
      label: "Gifts received",
      value: formatNumber(stats.gifts?.receivedCount),
      detail: `${formatNumber(stats.gifts?.coinsReceived)} coins`,
      icon: Gift,
    },
    {
      label: "Party shares",
      value: `${formatNumber(stats.partyShares?.coinsSent)} sent`,
      detail: `${formatNumber(stats.partyShares?.coinsReceived)} coins received`,
      icon: Users,
    },
    {
      label: "Admin credits",
      value: formatNumber(stats.adminCredits?.count),
      detail: `${formatNumber(stats.adminCredits?.diamonds)} diamonds · ${formatNumber(stats.adminCredits?.coins)} coins`,
      icon: Coins,
    },
    {
      label: "Withdrawals",
      value: formatNumber(stats.withdrawals?.count),
      detail: `${formatNumber(stats.withdrawals?.coins)} coins · ${formatNumber(stats.withdrawals?.rejectedCount)} rejected`,
      icon: Wallet,
    },
    {
      label: "Calls",
      value: `${formatNumber(stats.calls?.total)} total`,
      detail: `${formatNumber(stats.calls?.connected)} connected · ${formatDuration(stats.calls?.totalDurationSeconds)}`,
      icon: Phone,
    },
    {
      label: "Lives hosted",
      value: formatNumber(stats.lives?.count),
      detail: `${formatDuration(stats.lives?.totalDurationSeconds)} · ${formatNumber(stats.lives?.giftCoins)} gift coins`,
      icon: Video,
    },
    {
      label: "Party rooms",
      value: formatNumber(stats.partyRooms?.hosted),
      detail: "hosted",
      icon: Users,
    },
    {
      label: "Game activity",
      value: `${formatNumber(stats.games?.bets)} bets`,
      detail: `${formatNumber(stats.games?.coinsBet)} diamonds bet · ${formatNumber(stats.games?.coinsWon)} diamonds won`,
      icon: Gamepad2,
    },
    {
      label: "Support tickets",
      value: formatNumber(stats.supportTickets),
      icon: Headphones,
    },
    {
      label: "Referrals",
      value: formatNumber(stats.referrals?.referredCount),
      detail: stats.referrals?.referredBy?.referrer?.name
        ? `Invited by ${stats.referrals.referredBy.referrer.name}`
        : "No referrer",
      icon: Heart,
    },
    {
      label: "Blocks",
      value: formatNumber(stats.blocks?.blocked),
      detail: `${formatNumber(stats.blocks?.blockedBy)} blocked this user`,
      icon: Ban,
    },
  ];
}

export const UserDetailsPage = () => {
  const { hasPermission, role } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [category, setCategory] = useState<UserActivityCategory | "all">("all");
  const [page, setPage] = useState(1);
  const [activePanel, setActivePanel] = useState<"activity" | "moderation">("activity");
  const [moderationPage, setModerationPage] = useState(1);
  const [moderationAction, setModerationAction] = useState<UserModerationAction | null>(null);
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);

  const detailsQuery = useGetDashboardUserDetailsQuery(id ?? "", { skip: !id });
  const activityQuery = useGetDashboardUserActivityQuery(
    {
      id: id ?? "",
      page,
      limit: ACTIVITY_LIMIT,
      category: category === "all" ? undefined : category,
    },
    { skip: !id || !detailsQuery.currentData || activePanel !== "activity" }
  );
  const moderationQuery = useGetDashboardUserModerationHistoryQuery(
    { id: id ?? "", page: moderationPage, limit: 20 },
    { skip: !id || !detailsQuery.currentData || activePanel !== "moderation" }
  );

  const details = detailsQuery.currentData?.data;
  const user = details?.user;
  const stats = details?.stats;
  const activity = activityQuery.currentData;
  const activityPageCount = Math.max(1, activity?.pagination.totalPage ?? 1);
  const detailStatus = getApiErrorStatus(detailsQuery.error);
  const status = user ? getStatus(user) : undefined;
  const StatusIcon = status?.icon;
  const userStats = user && stats ? buildStats(stats, user) : [];

  if (!id) {
    return (
      <UserDetailsError
        title="User not found"
        message="The user ID is missing from this page URL."
        onBack={() => navigate("/users")}
      />
    );
  }

  if (detailsQuery.isError && !details) {
    return (
      <UserDetailsError
        title={detailStatus === 404 ? "User not found" : "Unable to load user"}
        message={
          detailStatus === 404
            ? "This account does not exist or is not available in user management."
            : getApiErrorMessage(detailsQuery.error)
        }
        onBack={() => navigate("/users")}
        onRetry={() => void detailsQuery.refetch()}
        showRetry={detailStatus !== 404}
      />
    );
  }

  if (!user || !stats) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#362168] bg-[#1F1142]">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
          Loading user profile…
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => navigate("/users")}
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to users
      </button>

      {detailsQuery.isError && details && (
        <p className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-200">
          The latest profile refresh failed: {getApiErrorMessage(detailsQuery.error)}
        </p>
      )}

      <section className="rounded-2xl border border-[#362168] bg-gradient-to-br from-[#21164a] to-[#1F1142] p-5 md:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <UserAvatar user={user} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white">{user.name}</h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status?.className}`}>
                {StatusIcon && <StatusIcon className="h-3 w-3" />}
                {status?.label}
              </span>
              <span className="rounded-full border border-[#6DF8FB]/20 bg-[#6DF8FB]/10 px-2.5 py-1 text-[10px] font-semibold text-[#9dfbfc]">
                {user.role}
              </span>
              {getLoginTypeLabel(user.loginType) && (
                <span className="rounded-full border border-[#362168] bg-[#130538]/70 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                  {getLoginTypeLabel(user.loginType)} login
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-sm text-slate-400">{user.email}</p>
            {user.bio && <p className="mt-3 max-w-3xl text-xs leading-relaxed text-slate-300">{user.bio}</p>}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-400">
              {user.contact && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  {user.contact}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {getUserLocation(user)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                Joined {formatUserDate(user.createdAt)}
              </span>
              {user.language && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-slate-500" />
                  {user.language}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {user.level != null && (
                <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                  Level <strong className="ml-1 text-white">{user.level}</strong>
                </span>
              )}
              {user.dateOfBirth && (
                <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                  Born <strong className="ml-1 text-white">{formatUserDate(user.dateOfBirth)}</strong>
                </span>
              )}
              {user.callRate != null && (
                <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                  Call rate <strong className="ml-1 text-white">{formatNumber(user.callRate)} diamonds/min</strong>
                </span>
              )}
              <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                Followers <strong className="ml-1 text-white">{formatNumber(user.totalFollowers)}</strong>
              </span>
              <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                Following <strong className="ml-1 text-white">{formatNumber(user.totalFollowing)}</strong>
              </span>
              <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                Friends <strong className="ml-1 text-white">{formatNumber(user.totalFriends)}</strong>
              </span>
              {user.hostStatus && (
                <span className="rounded-lg border border-[#362168] bg-[#130538]/60 px-2.5 py-1.5 text-[10px] text-slate-300">
                  Host application <strong className="ml-1 capitalize text-white">{user.hostStatus}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-white">Account moderation</p>
          {user.isBanned ? (
            <p className="mt-1 text-[11px] text-slate-400">
              {user.banReason || "No moderation reason recorded."}
              {user.bannedUntil && (
                <span className="ml-1 text-amber-200">
                  Ends {formatUserDate(user.bannedUntil, true)}
                </span>
              )}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">
              Apply a temporary suspension or permanent ban when required by policy.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!user.isBanned ? (
            <>
              <button
                type="button"
                onClick={() => setModerationAction("suspend")}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/[0.08] px-3 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-400/[0.15]"
              >
                <Clock3 className="h-3.5 w-3.5" />
                Suspend
              </button>
              <button
                type="button"
                onClick={() => setModerationAction("ban")}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-rose-400/25 bg-rose-400/[0.08] px-3 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-400/[0.15]"
              >
                <Ban className="h-3.5 w-3.5" />
                Ban permanently
              </button>
            </>
          ) : (
            <>
              {user.banType === "TEMPORARY" && (
                <button
                  type="button"
                  onClick={() => setModerationAction("ban")}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-rose-400/25 bg-rose-400/[0.08] px-3 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-400/[0.15]"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Ban permanently
                </button>
              )}
              <button
                type="button"
                onClick={() => setModerationAction("unban")}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.08] px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-400/[0.15]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Unban
              </button>
            </>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-white">Wallet balances</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Diamonds are spent on gifts and games; coins are withdrawable earnings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs font-semibold text-amber-200">
            <Gem className="h-3.5 w-3.5" />
            {formatNumber(user.diamonds)} diamonds
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#362168] bg-[#130538]/60 px-3 py-2 text-xs font-semibold text-slate-200">
            <Coins className="h-3.5 w-3.5 text-[#6DF8FB]" />
            {formatNumber(user.coins)} coins
          </span>
          {role === "SUPER_ADMIN" && hasPermission("users:update") && (
            <button
              type="button"
              onClick={() => setCreditDialogOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#6DF8FB] px-3 text-xs font-bold text-[#130538] hover:bg-[#6DF8FB]/90"
            >
              <Wallet className="h-3.5 w-3.5" />
              Credit wallet
            </button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Account overview</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Lifetime activity and wallet statistics from the user profile API.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {userStats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
        <div className="flex flex-col gap-3 border-b border-[#362168] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1" role="tablist" aria-label="User history">
              <button
                type="button"
                role="tab"
                aria-selected={activePanel === "activity"}
                onClick={() => setActivePanel("activity")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  activePanel === "activity" ? "bg-[#6DF8FB]/10 text-[#9dfbfc]" : "text-slate-400 hover:text-white"
                }`}
              >
                Activity
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePanel === "moderation"}
                onClick={() => setActivePanel("moderation")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  activePanel === "moderation" ? "bg-[#6DF8FB]/10 text-[#9dfbfc]" : "text-slate-400 hover:text-white"
                }`}
              >
                Moderation history
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {activePanel === "activity"
                ? activity?.pagination.total != null
                  ? `${numberFormatter.format(activity.pagination.total)} events`
                  : "Recent account events"
                : moderationQuery.currentData?.pagination.total != null
                  ? `${numberFormatter.format(moderationQuery.currentData.pagination.total)} moderation actions`
                  : "Account restriction and restoration history"}
            </p>
          </div>
          {activePanel === "activity" && (
            <Select
              value={category}
              onValueChange={(value) => {
                const nextCategory = categories.find((item) => item.value === value);
                if (!nextCategory) return;
                setCategory(nextCategory.value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full border-[#362168] bg-[#130538] text-xs text-white sm:w-[180px]">
                <SelectValue placeholder="Filter activity" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {activePanel === "activity" && activityQuery.isError && (
          <div className={`px-5 py-5 text-center ${activity ? "border-b border-[#362168]" : "py-10"}`}>
            <p className="text-xs text-rose-200">
              {activity
                ? `Could not refresh activity: ${getApiErrorMessage(activityQuery.error)}`
                : `Could not load activity: ${getApiErrorMessage(activityQuery.error)}`}
            </p>
            <button
              type="button"
              onClick={() => void activityQuery.refetch()}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#6DF8FB] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {activePanel === "activity" && activityQuery.isFetching && !activity && (
          <div className="flex items-center justify-center gap-2 px-5 py-12 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading activity…
          </div>
        )}

        {activePanel === "activity" && activity && (
          <>
            {activity.data.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-slate-300">No activity found</p>
                <p className="mt-1 text-xs text-slate-500">
                  There are no events in this category.
                </p>
              </div>
            ) : (
              <ol className="divide-y divide-[#362168]/70">
                {activity.data.map((item) => {
                  const Icon = getActivityIcon(item.type);
                  return (
                    <li key={`${item.type}-${item._id}`} className="flex gap-3 px-4 py-4 sm:px-5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#362168] bg-[#130538] text-[#6DF8FB]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-relaxed text-slate-200">
                          {describeActivity(item)}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {formatUserDate(item.at, true)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {activityPageCount > 1 && (
              <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs">
                <span className="text-slate-500">
                  Page {activity.pagination.page} of {activityPageCount}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || activityQuery.isFetching}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= activityPageCount || activityQuery.isFetching}
                    onClick={() => setPage((current) => Math.min(activityPageCount, current + 1))}
                    className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {activePanel === "moderation" && moderationQuery.isError && (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-rose-200">
              Could not load moderation history: {getApiErrorMessage(moderationQuery.error)}
            </p>
            <button
              type="button"
              onClick={() => void moderationQuery.refetch()}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#6DF8FB] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {activePanel === "moderation" && moderationQuery.isFetching && !moderationQuery.currentData && (
          <div className="flex items-center justify-center gap-2 px-5 py-12 text-xs text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#6DF8FB]" />
            Loading moderation history…
          </div>
        )}

        {activePanel === "moderation" && moderationQuery.currentData && (
          <>
            {moderationQuery.currentData.data.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-slate-300">No moderation history</p>
                <p className="mt-1 text-xs text-slate-500">No ban, suspension or unban actions are recorded.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#362168] bg-[#130538]/50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3">Duration</th>
                      <th className="px-4 py-3">Admin</th>
                      <th className="px-4 py-3">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#362168]/70">
                    {moderationQuery.currentData.data.map((record) => (
                      <tr key={record._id}>
                        <td className="px-4 py-3">
                          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                            record.action === "UNBAN"
                              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                              : record.action === "SUSPEND"
                                ? "border-amber-400/20 bg-amber-400/10 text-amber-200"
                                : "border-rose-400/20 bg-rose-400/10 text-rose-200"
                          }`}>
                            {record.action}
                          </span>
                        </td>
                        <td className="max-w-[240px] px-4 py-3 text-slate-300">{record.reason || "—"}</td>
                        <td className="px-4 py-3 text-slate-400">
                          {record.durationDays
                            ? `${record.durationDays} days${record.bannedUntil ? ` · until ${formatUserDate(record.bannedUntil, true)}` : ""}`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-300">{record.by?.name ?? "Unknown admin"}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                          {formatUserDate(record.createdAt, true)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {moderationQuery.currentData.pagination.totalPage > 1 && (
              <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs">
                <span className="text-slate-500">
                  Page {moderationQuery.currentData.pagination.page} of {moderationQuery.currentData.pagination.totalPage}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={moderationPage <= 1 || moderationQuery.isFetching}
                    onClick={() => setModerationPage((current) => Math.max(1, current - 1))}
                    className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={moderationPage >= moderationQuery.currentData.pagination.totalPage || moderationQuery.isFetching}
                    onClick={() => setModerationPage((current) => current + 1)}
                    className="rounded-lg border border-[#362168] px-3 py-1.5 text-slate-300 hover:text-white disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {user.hostAppliedAt && (
        <p className="text-[10px] text-slate-500">
          Host application submitted {formatUserDate(user.hostAppliedAt, true)}
        </p>
      )}

      {role === "SUPER_ADMIN" && hasPermission("users:update") && (
        <WalletCreditDialog
          userId={user._id}
          userName={user.name}
          open={creditDialogOpen}
          onClose={() => setCreditDialogOpen(false)}
        />
      )}

      {moderationAction && (
        <UserModerationDialog
          key={moderationAction}
          action={moderationAction}
          userId={user._id}
          userName={user.name}
          onClose={() => setModerationAction(null)}
          onConflict={() => void detailsQuery.refetch()}
        />
      )}
    </div>
  );
};

function UserDetailsError({
  title,
  message,
  onBack,
  onRetry,
  showRetry = false,
}: {
  title: string;
  message: string;
  onBack: () => void;
  onRetry?: () => void;
  showRetry?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-12 text-center">
      <p className="text-base font-semibold text-white">{title}</p>
      <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-400">{message}</p>
      <div className="mt-5 flex justify-center gap-2">
        {showRetry && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg border border-[#362168] bg-[#130538] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg bg-[#6DF8FB] px-4 py-2 text-xs font-semibold text-[#130538] transition-colors hover:bg-[#8dfbfc]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to users
        </button>
      </div>
    </div>
  );
}

export default UserDetailsPage;
