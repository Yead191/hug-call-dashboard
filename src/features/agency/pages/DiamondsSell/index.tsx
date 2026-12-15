import { FormEvent, useState } from "react";
import { CheckCircle2, Coins, History, LoaderCircle, Package, Search, Send, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import { useGetPaymentMethodsQuery } from "@/api/paymentMethodsApi";
import {
  useApplyForSellerMutation,
  useCreateSellerOrderMutation,
  useGetAgencyMeQuery,
  useGetMySellerOrdersQuery,
  useGetMySellerTransfersQuery,
  useGetSellerPackagesQuery,
  useLazyLookupSellerReceiverQuery,
  useTransferSellerDiamondsMutation,
  useUpdateSellerProfileMutation,
} from "@/api/agencyDashboardApi";
import type { AgencyPerson } from "@/api/agencyDashboardApi";
import { getImageUrl } from "@/lib/getImageUrl";

type SellerTab = "packages" | "orders" | "transfer" | "history";

export default function DiamondsSellPage() {
  const meQuery = useGetAgencyMeQuery();
  const agency = meQuery.currentData?.data;
  const [apply, applyState] = useApplyForSellerMutation();
  if (meQuery.isLoading) return <Loading />;
  if (meQuery.isError || !agency) return <ErrorState retry={() => void meQuery.refetch()} />;
  const sellerStatus = agency.sellerStatus;
  if (sellerStatus === "NONE" || sellerStatus === "REJECTED") {
    return <section className="mx-auto max-w-2xl rounded-2xl border border-[#362168] bg-[#1F1142] p-8 text-center sm:p-10"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-100"><Coins className="h-7 w-7" /></span><h1 className="mt-4 text-xl font-bold text-white">Become a coin seller</h1><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">Apply to purchase diamond stock from HugCall and send diamonds to eligible users from your agency dashboard.</p>{sellerStatus === "REJECTED" && <p className="mt-3 text-xs text-rose-200">Your previous seller request was not approved. You may submit a new request.</p>}<button type="button" disabled={applyState.isLoading} onClick={async () => { try { await apply().unwrap(); toast.success("Seller request submitted for review."); } catch (error) { toast.error(normalizeApiError(error).message); } }} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-xs font-bold text-[#130538] disabled:opacity-50">{applyState.isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}Request seller access</button></section>;
  }
  if (sellerStatus === "PENDING" || sellerStatus === "SUSPENDED") return <section className="mx-auto max-w-2xl rounded-2xl border border-[#362168] bg-[#1F1142] p-8 text-center sm:p-10"><span className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${sellerStatus === "PENDING" ? "bg-amber-300/10 text-amber-100" : "bg-rose-300/10 text-rose-100"}`}><CheckCircle2 className="h-7 w-7" /></span><h1 className="mt-4 text-xl font-bold text-white">{sellerStatus === "PENDING" ? "Request under review" : "Coin seller access suspended"}</h1><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">{sellerStatus === "PENDING" ? "Your application is with our operations team. Seller tools will be available once it is approved." : "Seller tools are temporarily unavailable. Contact the administrator if you need more information."}</p></section>;
  return <SellerWorkspace stock={agency.sellerDiamonds} note={agency.sellerNote ?? ""} />;
}

function SellerWorkspace({ stock, note }: { stock: number; note: string }) {
  const [tab, setTab] = useState<SellerTab>("packages");
  const tabs: { id: SellerTab; label: string; icon: typeof Package }[] = [
    { id: "packages", label: "Buy stock", icon: Package },
    { id: "orders", label: "My orders", icon: ShoppingBag },
    { id: "transfer", label: "Send diamonds", icon: Send },
    { id: "history", label: "Transfer history", icon: History },
  ];
  return <div className="mx-auto max-w-[1400px] space-y-5">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency workspace</p><h1 className="mt-1 text-2xl font-bold text-white">Coin seller</h1><p className="mt-1 text-sm text-slate-400">Purchase stock and securely deliver diamonds to eligible platform users.</p></div><div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Available stock</p><p className="mt-1 text-xl font-bold text-cyan-100">{stock.toLocaleString("en-US")} diamonds</p></div></header>
    <SellerNoteEditor initial={note} />
    <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-[#362168] bg-[#1F1142] p-2">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${tab === id ? "bg-cyan-300 text-[#130538]" : "text-slate-300 hover:bg-white/5"}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
    {tab === "packages" && <BuyStock />}
    {tab === "orders" && <MyOrders />}
    {tab === "transfer" && <TransferForm />}
    {tab === "history" && <TransferHistory />}
  </div>;
}

function SellerNoteEditor({ initial }: { initial: string }) {
  const [update, state] = useUpdateSellerProfileMutation();
  const [value, setValue] = useState(initial);
  const save = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); try { await update({ sellerNote: value.trim() }).unwrap(); toast.success("Seller profile note updated."); } catch (error) { toast.error(normalizeApiError(error).message); } };
  return <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3 rounded-2xl border border-[#362168] bg-[#1F1142] p-4 sm:flex-row sm:items-end"><label className="min-w-0 flex-1 text-xs font-semibold text-slate-300">Top-up helper note <span className="font-normal text-slate-500">(visible to app users, max 300 characters)</span><input value={value} maxLength={300} onChange={(event) => setValue(event.target.value)} placeholder="e.g. 100 tk = 9,000 diamonds" className="mt-1.5 h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 text-sm text-white outline-none focus:border-cyan-300/50" /></label><button type="submit" disabled={state.isLoading || value.length > 300} className="h-10 rounded-xl border border-[#493274] px-4 text-xs font-semibold text-cyan-100 disabled:opacity-50">{state.isLoading ? "Saving…" : "Save note"}</button></form>;
}

function BuyStock() {
  const packagesQuery = useGetSellerPackagesQuery();
  const methodsQuery = useGetPaymentMethodsQuery();
  const [createOrder, state] = useCreateSellerOrderMutation();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const packages = packagesQuery.currentData?.data ?? [];
  const selectedPackageDetails = packages.find((item) => item._id === selectedPackage);
  const methods = (methodsQuery.currentData ?? []).filter((method) => method.isActive);
  const openOrder = (packageId: string) => {
    setSelectedPackage(packageId);
    setPaymentMethod(methods[0]?._id ?? "");
    setPhone("");
    setTransactionId("");
  };
  const closeOrder = () => {
    setSelectedPackage(null);
    setPaymentMethod("");
    setPhone("");
    setTransactionId("");
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPackage || !methods.some((method) => method._id === paymentMethod) || !phone.trim() || !transactionId.trim()) { toast.error("Complete the payment details before submitting."); return; }
    try { await createOrder({ package: selectedPackage, paymentMethod, paymentReceivedPhoneNumber: phone.trim(), transactionId: transactionId.trim() }).unwrap(); toast.success("Stock order submitted. Your diamonds will be added after payment review."); closeOrder(); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  if (packagesQuery.isError || methodsQuery.isError) return <ErrorState retry={() => { void packagesQuery.refetch(); void methodsQuery.refetch(); }} />;
  if (packagesQuery.isLoading || methodsQuery.isLoading) return <Loading />;
  return <section className="space-y-4">
    {!methods.length && <p role="alert" className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] px-4 py-3 text-xs text-amber-100">No active payment methods are available right now. Contact the administrator before placing a stock order.</p>}
    {packages.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{packages.map((item) => <article key={item._id} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-300/10 text-indigo-100"><Package className="h-5 w-5" /></span><h2 className="mt-4 text-base font-bold text-white">{item.title}</h2><p className="mt-1 text-sm text-slate-400">{item.diamonds.toLocaleString()} diamonds</p><div className="mt-4 flex items-center justify-between"><span className="text-xl font-bold text-cyan-100">৳{item.price.toLocaleString()}</span><button type="button" disabled={!methods.length} onClick={() => openOrder(item._id)} className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:cursor-not-allowed disabled:opacity-50">Buy stock</button></div></article>)}</div> : <Empty title="No stock packages available" description="The administrator has not published any seller packages yet." />}
    {selectedPackage && <Modal title="Submit stock payment" onClose={closeOrder}><form onSubmit={(event) => void submit(event)} className="space-y-4">{selectedPackageDetails && <p className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.05] p-3 text-xs text-cyan-100">{selectedPackageDetails.title} · ৳{selectedPackageDetails.price.toLocaleString()} · {selectedPackageDetails.diamonds.toLocaleString()} diamonds</p>}<p className="text-xs leading-relaxed text-slate-400">Pay the listed amount to the selected HugCall payment method first. Submit your transaction details for review.</p><label className="block text-xs font-semibold text-slate-300">Payment method<select required value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 text-white"><option value="" disabled>Select a payment method</option>{methods.map((method) => <option key={method._id} value={method._id}>{method.label} · {method.phoneNumber}</option>)}</select></label><TextField label="Your payment phone number" value={phone} onChange={setPhone} required /><TextField label="Transaction ID" value={transactionId} onChange={setTransactionId} required /><ModalActions onCancel={closeOrder} saving={state.isLoading} label="Submit order" /></form></Modal>}
  </section>;
}

function MyOrders() {
  const [status, setStatus] = useState("");
  const query = useGetMySellerOrdersQuery({ ...(status ? { status } : {}), limit: 50 });
  const rows = query.currentData?.data ?? [];
  return <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]"><div className="flex items-center justify-between border-b border-[#362168] p-4"><h2 className="text-sm font-bold text-white">Stock order history</h2><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 rounded-lg border border-[#362168] bg-[#100526] px-2 text-xs text-white"><option value="">All statuses</option><option value="pending">Pending</option><option value="success">Successful</option><option value="failed">Failed</option></select></div>{query.isError ? <ErrorState retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase text-slate-400"><tr>{["Package", "Paid", "Diamonds", "Transaction", "Status", "Date"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{rows.map((row) => <tr key={row._id}><td className="px-4 py-3.5 text-white">{row.package.title}</td><td className="px-4 py-3.5 text-slate-200">৳{row.price.toLocaleString()}</td><td className="px-4 py-3.5 text-slate-200">{row.diamonds.toLocaleString()}</td><td className="px-4 py-3.5 font-mono text-slate-400">{row.transactionId}</td><td className="px-4 py-3.5"><StatusPill value={row.status.toUpperCase()} /></td><td className="px-4 py-3.5 text-slate-400">{formatDate(row.createdAt)}</td></tr>)}</tbody></table></div> : <Empty title="No stock orders" description="Orders you submit will be listed here." />}</section>;
}

function TransferForm() {
  const [lookup, lookupState] = useLazyLookupSellerReceiverQuery();
  const [transfer, transferState] = useTransferSellerDiamondsMutation();
  const [userId, setUserId] = useState("");
  const [recipient, setRecipient] = useState<AgencyPerson | null>(null);
  const [diamonds, setDiamonds] = useState("");
  const [note, setNote] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const lookupUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userId.trim()) return;
    try { const result = await lookup(userId.trim()).unwrap(); setRecipient(result.data); setIdempotencyKey(recipient?._id === result.data._id && idempotencyKey ? idempotencyKey : crypto.randomUUID()); }
    catch (error) { setRecipient(null); toast.error(normalizeApiError(error).message); }
  };
  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(diamonds);
    if (!recipient || !idempotencyKey || !Number.isInteger(amount) || amount < 1) { toast.error("Verify a recipient and enter a whole-number diamond amount."); return; }
    try { const result = await transfer({ userId: recipient._id, diamonds: amount, idempotencyKey, ...(note.trim() ? { note: note.trim() } : {}) }).unwrap(); toast.success(`${amount.toLocaleString()} diamonds sent to ${recipient.name}. Stock: ${result.data.sellerDiamonds.toLocaleString()}.`); setRecipient(null); setUserId(""); setDiamonds(""); setNote(""); setIdempotencyKey(""); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  const image = getImageUrl(recipient?.profile);
  return <section className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
    <form onSubmit={(event) => void lookupUser(event)} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5"><h2 className="text-sm font-bold text-white">1. Verify recipient</h2><p className="mt-1 text-xs text-slate-400">Enter a HugCall user ID. Admin, banned and otherwise ineligible accounts cannot receive seller transfers.</p><div className="mt-4 flex gap-2"><input value={userId} onChange={(event) => { setUserId(event.target.value); setRecipient(null); setIdempotencyKey(""); }} placeholder="Enter user ID" className="h-10 min-w-0 flex-1 rounded-xl border border-[#362168] bg-[#100526] px-3 text-sm text-white outline-none focus:border-cyan-300/50" /><button type="submit" disabled={!userId.trim() || lookupState.isFetching} className="inline-flex items-center gap-2 rounded-xl border border-[#493274] px-3 text-xs font-semibold text-cyan-100 disabled:opacity-50">{lookupState.isFetching ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}Verify</button></div>{recipient && <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.05] p-3">{image ? <img src={image} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-[#302052] text-cyan-100">{recipient.name.slice(0, 1)}</span>}<div><p className="text-sm font-semibold text-white">{recipient.name}</p><p className="mt-0.5 text-xs text-slate-400">{recipient.email}</p></div><CheckCircle2 className="ml-auto h-5 w-5 text-emerald-200" /></div>}</form>
    <form onSubmit={(event) => void send(event)} className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5"><h2 className="text-sm font-bold text-white">2. Confirm transfer</h2><p className="mt-1 text-xs text-slate-400">A secure request key prevents duplicate delivery if the network retries.</p><label className="mt-4 block text-xs font-semibold text-slate-300">Diamonds<input type="number" min={1} step={1} required value={diamonds} onChange={(event) => setDiamonds(event.target.value)} disabled={!recipient} className="mt-1.5 h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 text-sm text-white disabled:opacity-50" /></label><label className="mt-3 block text-xs font-semibold text-slate-300">Note <span className="font-normal text-slate-500">(optional)</span><textarea rows={2} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} disabled={!recipient} className="mt-1.5 w-full rounded-xl border border-[#362168] bg-[#100526] p-3 text-sm text-white disabled:opacity-50" /></label><button type="submit" disabled={!recipient || transferState.isLoading} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-xs font-bold text-[#130538] disabled:opacity-50">{transferState.isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send diamonds</button>{transferState.isError && <p className="mt-3 text-[11px] text-amber-200">The previous transfer could not be confirmed. Retry with this same form to safely reuse its request key.</p>}</form>
  </section>;
}

function TransferHistory() {
  const query = useGetMySellerTransfersQuery({ page: 1, limit: 50 });
  const rows = query.currentData?.data ?? [];
  return <section className="overflow-hidden rounded-2xl border border-[#362168] bg-[#1F1142]">{query.isError ? <ErrorState retry={() => void query.refetch()} /> : query.isLoading ? <Loading /> : rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="bg-[#2A1A50]/60 text-[10px] uppercase text-slate-400"><tr>{["Recipient", "Diamonds", "Note", "Date"].map((item) => <th key={item} className="px-4 py-3">{item}</th>)}</tr></thead><tbody className="divide-y divide-[#362168]">{rows.map((row) => <tr key={row._id}><td className="px-4 py-3.5 font-semibold text-white">{row.receiver.name}<span className="mt-1 block text-slate-500">{row.receiver.email}</span></td><td className="px-4 py-3.5 font-bold text-cyan-100">{row.amount.toLocaleString()}</td><td className="px-4 py-3.5 text-slate-400">{row.note || "—"}</td><td className="px-4 py-3.5 text-slate-400">{formatDate(row.createdAt)}</td></tr>)}</tbody></table></div> : <Empty title="No transfers yet" description="Your completed diamond deliveries will appear here." />}</section>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"><section className="w-full max-w-md rounded-2xl border border-[#493274] bg-[#1b0b3b] p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold text-white">{title}</h2><button type="button" onClick={onClose} className="text-xs text-slate-400">Close</button></div>{children}</section></div>; }
function TextField({ label, value, onChange, required }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <label className="block text-xs font-semibold text-slate-300">{label}<input required={required} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 text-sm text-white outline-none focus:border-cyan-300/50" /></label>; }
function ModalActions({ onCancel, saving, label }: { onCancel: () => void; saving: boolean; label: string }) { return <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={onCancel} className="rounded-xl border border-[#493274] px-4 py-2.5 text-xs font-semibold text-slate-300">Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">{saving && <LoaderCircle className="h-4 w-4 animate-spin" />}{label}</button></div>; }
function Loading() { return <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading seller workspace…</div>; }
function ErrorState({ retry }: { retry: () => void }) { return <div className="rounded-2xl border border-rose-300/20 bg-[#1F1142] p-8 text-center"><p className="text-sm text-rose-200">Seller workspace data could not be loaded.</p><button type="button" onClick={retry} className="mt-3 text-xs font-semibold text-cyan-100">Try again</button></div>; }
function Empty({ title, description }: { title: string; description: string }) { return <div className="rounded-2xl border border-[#362168] bg-[#1F1142] p-10 text-center"><Sparkles className="mx-auto h-7 w-7 text-slate-500" /><p className="mt-3 text-sm font-semibold text-white">{title}</p><p className="mt-1 text-xs text-slate-500">{description}</p></div>; }
function StatusPill({ value }: { value: string }) { const tone = value === "SUCCESS" ? "border-emerald-300/20 text-emerald-200" : value === "PENDING" ? "border-amber-300/20 text-amber-200" : "border-rose-300/20 text-rose-200"; return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${tone}`}>{value}</span>; }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date); }
