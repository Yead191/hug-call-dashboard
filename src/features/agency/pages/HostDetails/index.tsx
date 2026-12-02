import React, { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeDollarSign,
  Calendar,
  Clock,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Radio,
  ShieldAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { DocumentUpload } from "@/components/common/DocumentUpload";
import { formatDate } from "@/lib/date";
import { HostActivityTab } from "@/features/hosts/pages/HostDetails/components/HostActivityTab";
import { HostCallsTab } from "@/features/hosts/pages/HostDetails/components/HostCallsTab";
import { HostReportsTab } from "@/features/hosts/pages/HostDetails/components/HostReportsTab";
import {
  getActivityLogsByEntity,
  getAgencyById,
  getHostById,
  getHostCalls,
  getHostReports,
  updateHostRecord,
} from "@/features/shared/mock/mockData";
import { DocumentType, HostEntity } from "@/features/shared/types";
import { ROUTES } from "@/routes/routePaths";
import {
  agencyCommissionBdt,
  agencyHostAction,
  formatBdt,
  hostEarningBdt,
} from "../HostManagement/roster";

type DetailTab = "overview" | "calls" | "commission" | "identity" | "reports" | "activity";

const TABS: { id: DetailTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "calls", label: "Received calls" },
  { id: "commission", label: "Commission" },
  { id: "identity", label: "Identity" },
  { id: "reports", label: "Reports" },
  { id: "activity", label: "Activity" },
];

