import React, { useState } from "react";
import { UserCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { formatDateTime } from "@/lib/date";

interface VerificationApplication {
  id: string;
  applicantName: string;
  email: string;
  documentType: string;
  idNumber: string;
  country: string;
  submittedAt: string;
}

const MOCK_APPLICATIONS: VerificationApplication[] = [
  {
    id: "ver-001",
    applicantName: "Jordan Blake",
    email: "jordan.b@example.com",
    documentType: "National Passport",
    idNumber: "P-88291024",
    country: "United States",
    submittedAt: "2026-11-14T10:15:00Z",
  },
  {
    id: "ver-002",
    applicantName: "Leila Al-Mansoor",
    email: "leila.m@example.com",
    documentType: "National ID Card",
    idNumber: "ID-9018429",
    country: "United Arab Emirates",
    submittedAt: "2026-11-14T09:30:00Z",
  },
  {
    id: "ver-003",
    applicantName: "Kenji Sato",
    email: "kenji.s@example.com",
    documentType: "Driving License",
    idNumber: "DL-48192301",
    country: "Japan",
    submittedAt: "2026-11-13T22:00:00Z",
  },
];

export const VerificationQueuePage: React.FC = () => {
  const [applications, setApplications] = useState(MOCK_APPLICATIONS);
  const [selected, setSelected] = useState<VerificationApplication | null>(null);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const handleApprove = () => {
    if (!selected) return;
    setApplications((prev) => prev.filter((a) => a.id !== selected.id));
    toast.success(`Host verification approved for ${selected.applicantName}.`);
    setIsApproveOpen(false);
  };

  const handleReject = () => {
    if (!selected) return;
    setApplications((prev) => prev.filter((a) => a.id !== selected.id));
    toast.success(`Verification rejected for ${selected.applicantName}.`);
    setIsRejectOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Host Identity Verification Queue"
        description="Inspect submitted government identity documents, selfie verification checks, and approve broadcasting badges."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {applications.map((app) => (
          <div
            key={app.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#2A1A50] text-[#6DF8FB] border border-[#362168] uppercase">
                  Pending Review
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatDateTime(app.submittedAt)}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  {app.applicantName}
                </h3>
                <p className="text-xs text-slate-400">{app.email}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Document:</span>
                  <span className="font-semibold text-white">{app.documentType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Doc Number:</span>
                  <span className="font-mono text-slate-300">{app.idNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Country:</span>
                  <span className="text-slate-300">{app.country}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#362168]">
              <button
                type="button"
                onClick={() => {
                  setSelected(app);
                  setIsApproveOpen(true);
                }}
                className="flex-1 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors cursor-pointer"
              >
                Approve ID
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelected(app);
                  setIsRejectOpen(true);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold transition-colors cursor-pointer"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={isApproveOpen}
        onClose={() => setIsApproveOpen(false)}
        onConfirm={handleApprove}
        title={`Approve Identity: ${selected?.applicantName}?`}
        description="Verify government identification and issue official verified host broadcaster badge."
        confirmLabel="Confirm Verification"
        icon={UserCheck}
      />

      <ConfirmDialog
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        onConfirm={handleReject}
        title={`Reject Application: ${selected?.applicantName}?`}
        description="Reject host application due to document mismatch or illegibility."
        confirmLabel="Reject Application"
        isDestructive
        icon={XCircle}
      />
    </div>
  );
};

export default VerificationQueuePage;
