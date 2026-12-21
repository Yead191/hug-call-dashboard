import { useState } from "react";
import { Link } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowUpRight, Ban, Clock3, MoreHorizontal, ShieldCheck, Users } from "lucide-react";
import type { DashboardUser } from "@/api/usersApi";
import { formatUserDate, getLoginTypeLabel, getUserProfileImageUrl } from "../utils";
import { UserModerationDialog } from "./UserModerationDialog";
import type { UserModerationAction } from "./UserModerationDialog";

interface UserTableProps {
  users: DashboardUser[];
  isLoading: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-US");

function getStatus(user: DashboardUser) {
  if (user.isBanned) {
    if (user.banType === "TEMPORARY") {
      return {
        label: "Suspended",
        detail: user.bannedUntil ? `Until ${formatUserDate(user.bannedUntil, true)}` : undefined,
        className: "border-amber-400/20 bg-amber-400/10 text-amber-300",
        dotClassName: "bg-amber-300",
      };
    }
    return {
      label: "Banned",
      className: "border-rose-400/20 bg-rose-400/10 text-rose-300",
      dotClassName: "bg-rose-300",
    };
  }
  if (user.verified) {
    return {
      label: "Active",
      className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      dotClassName: "bg-emerald-300",
    };
  }
  return {
    label: "Unverified",
    className: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    dotClassName: "bg-amber-300",
  };
}

function getRoleClass(role: DashboardUser["role"]) {
  switch (role) {
    case "HOST":
      return "border-violet-400/20 bg-violet-400/10 text-violet-200";
    case "AGENCY":
      return "border-sky-400/20 bg-sky-400/10 text-sky-200";
    default:
      return "border-[#6DF8FB]/20 bg-[#6DF8FB]/10 text-[#9dfbfc]";
  }
}

function UserAvatar({ user }: { user: DashboardUser }) {
  const imageUrl = getUserProfileImageUrl(user.profile);
  const [imageFailed, setImageFailed] = useState(false);
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#493276] bg-[#2b1d50] text-xs font-bold text-[#aeb1cd]">
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initials || "U"
      )}
    </span>
  );
}

export function UserTable({ users, isLoading }: UserTableProps) {
  const [moderation, setModeration] = useState<{
    user: DashboardUser;
    action: UserModerationAction;
  } | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1020px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-4">User</th>
              <th className="px-4 py-4">Role</th>
              <th className="px-4 py-4 text-right">Coins</th>
              <th className="px-4 py-4 text-right">Diamonds</th>
              <th className="px-4 py-4 text-right">Followers</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Joined</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {isLoading ? (
              Array.from({ length: 6 }, (_, index) => (
                <tr key={index}>
                  <td colSpan={8} className="px-5 py-4">
                    <div className="h-8 animate-pulse rounded-lg bg-white/[0.04]" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-16 text-center">
                  <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#362168] bg-[#130538] text-slate-500">
                    <Users className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-slate-200">No users found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try changing the search or filters.
                  </p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const status = getStatus(user);
                return (
                  <tr key={user._id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">{user.email}</p>
                          {getLoginTypeLabel(user.loginType) && (
                            <span className="mt-1 inline-flex rounded-full border border-[#362168] bg-[#130538]/70 px-2 py-0.5 text-[9px] font-semibold text-slate-300">
                              {getLoginTypeLabel(user.loginType)}
                            </span>
                          )}
                          {user.contact && (
                            <p className="mt-0.5 truncate text-[10px] text-slate-500">
                              {user.contact}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getRoleClass(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-slate-200">
                      {numberFormatter.format(user.coins ?? 0)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium tabular-nums text-amber-200">
                      {numberFormatter.format(user.diamonds ?? 0)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-300">
                      {numberFormatter.format(user.totalFollowers ?? 0)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="space-y-1">
                        <span
                          title={user.banReason ?? undefined}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClassName}`} />
                          {status.label}
                        </span>
                        {status.detail && (
                          <p className="text-[10px] text-slate-500">{status.detail}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-400">
                      {formatUserDate(user.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button
                            type="button"
                            aria-label={`Actions for ${user.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#362168] bg-[#130538] text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6DF8FB]/50"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Content
                            align="end"
                            sideOffset={6}
                            className="z-50 min-w-[190px] rounded-xl border border-[#362168] bg-[#1F1142] p-1.5 shadow-2xl"
                          >
                            <DropdownMenu.Item asChild>
                              <Link
                                to={`/users/${encodeURIComponent(user._id)}`}
                                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 outline-none hover:bg-[#2A1A50] hover:text-white focus:bg-[#2A1A50]"
                              >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                                View profile
                              </Link>
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="my-1 h-px bg-[#362168]" />
                            {!user.isBanned ? (
                              <>
                                <DropdownMenu.Item
                                  onSelect={() => setModeration({ user, action: "suspend" })}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-amber-200 outline-none hover:bg-amber-400/10 focus:bg-amber-400/10"
                                >
                                  <Clock3 className="h-3.5 w-3.5" />
                                  Suspend
                                </DropdownMenu.Item>
                                <DropdownMenu.Item
                                  onSelect={() => setModeration({ user, action: "ban" })}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-200 outline-none hover:bg-rose-400/10 focus:bg-rose-400/10"
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                  Ban permanently
                                </DropdownMenu.Item>
                              </>
                            ) : (
                              <>
                                {user.banType === "TEMPORARY" && (
                                  <DropdownMenu.Item
                                    onSelect={() => setModeration({ user, action: "ban" })}
                                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-200 outline-none hover:bg-rose-400/10 focus:bg-rose-400/10"
                                  >
                                    <Ban className="h-3.5 w-3.5" />
                                    Ban permanently
                                  </DropdownMenu.Item>
                                )}
                                <DropdownMenu.Item
                                  onSelect={() => setModeration({ user, action: "unban" })}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-emerald-200 outline-none hover:bg-emerald-400/10 focus:bg-emerald-400/10"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  Unban
                                </DropdownMenu.Item>
                              </>
                            )}
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {moderation && (
        <UserModerationDialog
          key={`${moderation.user._id}-${moderation.action}`}
          action={moderation.action}
          userId={moderation.user._id}
          userName={moderation.user.name}
          onClose={() => setModeration(null)}
        />
      )}
    </div>
  );
}
