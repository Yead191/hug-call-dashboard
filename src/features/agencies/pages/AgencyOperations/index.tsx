import { FormEvent, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Building2, ChevronLeft, ChevronRight, LoaderCircle, PackagePlus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import {
  useCreateSellerPackageMutation,
  useDeleteSellerPackageMutation,
  useGetAgencyAdminListQuery,
  useGetAgencyAdminTransfersQuery,
  useGetAgencyCommissionSettingsQuery,
  useGetSellerOrdersAdminQuery,
  useGetSellerPackagesAdminQuery,
  useReviewSellerOrderMutation,
  useSetAgencySellerStatusMutation,
  useSettleAgencyMonthMutation,
  useUpdateAgencyCommissionSettingsMutation,
  useUpdateSellerPackageMutation,
} from "@/api/agencyDashboardApi";
import type { CommissionSlab, SellerOrder, SellerPackage } from "@/api/agencyDashboardApi";
import { useAuth } from "@/hooks/useAuth";
import { getImageUrl } from "@/lib/getImageUrl";
import { ROUTES } from "@/routes/routePaths";

export function AgencyOperationsPage() {
  const { pathname } = useLocation();
  const section = pathname.endsWith("/seller-requests") ? "seller-requests" : pathname.endsWith("/seller-packages") ? "seller-packages" : pathname.endsWith("/seller-orders") ? "seller-orders" : pathname.endsWith("/seller-transfers") ? "seller-transfers" : pathname.endsWith("/commission-settings") ? "commission-settings" : "applications";
  if (section === "seller-requests") return <SellerRequests />;
  if (section === "seller-packages") return <SellerPackages />;
  if (section === "seller-orders") return <SellerOrders />;
  if (section === "seller-transfers") return <SellerTransfers />;
  if (section === "commission-settings") return <CommissionSettings />;
  return <PageFrame title="Agency operations" description="Review partner applications and manage coin seller operations.">
    <div className="grid gap-3 sm:grid-cols-2">
      <Link to={ROUTES.AGENCY_APPLICATIONS} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 hover:border-cyan-300/30"><h2 className="text-sm font-bold text-white">Agency applications</h2><p className="mt-1 text-xs text-slate-400">Review new agency applications and manage approved partners.</p></Link>
      <Link to={ROUTES.AGENCY_SELLER_REQUESTS} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 hover:border-cyan-300/30"><h2 className="text-sm font-bold text-white">Coin seller requests</h2><p className="mt-1 text-xs text-slate-400">Manage seller eligibility, stock packages, orders, transfers and commission.</p></Link>
    </div>
  </PageFrame>;
}

function PageFrame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <div className="mx-auto max-w-[1500px] space-y-5"><header><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency operations</p><h1 className="mt-1 text-2xl font-bold text-white">{title}</h1><p className="mt-1 text-sm text-slate-400">{description}</p></header>{children}</div>;
}

