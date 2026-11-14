import React, { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";

export const DiamondsSellPage: React.FC = () => {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !amount) {
      toast.error("Please provide valid recipient and diamond amount.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`Successfully allocated ${Number(amount).toLocaleString()} diamonds to ${recipient}.`);
      setRecipient("");
      setAmount("");
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Distribute Diamonds to Roster"
        description="Allocate wholesale diamonds directly to contracted hosts for stream incentives, competitions, and fan giveaways."
      />

      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between p-4 rounded-xl bg-[#130538] border border-[#362168]">
          <div>
            <span className="text-xs text-slate-400 block">Agency Wholesale Diamond Reserve:</span>
            <div className="text-xl font-extrabold text-[#6DF8FB] mt-0.5">
              1,250,000 💎
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#2A1A50] text-emerald-400 border border-[#362168]">
            Available for Transfer
          </span>
        </div>

        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Host / Creator Username
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. ariathorne"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              Diamond Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 50000"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-[#130538] border border-[#362168] text-white focus:outline-none focus:border-[#6DF8FB]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#6DF8FB] hover:bg-[#56dbe0] text-[#0A0A1E] font-bold text-sm shadow-lg shadow-[#6DF8FB]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? "Transferring..." : "Complete Diamond Transfer"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DiamondsSellPage;
