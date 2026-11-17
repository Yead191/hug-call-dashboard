import React, { useState } from "react";
import { X, ArrowDownToLine } from "lucide-react";
import { WithdrawalSettings, formatBdt } from "../types/withdrawal.types";

interface WithdrawalDetailsModalProps {
  settings: WithdrawalSettings;
  onClose: () => void;
  onSave: (settings: WithdrawalSettings) => void;
}

const inputClass =
  "w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-full text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]";

export const WithdrawalDetailsModal: React.FC<WithdrawalDetailsModalProps> = ({
  settings,
  onClose,
  onSave,
}) => {
  const [exchangeNote, setExchangeNote] = useState(settings.exchangeNote);
  const [diamonds, setDiamonds] = useState(String(settings.diamondsAmount));
  const [taka, setTaka] = useState(String(settings.takaAmount));
  const [statusNote, setStatusNote] = useState(settings.statusNote);
  const [error, setError] = useState("");

  const handleSave = () => {
    const diamondsAmount = Number(diamonds.replace(/,/g, ""));
    const takaAmount = Number(taka.replace(/,/g, ""));
    if (!exchangeNote.trim()) {
      setError("Exchange note is required.");
      return;
    }
    if (!Number.isInteger(diamondsAmount) || diamondsAmount <= 0) {
      setError("Diamonds amount must be a whole number above 0.");
      return;
    }
    if (!Number.isInteger(takaAmount) || takaAmount <= 0) {
      setError("Taka amount must be a whole number above 0.");
      return;
    }
    if (!statusNote.trim()) {
      setError("Status note is required.");
      return;
    }
    onSave({
      exchangeNote: exchangeNote.trim(),
      diamondsAmount,
      takaAmount,
      statusNote: statusNote.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-8 z-10">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
            <ArrowDownToLine className="w-5 h-5" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-white">Withdrawal payout details</h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            What hosts and agencies see before they ask to cash out.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-white">Exchange note</span>
            <input
              value={exchangeNote}
              onChange={(event) => {
                setExchangeNote(event.target.value);
                setError("");
              }}
              className={inputClass}
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-sm font-semibold text-white">Exchange rate</span>
            <div className="flex items-center gap-2">
              <input
                inputMode="numeric"
                value={diamonds}
                onChange={(event) => {
                  setDiamonds(event.target.value);
                  setError("");
                }}
                placeholder="Diamonds amount"
                aria-label="Diamonds amount"
                className={inputClass}
              />
              <span className="text-slate-400 font-semibold shrink-0">=</span>
              <input
                inputMode="numeric"
                value={taka}
                onChange={(event) => {
                  setTaka(event.target.value);
                  setError("");
                }}
                placeholder="Taka amount"
                aria-label="Taka amount"
                className={inputClass}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {Number(diamonds.replace(/,/g, "")) > 0 && Number(taka.replace(/,/g, "")) > 0
                ? `${Number(diamonds.replace(/,/g, "")).toLocaleString("en-US")} diamonds convert to ${formatBdt(Number(taka.replace(/,/g, "")))}.`
                : "Diamonds on the left, taka on the right."}
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-white">Status note</span>
            <input
              value={statusNote}
              onChange={(event) => {
                setStatusNote(event.target.value);
                setError("");
              }}
              className={inputClass}
            />
          </label>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-sm font-bold text-slate-200 bg-[#2A1A50] border border-[#362168] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-8 py-2.5 rounded-full text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 cursor-pointer"
            >
              Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