export const AgencyHostDetailsPage: React.FC = () => {
  const { hostId } = useParams<{ hostId: string }>();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [host, setHost] = useState<HostEntity | undefined>(() =>
    hostId ? getHostById(hostId) : undefined
  );
  const [front, setFront] = useState(host?.documentImageUrl || "");
  const [back, setBack] = useState(host?.documentBackImageUrl || "");
  const [documentType, setDocumentType] = useState<DocumentType>(host?.documentType || "NID");
  const [docError, setDocError] = useState("");

  const tab = (searchParams.get("tab") as DetailTab) || "overview";
  const owned = Boolean(host && user?.agencyId && host.agencyId === user.agencyId);
  const rate = getAgencyById(user?.agencyId || "")?.commissionRate ?? 8;

  const calls = useMemo(() => (host ? getHostCalls(host.id) : []), [host]);
  const reports = useMemo(() => (host ? getHostReports(host.id) : []), [host]);
  const activity = useMemo(() => (host ? getActivityLogsByEntity(host.id) : []), [host]);

  if (!host || !owned) {
    return (
      <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-16 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-rose-300" />
        <h1 className="mt-4 text-lg font-bold text-white">This host is not on your roster</h1>
        <Link
          to={ROUTES.HOST_MANAGEMENT}
          className="mt-4 inline-flex text-sm font-bold text-[#6DF8FB]"
        >
          Back to hosts
        </Link>
      </div>
    );
  }

  const action = agencyHostAction(host);
  const earning = hostEarningBdt(host.totalEarningDiamonds);
  const commission = agencyCommissionBdt(host.totalEarningDiamonds, rate);

  const setTab = (next: DetailTab) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set("tab", next);
      return params;
    });
  };

  const pauseHost = () => {
    const updated = updateHostRecord(host.id, { accountStatus: "inactive", isLive: false });
    setHost(updated);
    toast.success(`${host.fullName} is paused.`);
  };

  const activateHost = () => {
    const updated = updateHostRecord(host.id, { accountStatus: "active" });
    setHost(updated);
    toast.success(`${host.fullName} is active.`);
  };

  const resubmit = () => {
    if (!front || (documentType === "NID" && !back)) {
      setDocError("Attach a clear front, and the back when the document is an NID.");
      return;
    }
    const updated = updateHostRecord(host.id, {
      documentType,
      documentImageUrl: front,
      documentBackImageUrl: back || undefined,
      verificationStatus: "pending",
      rejectionReason: undefined,
      accountStatus: "pending",
      isLive: false,
    });
    setHost(updated);
    toast.success("Documents are back with admin.");
  };

  return (
    <div className="space-y-6">
      <Link
        to={ROUTES.HOST_MANAGEMENT}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#6DF8FB]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Host Management
      </Link>

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-xl sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="relative">
              <img
                src={host.profile}
                alt=""
                className="h-20 w-20 rounded-2xl border border-[#362168] object-cover"
              />
              {host.isLive && (
                <span className="absolute -right-1 -top-1 inline-flex items-center gap-1 rounded-full border-2 border-[#1F1142] bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  <Radio className="h-2.5 w-2.5" />
                  LIVE
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-white">{host.fullName}</h1>
                <span className="font-mono text-xs text-slate-400">@{host.username}</span>
                <span className="rounded-full border border-[#362168] bg-[#130538] px-2.5 py-0.5 font-mono text-xs text-[#A78BFA]">
                  {host.hostCode}
                </span>
                <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-xs font-bold text-[#A78BFA]">
                  LV {host.level}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={host.verificationStatus} />
                <StatusBadge status={host.accountStatus} />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  {host.phone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  {host.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {host.country}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {action === "pause" && (
              <button
                type="button"
                onClick={pauseHost}
                className="rounded-full border border-[#362168] px-4 py-2 text-xs font-bold text-white"
              >
                Pause host
              </button>
            )}
            {action === "activate" && (
              <button
                type="button"
                onClick={activateHost}
                className="rounded-full bg-[#6DF8FB] px-4 py-2 text-xs font-bold text-[#130538]"
              >
                Activate host
              </button>
            )}
            {action === "waiting" && (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-200">
                Waiting for admin verification
              </span>
            )}
            {action === "locked" && (
              <span className="rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-200">
                Only admin can change this status
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Diamonds earned"
          value={<DiamondAmount amount={host.totalEarningDiamonds} size="sm" showExact />}
          note="Lifetime gifts and calls"
        />
        <Metric
          label="Your commission"
          value={formatBdt(commission)}
          note={`${rate}% of ${formatBdt(earning)}`}
          accent
        />
        <Metric
          label="Received calls"
          value={host.receivedCallsCount.toLocaleString("en-US")}
          note="1-on-1 connections"
        />
        <Metric
          label="Live hours"
          value={`${host.liveHours}h`}
          note={`${host.totalStreams} streams`}
        />
      </div>

      {(host.rejectionReason || host.suspensionReason) && (
        <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-5 py-4 text-sm text-slate-200">
          {host.rejectionReason && <p>{host.rejectionReason}</p>}
          {host.suspensionReason && <p>{host.suspensionReason}</p>}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
              tab === item.id
                ? "bg-[#6DF8FB] text-[#130538]"
                : "border border-[#362168] bg-[#1F1142] text-slate-300"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-6 lg:col-span-2">
            <h2 className="text-sm font-bold text-white">Host record</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <Fact
                label="Date of birth"
                value={host.dateOfBirth ? formatDate(host.dateOfBirth) : "Not provided"}
                icon={Calendar}
              />
              <Fact label="Joined" value={formatDate(host.joinedAt)} icon={Clock} />
              <Fact
                label="Followers"
                value={host.followersCount.toLocaleString("en-US")}
                icon={Users}
              />
              <Fact
                label="Available balance"
                value={`${host.availableBalanceDiamonds.toLocaleString("en-US")} diamonds`}
                icon={BadgeDollarSign}
              />
              <Fact
                label="Withdrawn"
                value={`${host.totalWithdrawalDiamonds.toLocaleString("en-US")} diamonds`}
                icon={BadgeDollarSign}
              />
              <Fact label="Registered via" value="Agency" icon={Users} />
            </div>
          </div>
          <div className="rounded-2xl border border-[#6DF8FB]/30 bg-[#1F1142] p-6">
            <div className="flex items-center gap-2 text-[#6DF8FB]">
              <BadgeDollarSign className="h-4 w-4" />
              <h2 className="text-sm font-bold">Commission on this host</h2>
            </div>
            <p className="mt-4 text-3xl font-bold text-white">{formatBdt(commission)}</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              {host.totalEarningDiamonds.toLocaleString("en-US")} diamonds convert to{" "}
              {formatBdt(earning)}. Your rate is {rate}%.
            </p>
            <button
              type="button"
              onClick={() => setTab("commission")}
              className="mt-4 text-xs font-bold text-[#6DF8FB]"
            >
              Open the breakdown
            </button>
          </div>
        </section>
      )}

      {tab === "calls" && <HostCallsTab calls={calls} />}

      {tab === "commission" && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Metric
              label="Diamond earnings"
              value={host.totalEarningDiamonds.toLocaleString("en-US")}
              note="What this host earned"
            />
            <Metric label="Value in BDT" value={formatBdt(earning)} note="100 diamonds = ৳50" />
            <Metric
              label="Agency commission"
              value={formatBdt(commission)}
              note={`${rate}% stays with you`}
              accent
            />
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
            <div className="flex items-center gap-2 border-b border-[#362168] px-5 py-4">
              <PhoneCall className="h-4 w-4 text-[#6DF8FB]" />
              <h2 className="text-sm font-bold text-white">Commission from recent calls</h2>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Caller</th>
                  <th className="px-5 py-3 font-medium">Diamonds</th>
                  <th className="px-5 py-3 font-medium">Your cut</th>
                  <th className="px-5 py-3 text-right font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr key={call.id} className="border-t border-[#362168]/60">
                    <td className="px-5 py-3 font-semibold text-white">@{call.callerUsername}</td>
                    <td className="px-5 py-3 text-slate-200">
                      {call.earnedDiamonds.toLocaleString("en-US")}
                    </td>
                    <td className="px-5 py-3 font-bold text-[#6DF8FB]">
                      {formatBdt(agencyCommissionBdt(call.earnedDiamonds, rate))}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-400">
                      {formatDate(call.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "identity" && (
        <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Identity documents</h2>
              <p className="mt-1 text-xs text-slate-400">
                You can see the NID or passport. Admin is the one who verifies it.
              </p>
            </div>
            <StatusBadge status={host.verificationStatus} />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {host.documentImageUrl && (
              <img
                src={host.documentImageUrl}
                alt="Document front"
                className="h-48 w-full rounded-2xl border border-[#362168] object-cover"
              />
            )}
            {host.documentBackImageUrl && (
              <img
                src={host.documentBackImageUrl}
                alt="Document back"
                className="h-48 w-full rounded-2xl border border-[#362168] object-cover"
              />
            )}
          </div>
          {action === "resubmit" && (
            <div className="mt-6 space-y-3">
              <DocumentUpload
                documentType={documentType}
                onTypeChange={setDocumentType}
                frontImageUrl={front}
                backImageUrl={back}
                onFrontImageChange={setFront}
                onBackImageChange={setBack}
                onFrontRemove={() => setFront("")}
                onBackRemove={() => setBack("")}
              />
              {docError && <p className="text-xs text-rose-300">{docError}</p>}
              <button
                type="button"
                onClick={resubmit}
                className="rounded-full bg-[#6DF8FB] px-4 py-2 text-xs font-bold text-[#130538]"
              >
                Send documents again
              </button>
            </div>
          )}
        </section>
      )}

      {tab === "reports" && <HostReportsTab reports={reports} />}
      {tab === "activity" && <HostActivityTab activities={activity} />}
    </div>
  );
};

const Metric: React.FC<{
  label: string;
  value: React.ReactNode;
  note: string;
  accent?: boolean;
}> = ({ label, value, note, accent }) => (
  <div
    className={`rounded-2xl border bg-[#1F1142] p-5 ${accent ? "border-[#6DF8FB]/40" : "border-[#362168]"}`}
  >
    <p className="text-xs text-slate-400">{label}</p>
    <div className="mt-2 text-xl font-bold text-white">{value}</div>
    <p className="mt-1 text-[11px] text-slate-500">{note}</p>
  </div>
);

const Fact: React.FC<{ label: string; value: string; icon: React.FC<{ className?: string }> }> = ({
  label,
  value,
  icon: Icon,
}) => (
  <div>
    <p className="inline-flex items-center gap-1.5 text-slate-400">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </p>
    <p className="mt-1 text-sm font-semibold text-white">{value}</p>
  </div>
);

export default AgencyHostDetailsPage;
