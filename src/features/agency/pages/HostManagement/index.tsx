import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BadgeDollarSign, Clock, Radio, Search, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { HostEntity } from "@/features/shared/types";
import {
  createHostRecord,
  getAgencyById,
  getHostsByAgencyId,
  updateAgencyRecord,
  updateHostRecord,
} from "@/features/shared/mock/mockData";
import { AgencyHostTable } from "./components/AgencyHostTable";
import { AgencyHostRegistration, RegisterHostModal } from "./components/RegisterHostModal";
import { agencyCommissionBdt, formatBdt, matchesRosterFilter, RosterFilter } from "./roster";

const FILTERS: { id: RosterFilter; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
  { id: "waiting", label: "Waiting" },
  { id: "restricted", label: "Restricted" },
];

function syncAgencyCounts(agencyId: string) {
  const roster = getHostsByAgencyId(agencyId);
  if (!getAgencyById(agencyId)) return;
  updateAgencyRecord(agencyId, {
    totalHosts: roster.length,
    activeHosts: roster.filter((host) => host.accountStatus === "active").length,
  });
}

export const HostManagementPage: React.FC = () => {
  const { user } = useAuth();
  const agencyId = user?.agencyId || "";
  const agencyName = user?.agencyName || "Your agency";
  const [searchParams, setSearchParams] = useSearchParams();
  const [hosts, setHosts] = useState<HostEntity[]>(() => getHostsByAgencyId(agencyId));
  const [registerOpen, setRegisterOpen] = useState(false);
  const commissionRate = getAgencyById(agencyId)?.commissionRate ?? 8;

  useEffect(() => {
    setHosts(getHostsByAgencyId(agencyId));
  }, [agencyId]);

  const search = searchParams.get("search") || "";
  const status = (searchParams.get("status") as RosterFilter) || "ALL";

  const refresh = () => setHosts(getHostsByAgencyId(agencyId));

  const visibleHosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return hosts.filter((host) => {
      if (!matchesRosterFilter(host, status)) return false;
      if (!query) return true;
      return (
        host.fullName.toLowerCase().includes(query) ||
        host.username.toLowerCase().includes(query) ||
        host.hostCode.toLowerCase().includes(query)
      );
    });
  }, [hosts, search, status]);

  const counts = useMemo(
    () => ({
      roster: hosts.length,
      live: hosts.filter((host) => host.isLive).length,
      waiting: hosts.filter((host) => host.verificationStatus !== "approved").length,
      active: hosts.filter((host) => host.accountStatus === "active").length,
      commission: hosts.reduce(
        (sum, host) => sum + agencyCommissionBdt(host.totalEarningDiamonds, commissionRate),
        0
      ),
    }),
    [hosts, commissionRate]
  );

  const setFilter = (patch: { search?: string; status?: RosterFilter }) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (patch.search !== undefined) {
        if (patch.search) next.set("search", patch.search);
        else next.delete("search");
      }
      if (patch.status) {
        if (patch.status === "ALL") next.delete("status");
        else next.set("status", patch.status);
      }
      return next;
    });
  };

  const registerHost = (data: AgencyHostRegistration) => {
    const created = createHostRecord({
      ...data,
      email: data.email || `${data.username}@hugcall.live`,
      country: "Bangladesh",
      hostType: "UNDER_AGENCY",
      agencyId,
      agencyName,
      accountStatus: "pending",
      verificationStatus: "pending",
      registeredVia: "agency",
    });
    syncAgencyCounts(agencyId);
    refresh();
    setRegisterOpen(false);
    toast.success(`${created.fullName} is registered. Admin will verify the identity before they can go live.`);
  };

  const pauseHost = (host: HostEntity) => {
    updateHostRecord(host.id, { accountStatus: "inactive", isLive: false });
    syncAgencyCounts(agencyId);
    refresh();
    toast.success(`${host.fullName} is paused.`);
  };

  const activateHost = (host: HostEntity) => {
    updateHostRecord(host.id, { accountStatus: "active" });
    syncAgencyCounts(agencyId);
    refresh();
    toast.success(`${host.fullName} is active.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Host Management</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            {agencyName} earns {commissionRate}% of each host's diamond earnings. 100 diamonds = ৳50.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRegisterOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6DF8FB] px-5 py-2 text-xs font-bold text-[#130538]"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Register host
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "Roster", value: String(counts.roster), note: "Hosts on your contract", icon: Users, tone: "text-indigo-300 bg-indigo-500/15" },
          { label: "Live now", value: String(counts.live), note: "Broadcasting", icon: Radio, tone: "text-emerald-300 bg-emerald-500/15" },
          { label: "Waiting on admin", value: String(counts.waiting), note: "Identity still open", icon: Clock, tone: "text-amber-300 bg-amber-500/15" },
          { label: "Your commission", value: formatBdt(counts.commission), note: `${commissionRate}% of host earnings`, icon: BadgeDollarSign, tone: "text-[#6DF8FB] bg-[#6DF8FB]/10" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${card.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-4 text-xs text-slate-400">{card.label}</p>
              <p className="text-2xl font-bold tracking-tight text-white">{card.value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setFilter({ search: event.target.value })}
            placeholder="Search name, username, code"
            className="w-full rounded-full border border-[#362168] bg-[#1F1142] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#6DF8FB]"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setFilter({ status: filter.id })}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                status === filter.id
                  ? "bg-[#6DF8FB] text-[#130538]"
                  : "border border-[#362168] bg-[#1F1142] text-slate-300"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <AgencyHostTable
        hosts={visibleHosts}
        commissionRate={commissionRate}
        onPause={pauseHost}
        onActivate={activateHost}
      />

      {registerOpen && (
        <RegisterHostModal
          isOpen
          agencyName={agencyName}
          onClose={() => setRegisterOpen(false)}
          onSubmit={registerHost}
        />
      )}

    </div>
  );
};

export default HostManagementPage;
