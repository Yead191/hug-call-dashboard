import { FormEvent, useState } from "react";
import { Eye, EyeOff, KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { normalizeApiError } from "@/api/apiError";
import { useChangeAgencyPasswordMutation } from "@/api/agencyDashboardApi";

export default function AgencySettingsPage() {
  const [changePassword, state] = useChangeAgencyPasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword.length < 6 || newPassword.length > 72) { toast.error("New password must be between 6 and 72 characters."); return; }
    if (newPassword === currentPassword) { toast.error("Choose a new password different from your current one."); return; }
    if (newPassword !== confirmPassword) { toast.error("The new passwords do not match."); return; }
    try { await changePassword({ currentPassword, newPassword }).unwrap(); toast.success("Password changed successfully."); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }
    catch (error) { toast.error(normalizeApiError(error).message); }
  };
  return <div className="mx-auto max-w-[900px] space-y-5">
    <header><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200/70">Agency workspace</p><h1 className="mt-1 text-2xl font-bold text-white">Security settings</h1><p className="mt-1 text-sm text-slate-400">Manage the password used to access your agency account.</p></header>
    <div className="flex items-start gap-3 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.05] p-4"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-100" /><p className="text-xs leading-relaxed text-slate-300">If this is your first sign-in, change the temporary password sent to your email. Use a unique password that is at least 6 characters long.</p></div>
    <section className="rounded-2xl border border-[#362168] bg-[#1F1142] p-5 sm:p-7">
      <div className="flex items-center gap-3 border-b border-[#362168] pb-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-300/10 text-indigo-100"><KeyRound className="h-5 w-5" /></span><div><h2 className="text-sm font-bold text-white">Change password</h2><p className="mt-1 text-xs text-slate-400">Your password is never shown or stored by the dashboard.</p></div></div>
      <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
        <PasswordField label="Current password" value={currentPassword} onChange={setCurrentPassword} visible={showPasswords} autoComplete="current-password" />
        <div className="grid gap-4 sm:grid-cols-2"><PasswordField label="New password" value={newPassword} onChange={setNewPassword} visible={showPasswords} autoComplete="new-password" hint="6–72 characters" /><PasswordField label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} visible={showPasswords} autoComplete="new-password" /></div>
        <label className="flex items-center gap-2 text-xs text-slate-400"><input type="checkbox" checked={showPasswords} onChange={(event) => setShowPasswords(event.target.checked)} />Show passwords</label>
        <div className="flex justify-end border-t border-[#362168] pt-4"><button type="submit" disabled={state.isLoading || !currentPassword || !newPassword || !confirmPassword} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-2.5 text-xs font-bold text-[#130538] disabled:opacity-50">{state.isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}Update password</button></div>
      </form>
    </section>
  </div>;
}

function PasswordField({ label, value, onChange, visible, autoComplete, hint }: { label: string; value: string; onChange: (value: string) => void; visible: boolean; autoComplete: string; hint?: string }) { return <label className="block text-xs font-semibold text-slate-300">{label}<span className="relative mt-1.5 block"><input required type={visible ? "text" : "password"} autoComplete={autoComplete} value={value} maxLength={72} onChange={(event) => onChange(event.target.value)} className="h-10 w-full rounded-xl border border-[#362168] bg-[#100526] px-3 pr-10 text-sm text-white outline-none focus:border-cyan-300/50" />{visible ? <EyeOff className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" /> : <Eye className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />}</span>{hint && <span className="mt-1 block text-[10px] font-normal text-slate-500">{hint}</span>}</label>; }
