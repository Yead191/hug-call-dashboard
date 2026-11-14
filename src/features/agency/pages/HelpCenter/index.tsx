import React from "react";
import { Mail, MessageSquare, PhoneCall } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";

export const HelpCenterPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Agency Support & Operations Desk"
        description="Connect with your designated HugCall Partner Manager or submit escalation tickets regarding creator disputes, bans, or payments."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-3">
          <div className="p-3 rounded-xl bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] w-fit">
            <Mail className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Direct Agency Desk</h4>
          <p className="text-xs text-slate-400">agency-ops@hugcall.com</p>
          <span className="text-[10px] text-emerald-400 font-semibold block">
            Guaranteed &lt; 2hr SLA
          </span>
        </div>

        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-3">
          <div className="p-3 rounded-xl bg-[#2A1A50] text-[#A78BFA] border border-[#362168] w-fit">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Live Operations Chat</h4>
          <p className="text-xs text-slate-400">Operational during business hours</p>
          <span className="text-[10px] text-[#6DF8FB] font-semibold block">
            Mon-Fri 08:00 - 20:00 UTC
          </span>
        </div>

        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-3">
          <div className="p-3 rounded-xl bg-[#2A1A50] text-emerald-400 border border-[#362168] w-fit">
            <PhoneCall className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white">Emergency Hotline</h4>
          <p className="text-xs text-slate-400">+1 (800) 484-CALL</p>
          <span className="text-[10px] text-slate-400 font-semibold block">
            Urgent safety escalations only
          </span>
        </div>
      </div>
    </div>
  );
};

export default HelpCenterPage;
