import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Search,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import {
  TicketStatus,
  SupportTicket,
  useGetSupportStatsQuery,
  useGetSupportTicketsQuery,
} from "@/api/supportApi";
import { useDebounce } from "@/hooks/useDebounce";
import { getUserProfileImageUrl } from "@/features/users/utils";
import { ROUTES } from "@/routes/routePaths";
import {
  formatSupportRelativeDate,
  formatSupportStatus,
  getSupportErrorMessage,
} from "../../utils";

type StatusTab = "ALL" | TicketStatus;

const TABS: { status: StatusTab; label: string }[] = [
  { status: "ALL", label: "All tickets" },
  { status: "PENDING", label: "Pending" },
  { status: "IN_PROGRESS", label: "In progress" },
  { status: "RESOLVED", label: "Resolved" },
];

const PAGE_LIMITS = [10, 20, 50] as const;
const EMPTY_TICKETS: SupportTicket[] = [];

function StatusBadge({ status }: { status: TicketStatus }) {
  const styles: Record<TicketStatus, string> = {
    PENDING: "border-amber-400/20 bg-amber-500/10 text-amber-200",
    IN_PROGRESS: "border-sky-400/20 bg-sky-500/10 text-sky-200",
    RESOLVED: "border-emerald-400/20 bg-emerald-500/10 text-emerald-200",
  };
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles[status]}`}>
      {formatSupportStatus(status)}
    </span>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  loading,
  onClick,
  active,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Inbox;
  tone: string;
  loading: boolean;
  onClick?: () => void;
  active?: boolean;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">
            {loading ? <span className="text-base text-slate-500">Loading</span> : value}
          </p>
          {hint && <p className="mt-1 text-[10px] text-slate-500">{hint}</p>}
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </>
  );
  const className = `w-full rounded-2xl border bg-[#1F1142] p-4 text-left shadow-lg shadow-black/10 transition-colors ${
    active
      ? "border-cyan-300/50 ring-1 ring-cyan-300/15"
      : "border-[#362168]"
  } ${onClick ? "hover:border-cyan-300/35" : ""}`;
  return onClick ? (
    <button type="button" onClick={onClick} className={className}>{content}</button>
  ) : (
    <div className={className}>{content}</div>
  );
}

export default function SupportTicketListPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<StatusTab>("ALL");
  const [searchDraft, setSearchDraft] = useState("");
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [issueType, setIssueType] = useState("");
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<(typeof PAGE_LIMITS)[number]>(20);
  const search = useDebounce(searchDraft.trim().slice(0, 100), 400);
  const statsQuery = useGetSupportStatsQuery();
  const stats = statsQuery.data;

  const ticketsQuery = useGetSupportTicketsQuery({
    status: status === "ALL" ? undefined : status,
    assignedTo: assignedToMe ? "me" : undefined,
    issueType: issueType || undefined,
    search: search || undefined,
    page,
    limit,
  });
  const receivedTickets = ticketsQuery.data?.data ?? EMPTY_TICKETS;
  const tickets = useMemo(
    () =>
      unassignedOnly && status === "PENDING"
        ? receivedTickets.filter((ticket) => !ticket.assignedTo?._id)
        : receivedTickets,
    [receivedTickets, status, unassignedOnly]
  );
  const pagination = ticketsQuery.data?.pagination;

  const openUnassigned = () => {
    const shouldActivate = !(unassignedOnly && status === "PENDING");
    setStatus(shouldActivate ? "PENDING" : "ALL");
    setUnassignedOnly(shouldActivate);
    setPage(1);
  };

  const selectStatus = (nextStatus: StatusTab) => {
    setStatus(nextStatus);
    setUnassignedOnly(false);
    setPage(1);
  };

  const refresh = () => {
    void statsQuery.refetch();
    void ticketsQuery.refetch();
  };

  const issueTypes = useMemo(() => {
    const known = stats?.openIssueTypes.map(({ issueType: type }) => type) ?? [];
    return Array.from(new Set([...known, "Other"]));
  }, [stats?.openIssueTypes]);

  const statCards = [
    {
      label: "Open tickets",
      value: String(stats?.open ?? 0),
      icon: Inbox,
      tone: "bg-cyan-500/10 text-cyan-300",
    },
    {
      label: "Unassigned",
      value: String(stats?.unassigned ?? 0),
      icon: UsersRound,
      tone: "bg-amber-500/10 text-amber-300",
      onClick: openUnassigned,
      active: unassignedOnly,
      hint: "Click to review pending tickets",
    },
    {
      label: "Assigned to me",
      value: String(stats?.assignedToMe ?? 0),
      icon: UserRoundCheck,
      tone: "bg-violet-500/10 text-violet-300",
    },
    {
      label: "New today",
      value: String(stats?.createdToday ?? 0),
      icon: Clock3,
      tone: "bg-sky-500/10 text-sky-300",
    },
    {
      label: "Resolved today",
      value: String(stats?.resolvedToday ?? 0),
      icon: CheckCircle2,
      tone: "bg-emerald-500/10 text-emerald-300",
    },
    {
      label: "Avg. resolution",
      value:
        stats?.avgResolutionHours == null
          ? "—"
          : `${stats.avgResolutionHours.toLocaleString("en-US", { maximumFractionDigits: 1 })}h`,
      icon: BarChart3,
      tone: "bg-fuchsia-500/10 text-fuchsia-300",
      hint: "Resolved in last 30 days",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Support tickets"
        description="Review customer issues, coordinate ticket ownership and follow each case through resolution."
      />

      <section aria-label="Support overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {statCards.map((card) => (
          <StatCard
            key={card.label}
            {...card}
            loading={statsQuery.isLoading}
            onClick={card.onClick}
          />
        ))}
      </section>

      {statsQuery.isError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-200">
          <span>{getSupportErrorMessage(statsQuery.error)}</span>
          <button type="button" onClick={() => void statsQuery.refetch()} className="font-semibold underline underline-offset-4">
            Retry
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg shadow-black/10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Open by issue type</h2>
            <p className="mt-1 text-[11px] text-slate-500">Most common categories across unresolved tickets.</p>
          </div>
          <BarChart3 className="h-4 w-4 text-slate-500" />
        </div>
        {statsQuery.isLoading ? (
          <div className="py-3 text-xs text-slate-500">Loading issue summary…</div>
        ) : (stats?.openIssueTypes.length ?? 0) === 0 ? (
          <p className="py-3 text-xs text-slate-500">There are no open issues to summarize.</p>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
            {stats?.openIssueTypes.map((item) => {
              const maxCount = Math.max(...stats.openIssueTypes.map((entry) => entry.count), 1);
              const width = Math.max((item.count / maxCount) * 100, 4);
              return (
                <div key={item.issueType} className="grid grid-cols-[minmax(90px,130px)_1fr_32px] items-center gap-3">
                  <span className="truncate text-xs text-slate-300" title={item.issueType}>{item.issueType}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[#130538]">
                    <span className="block h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{ width: `${width}%` }} />
                  </span>
                  <span className="text-right text-xs font-semibold text-white">{item.count}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-xl shadow-black/10">
        <div className="flex flex-col gap-4 border-b border-[#362168] p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-[#362168] bg-[#130538] p-1">
            {TABS.map((tab) => {
              const count =
                tab.status === "ALL"
                  ? stats?.total
                  : stats?.byStatus[tab.status];
              return (
                <button
                  key={tab.status}
                  type="button"
                  onClick={() => selectStatus(tab.status)}
                  aria-pressed={status === tab.status}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    status === tab.status
                      ? "bg-[#6DF8FB] text-[#130538]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    status === tab.status ? "bg-black/10" : "bg-white/5"
                  }`}>
                    {statsQuery.isLoading ? "…" : count ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={searchDraft}
                onChange={(event) => {
                  setSearchDraft(event.target.value);
                  setPage(1);
                }}
                maxLength={100}
                placeholder="Ticket no. or email"
                aria-label="Search ticket number or email"
                className="h-10 w-full rounded-xl border border-[#362168] bg-[#130538] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-[#6DF8FB]/60"
              />
            </label>
            <select
              value={issueType}
              onChange={(event) => {
                setIssueType(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by issue type"
              className="h-10 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs text-slate-200 outline-none focus:border-[#6DF8FB]/60"
            >
              <option value="">All issue types</option>
              {issueTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#362168] bg-[#130538] px-3 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={assignedToMe}
                onChange={(event) => {
                  setAssignedToMe(event.target.checked);
                  setUnassignedOnly(false);
                  setPage(1);
                }}
                className="accent-cyan-300"
              />
              Assigned to me
            </label>
            <button
              type="button"
              onClick={refresh}
              disabled={ticketsQuery.isFetching || statsQuery.isFetching}
              aria-label="Refresh support data"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#362168] bg-[#2A1A50] px-3 text-xs font-semibold text-slate-300 transition-colors hover:bg-[#362168] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${ticketsQuery.isFetching ? "animate-spin" : ""}`} />
              <span className="sm:hidden">Refresh</span>
            </button>
          </div>
        </div>

        {unassignedOnly && (
          <div className="flex items-center justify-between gap-3 border-b border-amber-400/10 bg-amber-500/5 px-4 py-2.5 text-[11px] text-amber-100/80">
            <span>Showing unassigned tickets from the current Pending results page.</span>
            <button type="button" onClick={openUnassigned} className="font-semibold text-amber-200 underline underline-offset-2">Clear</button>
          </div>
        )}

        {ticketsQuery.isError ? (
          <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
            <p className="text-sm text-rose-200">{getSupportErrorMessage(ticketsQuery.error)}</p>
            <button type="button" onClick={() => void ticketsQuery.refetch()} className="rounded-lg border border-rose-400/30 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/10">Retry</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#362168] bg-[#130538]/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Issue type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned to</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#362168]/70">
                {ticketsQuery.isLoading ? (
                  <tr><td colSpan={7} className="px-4 py-14 text-center text-slate-400"><LoaderCircle className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading support tickets…</td></tr>
                ) : tickets.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-14 text-center">
                    <Inbox className="mx-auto mb-2 h-6 w-6 text-slate-500" />
                    <p className="font-semibold text-white">No tickets found</p>
                    <p className="mt-1 text-xs text-slate-500">Adjust your filters or try a different search.</p>
                  </td></tr>
                ) : tickets.map((ticket) => {
                  const avatarUrl = getUserProfileImageUrl(ticket.user.profile);
                  return (
                    <tr
                      key={ticket._id}
                      tabIndex={0}
                      onClick={() => navigate(ROUTES.TICKET_DETAILS(ticket._id))}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          navigate(ROUTES.TICKET_DETAILS(ticket._id));
                        }
                      }}
                      className="cursor-pointer outline-none transition-colors hover:bg-[#2A1A50]/45 focus-visible:bg-[#2A1A50]/60"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-cyan-200">{ticket.ticketNo}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full border border-[#493274] object-cover" />
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#362168] text-xs font-semibold text-slate-200">{(ticket.user.name || "?").slice(0, 1).toUpperCase()}</span>
                          )}
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-white">{ticket.user.name || "Unknown user"}</span>
                            <span className="block max-w-[190px] truncate text-[10px] text-slate-500">{ticket.email || ticket.user.email}</span>
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[240px] px-4 py-3.5">
                        <span className="block truncate font-medium text-slate-200" title={ticket.subject}>{ticket.subject}</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400">{ticket.issueType || "Other"}</td>
                      <td className="px-4 py-3.5"><StatusBadge status={ticket.status} /></td>
                      <td className="px-4 py-3.5">
                        {ticket.assignedTo ? (
                          <span className="text-slate-300">{ticket.assignedTo.name}</span>
                        ) : (
                          <span className="rounded-full border border-amber-400/15 bg-amber-500/5 px-2 py-1 text-[10px] font-medium text-amber-200">Unassigned</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-400" title={new Date(ticket.createdAt).toLocaleString()}>
                        {formatSupportRelativeDate(ticket.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination && !ticketsQuery.isError && (
          <div className="flex flex-col gap-3 border-t border-[#362168] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span>
                Showing {pagination.total === 0 ? 0 : (page - 1) * limit + 1}–{Math.min(page * limit, pagination.total)} of {pagination.total}
                {unassignedOnly ? " loaded-page matches" : " tickets"}
              </span>
              <label className="inline-flex items-center gap-2">
                Per page
                <select
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value) as (typeof PAGE_LIMITS)[number]);
                    setPage(1);
                  }}
                  className="rounded-lg border border-[#362168] bg-[#130538] px-2 py-1 text-slate-200 outline-none"
                >
                  {PAGE_LIMITS.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <span className="mr-1 text-[11px] text-slate-400">Page {pagination.page} of {Math.max(1, pagination.totalPage)}</span>
              <button type="button" disabled={page <= 1 || ticketsQuery.isFetching} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#362168] bg-[#2A1A50] px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40">Previous</button>
              <button type="button" disabled={page >= pagination.totalPage || ticketsQuery.isFetching} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-[#362168] bg-[#2A1A50] px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
