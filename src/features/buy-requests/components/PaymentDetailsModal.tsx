import React, { useState } from "react";
import { X, Wallet } from "lucide-react";
import {
  CHANNELS,
  CHANNEL_LABEL,
  PaymentChannel,
  PaymentChannelDetails,
} from "../types/buyRequest.types";

interface PaymentDetailsModalProps {
  details: PaymentChannelDetails[];
  onClose: () => void;
  onSave: (channel: PaymentChannel, input: Omit<PaymentChannelDetails, "channel">) => void;
}

const inputClass =
  "w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]";

export const PaymentDetailsModal: React.FC<PaymentDetailsModalProps> = ({
  details,
  onClose,
  onSave,
}) => {
  const [channel, setChannel] = useState<PaymentChannel>("BKASH");
  const [drafts, setDrafts] = useState<PaymentChannelDetails[]>(details);
  const [error, setError] = useState("");

  const current = drafts.find((item) => item.channel === channel) ?? drafts[0];

  const update = (patch: Partial<PaymentChannelDetails>) => {
    setDrafts((items) =>
      items.map((item) => (item.channel === channel ? { ...item, ...patch } : item))
    );
    setError("");
  };

  const handleSave = () => {
    if (!/^01\d{9}$/.test(current.receiveNumber.trim())) {
      setError("Use an 11-digit mobile number, starting with 01.");
      return;
    }
    if (!current.amountSignal.trim() || !current.paymentSignal.trim()) {
      setError("Amount signal and payment signal are required.");
      return;
    }
    onSave(channel, {
      receiveNumber: current.receiveNumber.trim(),
      amountSignal: current.amountSignal.trim(),
      paymentSignal: current.paymentSignal.trim(),
      warningOne: current.warningOne.trim(),
      warningTwo: current.warningTwo.trim(),
      statusNote: current.statusNote.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-[#0c0326]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-[#1F1142] border border-[#362168] shadow-2xl p-6 sm:p-7 z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6DF8FB]/10 border border-[#6DF8FB]/30 flex items-center justify-center text-[#6DF8FB]">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Payment receive details</h3>
              <p className="text-xs text-slate-400">
                What users see before they send money on this channel.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#2A1A50] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {CHANNELS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setChannel(item);
                setError("");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                channel === item
                  ? "bg-[#6DF8FB] text-[#130538]"
                  : "bg-[#130538] text-slate-300 border border-[#362168] hover:text-white"
              }`}
            >
              {CHANNEL_LABEL[item]}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <Field label="Amount signal">
            <textarea
              rows={2}
              value={current.amountSignal}
              onChange={(event) => update({ amountSignal: event.target.value })}
              className={`${inputClass} resize-none`}
            />
          </Field>
          <Field label="Payment signal">
            <textarea
              rows={2}
              value={current.paymentSignal}
              onChange={(event) => update({ paymentSignal: event.target.value })}
              className={`${inputClass} resize-none`}
            />
          </Field>
          <Field label={`${CHANNEL_LABEL[channel]} number`}>
            <input
              value={current.receiveNumber}
              inputMode="numeric"
              onChange={(event) => update({ receiveNumber: event.target.value.replace(/[^\d]/g, "").slice(0, 11) })}
              className={inputClass}
            />
          </Field>
          <Field label="Warning 1">
            <textarea
              rows={2}
              value={current.warningOne}
              onChange={(event) => update({ warningOne: event.target.value })}
              className={`${inputClass} resize-none`}
            />
          </Field>
          <Field label="Warning 2">
            <textarea
              rows={2}
              value={current.warningTwo}
              onChange={(event) => update({ warningTwo: event.target.value })}
              className={`${inputClass} resize-none`}
            />
          </Field>
          <Field label="Status note">
            <input
              value={current.statusNote}
              onChange={(event) => update({ statusNote: event.target.value })}
              className={inputClass}
            />
          </Field>
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-[#2A1A50] border border-[#362168] rounded-full cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] cursor-pointer"
          >
            Save {CHANNEL_LABEL[channel]}
          </button>
        </div>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block space-y-1.5">
    <span className="text-xs font-bold text-slate-300">{label}</span>
    {children}
  </label>
);
