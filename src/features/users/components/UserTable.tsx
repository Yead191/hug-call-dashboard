import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Users } from "lucide-react";
import type { DashboardUser } from "@/api/usersApi";
import { formatUserDate, getUserProfileImageUrl } from "../utils";

interface UserTableProps {
  users: DashboardUser[];
  isLoading: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-US");

function getStatus(user: DashboardUser) {
  if (user.isBanned) {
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
  return (
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-4">User</th>
              <th className="px-4 py-4">Role</th>
              <th className="px-4 py-4 text-right">Coins</th>
              <th className="px-4 py-4 text-right">Followers</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Joined</th>
              <th className="px-5 py-4 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#362168]/70">
            {isLoading ? (
              Array.from({ length: 6 }, (_, index) => (
                <tr key={index}>
                  <td colSpan={7} className="px-5 py-4">
                    <div className="h-8 animate-pulse rounded-lg bg-white/[0.04]" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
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
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-300">
                      {numberFormatter.format(user.totalFollowers ?? 0)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dotClassName}`} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-400">
                      {formatUserDate(user.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/users/${encodeURIComponent(user._id)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#362168] bg-[#130538] px-3 py-2 text-[11px] font-semibold text-slate-300 transition-colors hover:border-[#6DF8FB]/40 hover:text-[#6DF8FB]"
                      >
                        View
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
