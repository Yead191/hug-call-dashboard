import React from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes/routePaths";
import { AgencyOverview, formatBdt } from "../overview";

export const RosterAndActivity: React.FC<{ data: AgencyOverview }> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7 rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3">
          <div>
            <h2 className="text-base font-bold text-white">Top hosts</h2>
            <p className="text-xs text-slate-400">Commission they generated for you</p>
          </div>
          <Link to={ROUTES.HOST_MANAGEMENT} className="text-xs font-semibold text-[#6DF8FB] hover:underline">
            View roster
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-[#362168]">
              <tr>
                <th className="py-2 pr-3 font-medium">Host</th>
                <th className="py-2 px-3 font-medium">Level</th>
                <th className="py-2 px-3 font-medium text-right">Commission</th>
                <th className="py-2 pl-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.hostsTable.map((host) => (
                <tr key={host.id} className="border-b border-[#362168]/50 last:border-0">
                  <td className="py-3 pr-3 font-semibold text-white">{host.name}</td>
                  <td className="py-3 px-3 text-slate-300">{host.level}</td>
                  <td className="py-3 px-3 text-right text-white">{formatBdt(host.commissionBdt)}</td>
                  <td className="py-3 pl-3 text-right">
                    <span className={host.online ? "text-emerald-300" : "text-slate-400"}>
                      {host.online ? "Online" : "Offline"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="xl:col-span-5 grid grid-cols-1 gap-6">
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6">
          <h2 className="text-base font-bold text-white">Where the commission came from</h2>
          <div className="mt-4 space-y-3">
            {data.rewards.map((row) => (
              <div key={row.label} className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{row.label}</span>
                <span className="font-semibold text-white">{formatBdt(row.amount)}</span>
              </div>
            ))}
            <div className="flex items-center justify-between text-sm pt-3 border-t border-[#362168]">
              <span className="text-slate-400">Total</span>
              <span className="font-bold text-[#6DF8FB]">{formatBdt(data.commissionBdt)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6">
          <h2 className="text-base font-bold text-white">Roster activity</h2>
          <div className="mt-4 space-y-3">
            {data.activity.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.detail}</p>
                </div>
                <span className="text-[11px] text-slate-500 shrink-0">{item.timeAgo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