function SellerRequests() {
  const [sellerStatus, setSellerStatus] = useState<"PENDING" | "APPROVED" | "SUSPENDED">("PENDING");
  const [page, setPage] = useState(1);
  const query = useGetAgencyAdminListQuery({ sellerStatus, page, limit: 20 });
  const [changeStatus, state] = useSetAgencySellerStatusMutation();
  const data = query.currentData?.data ?? [];
  const decide = async (id: string, status: "APPROVED" | "REJECTED" | "SUSPENDED") => {
    try { await changeStatus({ id, status }).unwrap(); toast.success(`Seller access ${status.toLowerCase()}.`); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <PageFrame title="Coin seller requests" description="Review partner requests for coin-selling access and manage seller eligibility.">
    <StatusTabs value={sellerStatus} onChange={(value) => { setSellerStatus(value as typeof sellerStatus); setPage(1); }} options={["PENDING", "APPROVED", "SUSPENDED"]} />
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      {query.isError ? <QueryError message="Could not load seller requests." retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : data.length ? <div className="divide-y divide-[#362168]">{data.map((agency) => <article key={agency._id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div className="flex items-center gap-3"><Avatar name={agency.name} src={agency.owner.profile} /><div><p className="font-semibold text-white">{agency.name}</p><p className="mt-1 text-xs text-slate-400">{agency.owner.name} · {agency.owner.email}</p><p className="mt-1 text-[10px] text-slate-500">Requested {formatDate(agency.appliedAt)}</p></div></div><div className="flex gap-2">{agency.sellerStatus === "PENDING" && <><ActionButton disabled={state.isLoading} onClick={() => void decide(agency._id, "APPROVED")} positive>Approve</ActionButton><ActionButton disabled={state.isLoading} onClick={() => void decide(agency._id, "REJECTED")} danger>Reject</ActionButton></>}{agency.sellerStatus === "APPROVED" && <ActionButton disabled={state.isLoading} onClick={() => void decide(agency._id, "SUSPENDED")} danger>Suspend seller</ActionButton>}{agency.sellerStatus === "SUSPENDED" && <ActionButton disabled={state.isLoading} onClick={() => void decide(agency._id, "APPROVED")} positive>Reactivate</ActionButton>}</div></article>)}</div> : <EmptyState title={sellerStatus === "PENDING" ? "No seller requests" : `No ${sellerStatus.toLowerCase()} sellers`} detail={sellerStatus === "PENDING" ? "New coin seller applications will appear here." : "Agencies in this state will appear here."} />}
      {query.currentData?.pagination && query.currentData.pagination.totalPage > 1 && <Pager page={page} pages={query.currentData.pagination.totalPage} loading={query.isFetching} setPage={setPage} />}
    </div>
  </PageFrame>;
}

function SellerPackages() {
  const query = useGetSellerPackagesAdminQuery();
  const [create, createState] = useCreateSellerPackageMutation();
  const [update, updateState] = useUpdateSellerPackageMutation();
  const [remove, removeState] = useDeleteSellerPackageMutation();
  const [editing, setEditing] = useState<SellerPackage | null>(null);
  const [deleting, setDeleting] = useState<SellerPackage | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const saving = createState.isLoading || updateState.isLoading;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { title: String(form.get("title")).trim(), price: Number(form.get("price")), diamonds: Number(form.get("diamonds")), isActive: form.get("isActive") === "on" };
    if (body.title.length < 2 || body.price <= 0 || !Number.isInteger(body.diamonds) || body.diamonds < 1) { toast.error("Enter a title, positive price, and whole-number diamond quantity."); return; }
    try {
      if (editing) await update({ id: editing._id, body }).unwrap();
      else await create(body).unwrap();
      toast.success(editing ? "Seller package updated." : "Seller package created.");
      setEditing(null); setFormOpen(false);
    } catch (error) { toast.error(normalizeApiError(error).message); }
  };
  const deletePackage = async (item: SellerPackage) => {
    try { await remove(item._id).unwrap(); toast.success("Package removed or deactivated."); setDeleting(null); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <PageFrame title="Seller packages" description="Manage wholesale inventory offers available to approved coin sellers.">
    <div className="flex justify-end"><button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538]"><PackagePlus className="h-4 w-4" /> Add package</button></div>
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">
      {query.isError ? <QueryError message="Could not load packages." retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : (query.currentData?.data ?? []).length ? <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Package", "Price", "Diamonds", "Status", "Actions"].map((item) => <th key={item} className="px-4 py-3.5">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{query.currentData?.data.map((item) => <tr key={item._id}><td className="px-4 py-4 font-semibold text-white">{item.title}</td><td className="px-4 py-4 text-slate-200">৳{item.price.toLocaleString()}</td><td className="px-4 py-4 text-slate-200">{item.diamonds.toLocaleString()}</td><td className="px-4 py-4"><StatusPill value={item.isActive ? "ACTIVE" : "INACTIVE"} /></td><td className="px-4 py-4"><div className="flex gap-2"><ActionButton onClick={() => { setEditing(item); setFormOpen(true); }}>Edit</ActionButton><ActionButton danger disabled={removeState.isLoading} onClick={() => setDeleting(item)}><Trash2 className="h-3.5 w-3.5" /> Delete</ActionButton></div></td></tr>)}</tbody></table></div> : <EmptyState title="No seller packages" detail="Create a package to make it available to approved coin sellers." />}
    </div>
    {formOpen && <Modal title={editing ? "Edit seller package" : "Create seller package"} onClose={() => setFormOpen(false)}><form onSubmit={(event) => void submit(event)} className="space-y-4"><Field label="Package title" name="title" defaultValue={editing?.title ?? ""} required minLength={2} /><div className="grid gap-3 sm:grid-cols-2"><Field label="Price (BDT)" name="price" type="number" defaultValue={editing?.price ?? ""} required min={1} /><Field label="Diamonds" name="diamonds" type="number" defaultValue={editing?.diamonds ?? ""} required min={1} step={1} /></div><label className="flex items-center gap-2 text-xs text-slate-300"><input name="isActive" type="checkbox" defaultChecked={editing?.isActive ?? true} /> Available for purchase</label><ModalActions onCancel={() => setFormOpen(false)} saving={saving} label={editing ? "Save changes" : "Create package"} /></form></Modal>}
    {deleting && <Modal title="Delete seller package?" onClose={() => setDeleting(null)}><p className="text-sm leading-relaxed text-slate-300"><strong className="text-white">{deleting.title}</strong> will be deleted, or deactivated if it already has orders.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDeleting(null)} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="button" disabled={removeState.isLoading} onClick={() => void deletePackage(deleting)} className="rounded-xl bg-rose-400 px-4 py-2.5 text-xs font-bold text-[#200414] disabled:opacity-50">{removeState.isLoading ? "Deleting…" : "Delete package"}</button></div></Modal>}
  </PageFrame>;
}

function SellerOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const notificationOrderId = searchParams.get("order");
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const query = useGetSellerOrdersAdminQuery(
    notificationOrderId
      ? { page: 1, limit: 100 }
      : { status, page, limit: 20 }
  );
  const orders = useMemo(() => query.currentData?.data ?? [], [query.currentData]);
  const [review, reviewState] = useReviewSellerOrderMutation();
  const [selected, setSelected] = useState<SellerOrder | null>(null);
  const [note, setNote] = useState("");
  const notificationOrder =
    notificationOrderId
      ? orders.find((order) => order._id === notificationOrderId) ?? null
      : null;
  const selectedOrder = selected ?? notificationOrder;

  const closeOrderReview = () => {
    setSelected(null);
    if (notificationOrderId) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("order");
      setSearchParams(nextParams, { replace: true });
    }
  };

  const submitReview = async (order: SellerOrder, outcome: "success" | "failed") => {
    try { await review({ id: order._id, status: outcome, ...(note.trim() ? { note: note.trim() } : {}) }).unwrap(); toast.success(outcome === "success" ? "Stock order approved and diamonds credited." : "Stock order marked failed."); closeOrderReview(); setNote(""); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <PageFrame title="Seller stock orders" description="Verify payment details and approve stock purchases exactly once.">
    {notificationOrderId ? (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] px-4 py-3 text-xs text-cyan-50">
        <span>
          Showing recent orders to locate <code className="font-mono">{notificationOrderId}</code>
          {query.currentData && !notificationOrder && " — this order isn't in the latest 100 results."}
        </span>
        <button type="button" onClick={closeOrderReview} className="font-semibold text-cyan-200 hover:text-white">
          Back to orders
        </button>
      </div>
    ) : (
      <StatusTabs value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={["pending", "success", "failed"]} />
    )}
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">{query.isError ? <QueryError message="Could not load seller orders." retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : orders.length ? <><div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Agency / Seller", "Package", "Amount", "Payment details", "Status", "Submitted", "Review"].map((item) => <th key={item} className="px-4 py-3.5">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{orders.map((order) => <tr key={order._id}><td className="px-4 py-3.5"><b className="text-white">{order.agency?.name ?? "Agency"}</b><span className="mt-1 block text-slate-400">{order.seller?.name} · {order.seller?.email}</span></td><td className="px-4 py-3.5 text-slate-200">{order.package?.title}</td><td className="px-4 py-3.5 font-semibold text-white">৳{order.price.toLocaleString()}<span className="mt-1 block text-slate-400">{order.diamonds.toLocaleString()} diamonds</span></td><td className="px-4 py-3.5 text-slate-300">{order.paymentMethod?.label} · {order.paymentReceivedPhoneNumber}<span className="mt-1 block font-mono text-slate-400">{order.transactionId}</span></td><td className="px-4 py-3.5"><StatusPill value={order.status.toUpperCase()} /></td><td className="px-4 py-3.5 text-slate-400">{formatDate(order.createdAt)}</td><td className="px-4 py-3.5">{order.status === "pending" ? <button type="button" onClick={() => setSelected(order)} className="rounded-lg bg-cyan-300 px-3 py-2 text-[10px] font-bold text-[#130538]">Review</button> : <span className="text-slate-500">{order.reviewNote || "Reviewed"}</span>}</td></tr>)}</tbody></table></div>{!notificationOrderId && query.currentData?.pagination && <Pager page={page} pages={query.currentData.pagination.totalPage} loading={query.isFetching} setPage={setPage} />}</> : <EmptyState title="No stock orders" detail={notificationOrderId ? "No recent seller orders are available to search." : `No ${status} orders to display.`} />}</div>
    {selectedOrder && <Modal title={selectedOrder.status === "pending" ? "Review stock order" : "Seller stock order"} onClose={closeOrderReview}><div className="space-y-3 text-xs text-slate-300"><p><b className="text-white">{selectedOrder.agency?.name}</b> · {selectedOrder.package?.title}</p><p>৳{selectedOrder.price.toLocaleString()} for {selectedOrder.diamonds.toLocaleString()} diamonds</p><p>Transaction ID: <span className="font-mono">{selectedOrder.transactionId}</span></p>{selectedOrder.status !== "pending" && <p className="rounded-lg border border-white/10 bg-white/[0.03] p-3">This order is already {selectedOrder.status}.{selectedOrder.reviewNote ? ` ${selectedOrder.reviewNote}` : ""}</p>}{selectedOrder.status === "pending" && <label className="block">Review note (optional)<textarea value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-[#362168] bg-[#100526] p-3 text-white outline-none focus:border-cyan-300/50" /></label>}</div>{selectedOrder.status === "pending" && <div className="mt-5 flex flex-wrap justify-end gap-2"><button type="button" disabled={reviewState.isLoading} onClick={() => void submitReview(selectedOrder, "failed")} className="rounded-xl border border-rose-300/20 px-4 py-2.5 text-xs font-bold text-rose-200">Mark failed</button><button type="button" disabled={reviewState.isLoading} onClick={() => void submitReview(selectedOrder, "success")} className="rounded-xl bg-emerald-300 px-4 py-2.5 text-xs font-bold text-[#062016]">Approve & credit</button></div>}</Modal>}
  </PageFrame>;
}

function SellerTransfers() {
  const [page, setPage] = useState(1);
  const query = useGetAgencyAdminTransfersQuery({ page, limit: 20 });
  const data = query.currentData?.data ?? [];
  return <PageFrame title="Seller transfers" description="Audit coin deliveries from sellers to eligible platform users.">
    <div className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">{query.isError ? <QueryError message="Could not load transfers." retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : data.length ? <><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Sender", "Recipient", "Amount", "Note", "Date"].map((item) => <th key={item} className="px-4 py-3.5">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{data.map((transfer) => <tr key={transfer._id}><td className="px-4 py-3.5 text-white">{transfer.sender.name}<span className="mt-1 block text-slate-500">{transfer.sender.email}</span></td><td className="px-4 py-3.5 text-white">{transfer.receiver.name}<span className="mt-1 block text-slate-500">{transfer.receiver.role}</span></td><td className="px-4 py-3.5 font-semibold text-cyan-100">{transfer.amount.toLocaleString()} diamonds</td><td className="px-4 py-3.5 text-slate-400">{transfer.note || "—"}</td><td className="px-4 py-3.5 text-slate-400">{formatDate(transfer.createdAt)}</td></tr>)}</tbody></table></div>{query.currentData?.pagination && <Pager page={page} pages={query.currentData.pagination.totalPage} loading={query.isFetching} setPage={setPage} />}</> : <EmptyState title="No transfers yet" detail="Completed seller transfers will be recorded here." />}</div>
  </PageFrame>;
}

function CommissionSettings() {
  const { role } = useAuth();
  const query = useGetAgencyCommissionSettingsQuery();
  const [update, state] = useUpdateAgencyCommissionSettingsMutation();
  const [settle, settleState] = useSettleAgencyMonthMutation();
  const current = query.currentData?.data;
  const slabsKey = current?.slabs.map(({ minHosts, percent }) => `${minHosts}:${percent}`).join("|") ?? "";
  const [settleMonth, setSettleMonth] = useState("");
  const [confirmSettlement, setConfirmSettlement] = useState(false);
  const latestSettleMonth = getPreviousDhakaMonth();
  const saveSlabs = async (slabs: CommissionSlab[]) => {
    const valid = slabs.length > 0 && slabs.length <= 20 && slabs[0].minHosts === 1 && slabs.every((slab, index) => Number.isInteger(slab.minHosts) && slab.minHosts > 0 && (index === 0 || slab.minHosts > slabs[index - 1].minHosts) && Number.isFinite(slab.percent) && slab.percent >= 0 && slab.percent <= 50);
    if (!valid) { toast.error("Slabs must start at 1 host, increase in order, and have a commission between 0–50% (maximum 20 slabs)."); return; }
    try { await update({ slabs }).unwrap(); toast.success("Commission slabs updated."); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  const runSettlement = async () => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(settleMonth) || settleMonth > latestSettleMonth) { toast.error("Choose a completed month."); return; }
    try { const result = await settle({ month: settleMonth }).unwrap(); toast.success(`${result.data.settled} agencies settled · ${result.data.alreadySettled} already settled · ${result.data.creditedCoins.toLocaleString()} coins credited.`); setConfirmSettlement(false); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <PageFrame title="Commission settings" description="Configure host-count commission tiers. Agency earnings are automatically settled on the first of each month.">
    {query.isError ? <QueryError message="Could not load commission settings." retry={() => void query.refetch()} /> : query.isLoading || !current ? <Loading /> : <SlabEditor key={slabsKey} slabs={current.slabs} saving={state.isLoading} onSave={(slabs) => void saveSlabs(slabs)} updatedAt={current.updatedAt} />}
    {role === "SUPER_ADMIN" && <section className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-5"><h2 className="text-sm font-bold text-white">Manual monthly settlement</h2><p className="mt-1 text-xs text-slate-400">Backup control only. Re-running a settled month does not double-credit agencies.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><input type="month" value={settleMonth} onChange={(event) => setSettleMonth(event.target.value)} max={latestSettleMonth} className="h-10 rounded-xl border border-[#362168] bg-[#100526] px-3 text-xs text-white" /><button type="button" disabled={settleState.isLoading || !settleMonth || settleMonth > latestSettleMonth} onClick={() => setConfirmSettlement(true)} className="rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-bold text-[#241600] disabled:opacity-50">{settleState.isLoading ? "Settling…" : "Settle month"}</button></div></section>}
    {confirmSettlement && <Modal title="Confirm monthly settlement" onClose={() => setConfirmSettlement(false)}><p className="text-sm leading-relaxed text-slate-300">Run agency commission settlement for <strong className="text-white">{settleMonth}</strong>? This credits eligible agency balances. The backend prevents duplicate payouts if this month has already been settled.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirmSettlement(false)} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="button" disabled={settleState.isLoading} onClick={() => void runSettlement()} className="rounded-xl bg-amber-300 px-4 py-2.5 text-xs font-bold text-[#241600] disabled:opacity-50">{settleState.isLoading ? "Settling…" : "Confirm settlement"}</button></div></Modal>}
  </PageFrame>;
}

function SlabEditor({ slabs: initial, saving, updatedAt, onSave }: { slabs: CommissionSlab[]; saving: boolean; updatedAt: string | null; onSave: (slabs: CommissionSlab[]) => void }) {
  const [slabs, setSlabs] = useState(initial);
  const patchSlab = (index: number, patch: Partial<CommissionSlab>) => setSlabs((current) => current.map((slab, i) => i === index ? { ...slab, ...patch } : slab));
  const addSlab = () => { if (slabs.length >= 20) return; setSlabs((current) => [...current, { minHosts: (current.at(-1)?.minHosts ?? 0) + 10, percent: current.at(-1)?.percent ?? 0 }]); };
  const rangeLabel = (index: number) => index === slabs.length - 1 ? `${slabs[index].minHosts}+` : `${slabs[index].minHosts}–${slabs[index + 1].minHosts - 1}`;
  return <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]"><div className="flex flex-col gap-3 border-b border-[#362168] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-sm font-bold text-white">Commission tiers</h2><p className="mt-1 text-xs text-slate-400">Each rate applies to the host count range shown.</p></div><button type="button" disabled={slabs.length >= 20} onClick={addSlab} className="rounded-lg border border-[#493274] px-3 py-2 text-xs font-semibold text-cyan-100 disabled:opacity-40">Add tier</button></div><div className="divide-y divide-[#362168]">{slabs.map((slab, index) => <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 px-5 py-3"><span className="text-xs text-slate-300">{rangeLabel(index)} hosts</span><label className="flex items-center gap-2"><input type="number" min={0} max={50} step={0.1} value={slab.percent} onChange={(event) => patchSlab(index, { percent: Number(event.target.value) })} className="h-9 w-24 rounded-lg border border-[#362168] bg-[#100526] px-2 text-xs text-white" /><span className="text-xs text-slate-400">%</span></label>{index > 0 ? <button type="button" onClick={() => setSlabs((current) => current.filter((_, i) => i !== index))} aria-label={`Remove tier ${index + 1}`} className="text-xs text-rose-200">Remove</button> : <span />}</div>)}</div><div className="flex flex-col gap-3 border-t border-[#362168] p-5 sm:flex-row sm:items-center sm:justify-between"><span className="text-[10px] text-slate-500">{updatedAt ? `Last updated ${formatDate(updatedAt)}` : "Not updated yet"}</span><button type="button" disabled={saving} onClick={() => onSave(slabs)} className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">{saving ? "Saving…" : "Save commission tiers"}</button></div></section>;
}

function QueryError({ message, retry }: { message: string; retry: () => void }) { return <div className="p-8 text-center"><p className="text-sm text-rose-200">{message}</p><button type="button" onClick={retry} className="mt-3 inline-flex items-center gap-2 text-xs text-cyan-100"><RefreshCw className="h-3.5 w-3.5" /> Retry</button></div>; }
function Loading() { return <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading…</div>; }
function EmptyState({ title, detail }: { title: string; detail: string }) { return <div className="p-12 text-center"><Building2 className="mx-auto h-8 w-8 text-slate-500" /><p className="mt-3 text-sm font-semibold text-white">{title}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>; }
function Avatar({ name, src }: { name: string; src?: string | null }) { const image = getImageUrl(src); return image ? <img src={image} alt="" className="h-10 w-10 rounded-xl border border-[#493274] object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#302052] text-xs font-bold text-cyan-100">{name.slice(0, 1).toUpperCase()}</span>; }
function StatusPill({ value }: { value: string }) { const tone = ["ACTIVE", "APPROVED", "SUCCESS"].includes(value) ? "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200" : value === "PENDING" ? "border-amber-300/20 bg-amber-300/[0.07] text-amber-200" : ["REJECTED", "FAILED", "SUSPENDED"].includes(value) ? "border-rose-300/20 bg-rose-300/[0.07] text-rose-200" : "border-[#493274] text-slate-300"; return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${tone}`}>{value}</span>; }
function ActionButton({ children, onClick, disabled, positive, danger }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; positive?: boolean; danger?: boolean }) { return <button type="button" disabled={disabled} onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[10px] font-bold disabled:opacity-50 ${positive ? "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-100" : danger ? "border-rose-300/20 bg-rose-300/[0.06] text-rose-100" : "border-[#493274] text-slate-200 hover:text-cyan-100"}`}>{children}</button>; }
function StatusTabs({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: string[] }) { return <div className="flex gap-2">{options.map((item) => <button key={item} type="button" onClick={() => onChange(item)} className={`rounded-full px-3.5 py-2 text-xs font-semibold capitalize ${value === item ? "bg-cyan-300 text-[#130538]" : "border border-[#493274] text-slate-300"}`}>{item}</button>)}</div>; }
function Pager({ page, pages, loading, setPage }: { page: number; pages: number; loading: boolean; setPage: (page: number) => void }) { return <div className="flex items-center justify-between border-t border-[#362168] px-4 py-3 text-xs text-slate-400"><span>Page {page} of {pages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#493274] p-2 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button><button type="button" disabled={page >= pages || loading} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#493274] p-2 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button></div></div>; }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"><section className="w-full max-w-lg rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold text-white">{title}</h2><button type="button" onClick={onClose} className="text-xs text-slate-400">Close</button></div>{children}</section></div>; }
function Field({ label, name, type = "text", defaultValue, required, min, max, minLength, step }: { label: string; name: string; type?: string; defaultValue: string | number; required?: boolean; min?: number; max?: number; minLength?: number; step?: number }) { return <label className="block text-xs font-semibold text-slate-300">{label}<input name={name} type={type} defaultValue={defaultValue} required={required} min={min} max={max} minLength={minLength} step={step} className="mt-1.5 h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 text-sm text-white outline-none focus:border-cyan-300/50" /></label>; }
function ModalActions({ onCancel, saving, label }: { onCancel: () => void; saving: boolean; label: string }) { return <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onCancel} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">{saving && <LoaderCircle className="h-4 w-4 animate-spin" />}{label}</button></div>; }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date); }
function getPreviousDhakaMonth() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const previous = new Date(Date.UTC(year, month - 2, 1));
  return `${previous.getUTCFullYear()}-${String(previous.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default AgencyOperationsPage;
