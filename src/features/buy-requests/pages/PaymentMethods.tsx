import { CreditCard } from "lucide-react";
import { PaymentMethodsPanel } from "../components";

export default function PaymentMethodsPage() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <header>
        <p className="mb-1.5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200/70">
          <CreditCard className="h-3.5 w-3.5" /> Finance operations
        </p>
        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Payment methods</h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
          Manage the receiving numbers used for manual diamond payments.
        </p>
      </header>
      <PaymentMethodsPanel />
    </div>
  );
}
