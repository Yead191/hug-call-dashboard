import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { AgencyOverview, formatBdt } from "../overview";

export const EarningsAndInvite: React.FC<{ data: AgencyOverview }> = ({ data }) => {
  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(data.inviteLink);
      } else {
        throw new Error("clipboard unavailable");
      }
      toast.success("Invite link copied.");
    } catch {
      toast.message(data.inviteLink, { description: "Copy this invite link." });
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6">
        <div className="flex items-center justify-between pb-4">
          <div>
            <h2 className="text-base font-bold text-white">Earnings</h2>
            <p className="text-xs text-slate-400">These bars add up to the commission above</p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chart} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2D1A56" vertical={false} />
              <XAxis dataKey="label" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
              />
              <Tooltip
                cursor={{ fill: "rgba(109, 248, 251, 0.05)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0].payload as { label: string; amount: number };
                  return (
                    <div className="rounded-xl border border-[#362168] bg-[#130538] px-3 py-2 text-xs">
                      <p className="text-slate-400">{point.label}</p>
                      <p className="text-sm font-bold text-[#6DF8FB]">{formatBdt(point.amount)}</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="amount" fill="#34D399" radius={[8, 8, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="xl:col-span-4 rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-base font-bold text-white">Invite a host</h2>
          <p className="text-xs text-slate-400 mt-1">Hosts who join with this link stay on your roster.</p>
          <p className="mt-4 text-sm font-semibold text-[#6DF8FB] break-all">{data.inviteLink}</p>
        </div>
        <button
          type="button"
          onClick={copyLink}
          className="mt-6 w-full py-2.5 rounded-full bg-[#6DF8FB] text-[#130538] text-sm font-bold cursor-pointer"
        >
          Copy link
        </button>
      </div>
    </div>
  );
};
