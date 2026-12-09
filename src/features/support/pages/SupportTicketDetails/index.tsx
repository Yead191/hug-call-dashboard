import { FormEvent, useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MessageSquareText,
  Paperclip,
  Play,
  Send,
  UserRound,
  UserRoundCheck,
  X,
} from "lucide-react";
import { SupportAssigneePicker } from "../../components/SupportAssigneePicker";
import {
  SupportNote,
  SupportTicket,
  useAddSupportTicketNoteMutation,
  useAssignSupportTicketMutation,
  useGetSupportTicketQuery,
  useLazyGetSupportTicketNotesQuery,
  useUpdateSupportTicketStatusMutation,
} from "@/api/supportApi";
import { useAuth } from "@/hooks/useAuth";
import { APP_CONFIG } from "@/config/app.config";
import { ROUTES } from "@/routes/routePaths";
import { getUserProfileImageUrl } from "@/features/users/utils";
import { normalizeApiError } from "@/api/apiError";
import {
  formatSupportDate,
  formatSupportFileSize,
  formatSupportStatus,
  getSupportAttachmentUrl,
  getSupportErrorMessage,
  getSupportTicketActions,
} from "../../utils";

const RESOLUTION_MAX_LENGTH = 2000;
const NOTE_MAX_LENGTH = 2000;
const NOTES_PAGE_SIZE = 50;
const EMPTY_NOTES: SupportNote[] = [];

function StatusBadge({ status }: { status: SupportTicket["status"] }) {
  const classes = {
    PENDING: "border-amber-400/20 bg-amber-500/10 text-amber-200",
    IN_PROGRESS: "border-sky-400/20 bg-sky-500/10 text-sky-200",
    RESOLVED: "border-emerald-400/20 bg-emerald-500/10 text-emerald-200",
  }[status];
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${classes}`}>{formatSupportStatus(status)}</span>;
}

function UserIdentity({
  name,
  email,
  profile,
  compact = false,
}: {
  name?: string;
  email?: string;
  profile?: string | null;
  compact?: boolean;
}) {
  const avatar = getUserProfileImageUrl(profile);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {avatar ? (
        <img src={avatar} alt="" className={`${compact ? "h-8 w-8" : "h-11 w-11"} shrink-0 rounded-full border border-[#493274] object-cover`} />
      ) : (
        <span className={`${compact ? "h-8 w-8" : "h-11 w-11"} flex shrink-0 items-center justify-center rounded-full border border-[#493274] bg-[#362168] text-sm font-semibold text-slate-200`}>
          {(name || "?").slice(0, 1).toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-semibold text-slate-100">{name || "Unknown"}</span>
        {email && <span className="block truncate text-[11px] text-slate-500">{email}</span>}
      </span>
    </span>
  );
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-1.5 text-xs text-slate-200">{children}</div>
    </div>
  );
}

function AttachmentGallery({
  ticket,
  onPreview,
}: {
  ticket: SupportTicket;
  onPreview: (url: string, name: string) => void;
}) {
  if (!ticket.attachments?.length) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed border-[#493274] bg-[#130538]/35 px-4 py-5 text-xs text-slate-500">
        <Paperclip className="h-4 w-4" />
        No attachments provided.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {ticket.attachments.map((attachment, index) => {
        const url = getSupportAttachmentUrl(attachment.url, APP_CONFIG.apiUrl);
        const key = `${attachment.url}-${index}`;
        if (attachment.kind === "IMAGE") {
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPreview(url, attachment.originalName)}
              className="group overflow-hidden rounded-xl border border-[#493274] bg-[#130538]/50 text-left"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-[#130538]">
                <img src={url} alt={attachment.originalName} className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
                  <ImageIcon className="h-5 w-5" />
                </span>
              </span>
              <span className="block truncate px-3 py-2 text-[11px] font-medium text-slate-300">{attachment.originalName}</span>
            </button>
          );
        }
        if (attachment.kind === "VIDEO") {
          return (
            <div key={key} className="overflow-hidden rounded-xl border border-[#493274] bg-[#130538]/50">
              <video src={url} controls preload="metadata" className="aspect-video w-full bg-black" aria-label={attachment.originalName}>
                Your browser does not support video playback.
              </video>
              <p className="truncate px-3 py-2 text-[11px] font-medium text-slate-300">{attachment.originalName}</p>
            </div>
          );
        }
        return (
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            download={attachment.originalName}
            className="flex min-w-0 items-center gap-3 rounded-xl border border-[#493274] bg-[#130538]/50 p-3 transition-colors hover:border-cyan-300/30"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300"><FileText className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-slate-200">{attachment.originalName}</span>
              <span className="mt-1 block text-[10px] text-slate-500">{formatSupportFileSize(attachment.size)}</span>
            </span>
            <Download className="h-4 w-4 shrink-0 text-slate-500" />
          </a>
        );
      })}
    </div>
  );
}

function ticketNotesFromPages(
  current: SupportNote[],
  history: SupportNote[]
): SupportNote[] {
  const unique = new Map<string, SupportNote>();
  for (const note of [...history, ...current]) unique.set(note._id, note);
  return Array.from(unique.values()).sort(
    (first, second) =>
      new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime()
  );
}

export default function SupportTicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasAdminPageAccess } = useAuth();
  const ticketQuery = useGetSupportTicketQuery(id ?? "", { skip: !id });
  const [triggerNotes, notesQuery] = useLazyGetSupportTicketNotesQuery();
  const [addNote, addNoteMutation] = useAddSupportTicketNoteMutation();
  const [assignTicket, assignMutation] = useAssignSupportTicketMutation();
  const [updateStatus, statusMutation] = useUpdateSupportTicketStatusMutation();
  const [notesHistoryState, setNotesHistoryState] = useState<{
    ticketId: string;
    notes: SupportNote[];
  }>({ ticketId: "", notes: [] });
  const [notesPageState, setNotesPageState] = useState<{
    ticketId: string;
    page: number;
  }>({ ticketId: "", page: 1 });
  const [noteDraft, setNoteDraft] = useState("");
  const [resolutionMessage, setResolutionMessage] = useState("");
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!id) return;
    void triggerNotes({ id, page: 1, limit: NOTES_PAGE_SIZE });
  }, [id, triggerNotes]);

  const ticket = ticketQuery.data;
  const adminId = user?.id ?? "";
  const role = user?.role ?? "";
  const canManageAllTickets = hasAdminPageAccess(ROUTES.SUPPORT_TICKETS);
  const actions = useMemo(
    () =>
      ticket
        ? getSupportTicketActions(ticket, { id: adminId, role, canManageAllTickets })
        : { canAssign: false, canStart: false, canResolve: false, canNote: false },
    [adminId, canManageAllTickets, role, ticket]
  );
  const currentNotes = notesQuery.currentData?.data ?? EMPTY_NOTES;
  const notesHistory =
    notesHistoryState.ticketId === id ? notesHistoryState.notes : EMPTY_NOTES;
  const notesPage = notesPageState.ticketId === id ? notesPageState.page : 1;
  const displayedNotes = useMemo(
    () => ticketNotesFromPages(currentNotes, notesHistory),
    [currentNotes, notesHistory]
  );
  const notePagination = notesQuery.currentData?.pagination;

  const handleActionError = (error: unknown) => {
    const normalized = normalizeApiError(error);
    const message = getSupportErrorMessage(error);
    if (normalized.status === 403 && normalized.errorType === "NOT_ASSIGNED") {
      setActionError("Assign this ticket to yourself first. Only the assigned admin can work on it.");
      return;
    }
    setActionError(message);
    toast.error(message);
    if (normalized.errorType === "TICKET_RESOLVED" || normalized.errorType === "STATUS_ALREADY_SET") {
      void ticketQuery.refetch();
    }
  };

  const handleAssign = async (targetAdminId: string): Promise<boolean> => {
    if (!ticket || !targetAdminId) {
      toast.error("The administrator account could not be identified. Please refresh your session.");
      return false;
    }
    setActionError("");
    try {
      await assignTicket({ id: ticket._id, adminId: targetAdminId }).unwrap();
      toast.success(targetAdminId === adminId ? "Ticket assigned to you" : "Ticket reassigned");
      return true;
    } catch (error) {
      handleActionError(error);
      return false;
    }
  };

  const handleStartWorking = async () => {
    if (!ticket) return;
    setActionError("");
    try {
      await updateStatus({ id: ticket._id, status: "IN_PROGRESS" }).unwrap();
      toast.success("Ticket moved to In progress");
    } catch (error) {
      handleActionError(error);
    }
  };

  const handleResolve = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ticket) return;
    const message = resolutionMessage.trim();
    if (!message) {
      toast.error("Write a resolution message before resolving this ticket.");
      return;
    }
    if (message.length > RESOLUTION_MAX_LENGTH) {
      toast.error(`Resolution message must be ${RESOLUTION_MAX_LENGTH} characters or fewer.`);
      return;
    }
    setActionError("");
    try {
      await updateStatus({
        id: ticket._id,
        status: "RESOLVED",
        resolutionMessage: message,
      }).unwrap();
      toast.success("Ticket resolved. The user will receive your message by email.");
      setIsResolveOpen(false);
      setResolutionMessage("");
    } catch (error) {
      handleActionError(error);
    }
  };

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ticket) return;
    const text = noteDraft.trim();
    if (!text) {
      toast.error("Internal note cannot be empty.");
      return;
    }
    if (text.length > NOTE_MAX_LENGTH) {
      toast.error(`Note must be ${NOTE_MAX_LENGTH} characters or fewer.`);
      return;
    }
    setActionError("");
    try {
      const newNote = await addNote({ id: ticket._id, text }).unwrap();
      setNotesHistoryState((previous) => ({
        ticketId: ticket._id,
        notes: ticketNotesFromPages(
          previous.ticketId === ticket._id ? previous.notes : [],
          [newNote]
        ),
      }));
      setNoteDraft("");
      toast.success("Internal note added");
    } catch (error) {
      handleActionError(error);
    }
  };

  const handleLoadMoreNotes = async () => {
    if (!id || !notePagination || notesPage >= notePagination.totalPage) return;
    const previousPageNotes = notesQuery.currentData?.data ?? [];
    const nextPage = notesPage + 1;
    try {
      const result = await triggerNotes({
        id,
        page: nextPage,
        limit: NOTES_PAGE_SIZE,
      }).unwrap();
      setNotesHistoryState((previous) => ({
        ticketId: id,
        notes: ticketNotesFromPages(
          [...(previous.ticketId === id ? previous.notes : []), ...previousPageNotes],
          result.data
        ),
      }));
      setNotesPageState({ ticketId: id, page: nextPage });
    } catch (error) {
      toast.error(getSupportErrorMessage(error));
    }
  };

  const refreshNotes = () => {
    if (!id) return;
    setNotesHistoryState({ ticketId: id, notes: [] });
    setNotesPageState({ ticketId: id, page: 1 });
    void triggerNotes({ id, page: 1, limit: NOTES_PAGE_SIZE }, true);
  };

  if (!id || ticketQuery.isError) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-300"><MessageSquareText className="h-6 w-6" /></span>
        <h1 className="text-lg font-bold text-white">{!id ? "Ticket not found" : "Unable to load ticket"}</h1>
        <p className="text-sm text-slate-400">{!id ? "A ticket ID was not provided." : getSupportErrorMessage(ticketQuery.error)}</p>
        <div className="mt-2 flex gap-2">
          {id && <button type="button" onClick={() => void ticketQuery.refetch()} className="rounded-xl border border-[#493274] bg-[#2A1A50] px-4 py-2 text-sm font-semibold text-white">Retry</button>}
          <button type="button" onClick={() => navigate(ROUTES.SUPPORT_TICKETS)} className="inline-flex items-center gap-2 rounded-xl bg-[#6DF8FB] px-4 py-2 text-sm font-semibold text-[#130538]"><ArrowLeft className="h-4 w-4" />Back to tickets</button>
        </div>
      </div>
    );
  }

  if (ticketQuery.isLoading || !ticket) {
    return <div className="rounded-2xl border border-[#362168] bg-[#1F1142] px-6 py-16 text-center text-sm text-slate-400"><LoaderCircle className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading ticket…</div>;
  }

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => navigate(ROUTES.SUPPORT_TICKETS)} className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white">
        <ArrowLeft className="h-4 w-4" />Support tickets
      </button>

      <header className="rounded-2xl border border-[#362168] bg-gradient-to-br from-[#24134b] to-[#1F1142] p-5 shadow-xl shadow-black/10 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-cyan-200">{ticket.ticketNo}</span>
              <StatusBadge status={ticket.status} />
              {ticket.issueType && <span className="rounded-full border border-[#493274] bg-[#130538]/55 px-2.5 py-1 text-[11px] text-slate-300">{ticket.issueType}</span>}
            </div>
            <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-white">{ticket.subject}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5 text-slate-500" />Created {formatSupportDate(ticket.createdAt)}</span>
              <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5 text-slate-500" />Updated {formatSupportDate(ticket.updatedAt)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.USER_DETAILS(ticket.user._id))}
            className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#493274] bg-[#130538]/55 p-3 text-left transition-colors hover:border-cyan-300/30 lg:max-w-[330px]"
          >
            <UserIdentity name={ticket.user.name} email={ticket.email || ticket.user.email} profile={ticket.user.profile} />
            <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" />
          </button>
        </div>
      </header>

      {actionError && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-100">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError("")} aria-label="Dismiss error" className="shrink-0 text-amber-200/70 hover:text-amber-100"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-lg shadow-black/10">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300"><MessageSquareText className="h-4 w-4" /></span>
              <h2 className="text-sm font-semibold text-white">Customer message</h2>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">{ticket.description || "No description was provided."}</p>
          </section>

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 shadow-lg shadow-black/10">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300"><Paperclip className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-sm font-semibold text-white">Attachments</h2>
                  <p className="mt-0.5 text-[10px] text-slate-500">{ticket.attachments?.length ?? 0} files</p>
                </div>
              </div>
            </div>
            <AttachmentGallery ticket={ticket} onPreview={(url, name) => setPreview({ url, name })} />
          </section>

          {ticket.status === "RESOLVED" && (
            <section className="rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300"><Check className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-sm font-semibold text-emerald-100">Ticket resolved</h2>
                  <p className="mt-0.5 text-[10px] text-emerald-100/55">
                    {ticket.resolvedBy?.name ? `Resolved by ${ticket.resolvedBy.name}` : "Resolution sent"}
                    {ticket.resolvedAt ? ` · ${formatSupportDate(ticket.resolvedAt)}` : ""}
                  </p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-emerald-300/10 bg-[#130538]/35 p-4 text-sm leading-relaxed text-slate-200">{ticket.resolutionMessage || "No resolution message was saved."}</p>
            </section>
          )}

          <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142] shadow-lg shadow-black/10">
            <div className="flex items-center justify-between gap-3 border-b border-[#362168] p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-300"><LockKeyhole className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-sm font-semibold text-white">Internal notes</h2>
                  <p className="mt-0.5 text-[10px] text-slate-500">Private to support admins; not visible to the user.</p>
                </div>
              </div>
              <button type="button" onClick={refreshNotes} disabled={notesQuery.isFetching} aria-label="Refresh internal notes" className="rounded-lg border border-[#493274] bg-[#2A1A50] p-2 text-slate-400 hover:text-white disabled:opacity-50">
                <LoaderCircle className={`h-3.5 w-3.5 ${notesQuery.isFetching ? "animate-spin" : ""}`} />
              </button>
            </div>

            {notesQuery.isError ? (
              <div className="px-5 py-9 text-center text-xs text-rose-200">
                {getSupportErrorMessage(notesQuery.error)}
                <button type="button" onClick={refreshNotes} className="ml-2 underline underline-offset-2">Retry</button>
              </div>
            ) : notesQuery.isLoading && displayedNotes.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-slate-500">Loading internal notes…</div>
            ) : displayedNotes.length === 0 ? (
              <div className="px-5 py-9 text-center">
                <MessageSquareText className="mx-auto mb-2 h-5 w-5 text-slate-600" />
                <p className="text-xs font-medium text-slate-300">No internal notes yet</p>
                <p className="mt-1 text-[10px] text-slate-500">Keep private investigation notes and handoff context here.</p>
              </div>
            ) : (
              <div className="max-h-[440px] space-y-3 overflow-y-auto p-4">
                {displayedNotes.map((note) => (
                  <article key={note._id} className="rounded-xl border border-[#493274]/70 bg-[#130538]/45 p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <UserIdentity name={note.author.name} email={note.author.role.replaceAll("_", " ")} profile={note.author.profile} compact />
                      <time className="shrink-0 text-[10px] text-slate-500" dateTime={note.createdAt}>{formatSupportDate(note.createdAt)}</time>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-300">{note.text}</p>
                  </article>
                ))}
              </div>
            )}

            {notePagination && displayedNotes.length < notePagination.total && (
              <div className="border-t border-[#362168] px-4 py-3 text-center">
                <button type="button" onClick={() => void handleLoadMoreNotes()} disabled={notesQuery.isFetching} className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 hover:text-cyan-100 disabled:opacity-50">
                  {notesQuery.isFetching ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  Load older notes ({displayedNotes.length} of {notePagination.total})
                </button>
              </div>
            )}

            {actions.canNote && (
              <form onSubmit={handleAddNote} className="border-t border-[#362168] p-4">
                <label htmlFor="support-note" className="mb-2 block text-[11px] font-semibold text-slate-300">Add a private note</label>
                <textarea
                  id="support-note"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value.slice(0, NOTE_MAX_LENGTH))}
                  maxLength={NOTE_MAX_LENGTH}
                  rows={3}
                  placeholder="Share investigation details or handoff context…"
                  className="w-full resize-y rounded-xl border border-[#493274] bg-[#130538] px-3 py-2.5 text-xs leading-relaxed text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-[10px] text-slate-500">{noteDraft.length}/{NOTE_MAX_LENGTH}</span>
                  <button type="submit" disabled={!noteDraft.trim() || addNoteMutation.isLoading} className="inline-flex items-center gap-2 rounded-lg bg-[#6DF8FB] px-3 py-2 text-xs font-semibold text-[#130538] transition-colors hover:bg-[#56dbe0] disabled:cursor-not-allowed disabled:opacity-45">
                    {addNoteMutation.isLoading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    Add note
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-5">
          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg shadow-black/10">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300"><UserRoundCheck className="h-4 w-4" /></span>
              <h2 className="text-sm font-semibold text-white">Ownership</h2>
            </div>
            <div className="space-y-4">
              <DetailField label="Assigned to">
                {ticket.assignedTo ? <UserIdentity name={ticket.assignedTo.name} email={ticket.assignedTo.email} profile={ticket.assignedTo.profile} compact /> : <span className="rounded-full border border-amber-400/15 bg-amber-500/5 px-2 py-1 text-[10px] font-semibold text-amber-200">Unassigned</span>}
              </DetailField>
              {ticket.assignedBy && <DetailField label="Assigned by"><UserIdentity name={ticket.assignedBy.name} email={ticket.assignedBy.email} profile={ticket.assignedBy.profile} compact /></DetailField>}
              {ticket.assignedAt && <DetailField label="Assigned at">{formatSupportDate(ticket.assignedAt)}</DetailField>}
            </div>
            {actions.canAssign && ticket.assignedTo?._id !== adminId && (
              <button type="button" onClick={() => void handleAssign(adminId)} disabled={assignMutation.isLoading || !adminId} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-500/10 px-3 py-2.5 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/15 disabled:opacity-50">
                {assignMutation.isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserRound className="h-4 w-4" />}
                Assign to me
              </button>
            )}
            {actions.canAssign && (
              <SupportAssigneePicker
                assignedAdminId={ticket.assignedTo?._id}
                isAssigning={assignMutation.isLoading}
                onAssign={handleAssign}
              />
            )}
          </section>

          {ticket.status !== "RESOLVED" && (
            <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4 shadow-lg shadow-black/10">
              <h2 className="text-sm font-semibold text-white">Next action</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Only the assigned support admin can change status or add notes.</p>
              <div className="mt-4 space-y-2">
                {actions.canStart && (
                  <button type="button" onClick={() => void handleStartWorking()} disabled={statusMutation.isLoading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky-300/20 bg-sky-500/10 px-3 py-2.5 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/15 disabled:opacity-50">
                    {statusMutation.isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Start working
                  </button>
                )}
                {actions.canResolve && (
                  <button type="button" onClick={() => setIsResolveOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-3 py-2.5 text-xs font-bold text-[#09241a] transition-colors hover:bg-emerald-300">
                    <Check className="h-4 w-4" />Resolve ticket
                  </button>
                )}
                {!actions.canStart && !actions.canResolve && (
                  <div className="rounded-xl border border-amber-400/15 bg-amber-500/5 p-3 text-[11px] leading-relaxed text-amber-100/80">
                    {role === "SUB_ADMIN" ? "This ticket is assigned to another admin. Ask a Super Admin to assign it to you." : "This ticket is not assigned to you."}
                  </div>
                )}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-4">
            <h2 className="text-sm font-semibold text-white">Customer contact</h2>
            <a href={`mailto:${ticket.email || ticket.user.email}`} className="mt-3 flex min-w-0 items-center gap-2 text-xs text-cyan-200 hover:text-cyan-100">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{ticket.email || ticket.user.email}</span>
            </a>
            <button type="button" onClick={() => navigate(ROUTES.USER_DETAILS(ticket.user._id))} className="mt-3 text-[11px] font-semibold text-slate-400 hover:text-white">View user profile →</button>
          </section>
        </aside>
      </div>

      <Dialog.Root open={isResolveOpen} onOpenChange={(open) => !statusMutation.isLoading && setIsResolveOpen(open)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#493274] bg-[#1F1142] p-5 shadow-2xl sm:p-6">
            <Dialog.Title className="text-lg font-bold text-white">Resolve ticket</Dialog.Title>
            <Dialog.Description className="mt-1 text-xs leading-relaxed text-slate-400">
              Write a clear response for the customer. This message is emailed to the user.
            </Dialog.Description>
            <form onSubmit={handleResolve} className="mt-5">
              <label htmlFor="resolution-message" className="mb-2 block text-xs font-semibold text-slate-200">Resolution message <span className="text-rose-300">*</span></label>
              <textarea
                id="resolution-message"
                value={resolutionMessage}
                onChange={(event) => setResolutionMessage(event.target.value.slice(0, RESOLUTION_MAX_LENGTH))}
                maxLength={RESOLUTION_MAX_LENGTH}
                required
                rows={6}
                autoFocus
                placeholder="Explain what was done to resolve the issue…"
                className="w-full resize-y rounded-xl border border-[#493274] bg-[#130538] px-3 py-2.5 text-sm leading-relaxed text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
              />
              <div className="mt-1 flex justify-end text-[10px] text-slate-500">{resolutionMessage.length}/{RESOLUTION_MAX_LENGTH}</div>
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Dialog.Close asChild>
                  <button type="button" disabled={statusMutation.isLoading} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-[#2A1A50] disabled:opacity-50">Cancel</button>
                </Dialog.Close>
                <button type="submit" disabled={!resolutionMessage.trim() || statusMutation.isLoading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-[#09241a] hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50">
                  {statusMutation.isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  Resolve and email user
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] flex max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-[#493274] bg-[#130538] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[#362168] px-4 py-3">
              <Dialog.Title className="truncate text-xs font-semibold text-slate-200">{preview?.name}</Dialog.Title>
              <Dialog.Close aria-label="Close image preview" className="rounded-lg p-1.5 text-slate-400 hover:bg-[#2A1A50] hover:text-white"><X className="h-4 w-4" /></Dialog.Close>
            </div>
            {preview && <img src={preview.url} alt={preview.name} className="max-h-[calc(92vh-3.5rem)] w-full object-contain" />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
