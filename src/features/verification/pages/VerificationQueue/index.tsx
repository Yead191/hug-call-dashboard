import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import {
  getAgencies,
  getHosts,
  approveEntityVerification,
  rejectEntityVerification,
  requestEntityResubmission,
} from "@/features/shared/mock/mockData";
import { DocumentType } from "@/features/shared/types";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DocumentViewer } from "@/components/common/DocumentViewer";
import { VerificationQueueItem, VerificationQueueTab } from "../../types/verification.types";
import {
  VerificationQueueStats,
  VerificationQueueFilterBar,
  VerificationQueueCard,
} from "../../components";

export const VerificationQueuePage: React.FC = () => {
  const [agencies, setAgencies] = useState(() => getAgencies());
  const [hosts, setHosts] = useState(() => getHosts());

  const [activeTab, setActiveTab] = useState<VerificationQueueTab>("ALL");
  const [search, setSearch] = useState("");
  const [documentTypeFilter, setDocumentTypeFilter] = useState<DocumentType | "ALL">("ALL");

  // Lightbox & Confirm state
  const [inspectedItem, setInspectedItem] = useState<VerificationQueueItem | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    item: VerificationQueueItem | null;
    action: ConfirmActionType;
  }>({ isOpen: false, item: null, action: "APPROVE_VERIFICATION" });

  // Map pending agencies and hosts into unified queue items
  const queueItems: VerificationQueueItem[] = useMemo(() => {
    const agencyItems: VerificationQueueItem[] = agencies
      .filter(
        (a) =>
          a.verificationStatus === "pending" || a.verificationStatus === "resubmission_required"
      )
      .map((a) => {
        // eslint-disable-next-line react-hooks/purity
        const diff = a.dateOfBirth ? Date.now() - new Date(a.dateOfBirth).getTime() : 0;
        const age = a.dateOfBirth ? Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)) : null;
        return {
          id: a.id,
          entityType: "AGENCY" as const,
          name: a.name,
          code: a.code,
          email: a.email,
          phone: a.phone,
          profile:
            a.logoUrl ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          documentType: a.documentType,
          documentImageUrl: a.documentImageUrl || "",
          documentBackImageUrl: a.documentBackImageUrl || undefined,
          dateOfBirth: a.dateOfBirth,
          isUnderage: age !== null && age < 18,
          age,
          submittedAt: a.createdAt,
          status: a.verificationStatus,
          rejectionReason: a.rejectionReason,
        };
      });

    const hostItems: VerificationQueueItem[] = hosts
      .filter(
        (h) =>
          h.verificationStatus === "pending" || h.verificationStatus === "resubmission_required"
      )
      .map((h) => {
        // eslint-disable-next-line react-hooks/purity
        const diff = h.dateOfBirth ? Date.now() - new Date(h.dateOfBirth).getTime() : 0;
        const age = h.dateOfBirth ? Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)) : null;
        return {
          id: h.id,
          entityType: "HOST" as const,
          name: h.fullName,
          code: h.hostCode,
          email: h.email,
          phone: h.phone,
          profile: h.profile,
          documentType: h.documentType,
          documentImageUrl: h.documentImageUrl || "",
          documentBackImageUrl: h.documentBackImageUrl || undefined,
          dateOfBirth: h.dateOfBirth,
          isUnderage: age !== null && age < 18,
          age,
          submittedAt: h.joinedAt,
          status: h.verificationStatus,
          rejectionReason: h.rejectionReason,
        };
      });

    return [...agencyItems, ...hostItems].sort(
      (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
    );
  }, [agencies, hosts]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      ALL: queueItems.length,
      AGENCY: queueItems.filter((i) => i.entityType === "AGENCY").length,
      HOST: queueItems.filter((i) => i.entityType === "HOST").length,
      UNDERAGE: queueItems.filter((i) => i.isUnderage).length,
    };
  }, [queueItems]);

  // Filtered queue items
  const filteredItems = useMemo(() => {
    return queueItems.filter((item) => {
      if (activeTab === "AGENCY" && item.entityType !== "AGENCY") return false;
      if (activeTab === "HOST" && item.entityType !== "HOST") return false;
      if (activeTab === "UNDERAGE" && !item.isUnderage) return false;

      if (documentTypeFilter !== "ALL" && item.documentType !== documentTypeFilter) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [queueItems, activeTab, documentTypeFilter, search]);

  const refreshData = () => {
    setAgencies(getAgencies());
    setHosts(getHosts());
  };

  const handleConfirmAction = (data: { reason?: string }) => {
    if (!confirmDialog.item) return;
    const { item, action } = confirmDialog;
    try {
      if (action === "APPROVE_VERIFICATION") {
        approveEntityVerification(item.entityType, item.id);
        toast.success(`Verification approved for ${item.name}`);
      } else if (action === "REJECT_VERIFICATION") {
        rejectEntityVerification(item.entityType, item.id, data.reason || "Rejected");
        toast.error(`Verification rejected for ${item.name}`);
      } else if (action === "REQUEST_RESUBMISSION") {
        requestEntityResubmission(item.entityType, item.id, data.reason || "Resubmission required");
        toast.warning(`Resubmission requested from ${item.name}`);
      }
      refreshData();
    } finally {
      setConfirmDialog({ isOpen: false, item: null, action: "APPROVE_VERIFICATION" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Identity Verification Queue
        </h1>
        <p className="text-xs text-slate-400">
          Manual visual inspection of submitted NID & Passport documents. Verify age 18+
          eligibility.
        </p>
      </div>

      {/* KPI Stats */}
      <VerificationQueueStats items={queueItems} onSelectTab={setActiveTab} />

      {/* Filter Bar */}
      <VerificationQueueFilterBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        search={search}
        onSearchChange={setSearch}
        documentTypeFilter={documentTypeFilter}
        onDocumentTypeChange={setDocumentTypeFilter}
        counts={tabCounts}
      />

      {/* Queue Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-16 text-center space-y-3 shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white">Verification Queue Clear</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            There are currently no identity applications pending review matching your filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <VerificationQueueCard
              key={`${item.entityType}-${item.id}`}
              item={item}
              onInspect={(i) => setInspectedItem(i)}
              onApprove={(i) =>
                setConfirmDialog({ isOpen: true, item: i, action: "APPROVE_VERIFICATION" })
              }
              onReject={(i) =>
                setConfirmDialog({ isOpen: true, item: i, action: "REJECT_VERIFICATION" })
              }
              onRequestResubmission={(i) =>
                setConfirmDialog({ isOpen: true, item: i, action: "REQUEST_RESUBMISSION" })
              }
            />
          ))}
        </div>
      )}

      {/* Reason Dialog */}
      <ConfirmReasonDialog
        isOpen={confirmDialog.isOpen}
        actionType={confirmDialog.action}
        entityType={confirmDialog.item?.entityType || "HOST"}
        targetName={confirmDialog.item?.name || "Applicant"}
        onClose={() =>
          setConfirmDialog({ isOpen: false, item: null, action: "APPROVE_VERIFICATION" })
        }
        onConfirm={handleConfirmAction}
      />

      {/* Inspection Lightbox */}
      {inspectedItem && (
        <DocumentViewer
          isOpen={Boolean(inspectedItem)}
          onClose={() => setInspectedItem(null)}
          documentImageUrl={inspectedItem.documentImageUrl}
          documentBackImageUrl={inspectedItem.documentBackImageUrl}
          documentType={inspectedItem.documentType || "NID"}
          applicantName={inspectedItem.name}
          dateOfBirth={inspectedItem.dateOfBirth}
          verificationStatus={inspectedItem.status}
          onApprove={() => {
            const current = inspectedItem;
            setInspectedItem(null);
            setConfirmDialog({ isOpen: true, item: current, action: "APPROVE_VERIFICATION" });
          }}
          onReject={() => {
            const current = inspectedItem;
            setInspectedItem(null);
            setConfirmDialog({ isOpen: true, item: current, action: "REJECT_VERIFICATION" });
          }}
          onRequestResubmission={() => {
            const current = inspectedItem;
            setInspectedItem(null);
            setConfirmDialog({ isOpen: true, item: current, action: "REQUEST_RESUBMISSION" });
          }}
        />
      )}
    </div>
  );
};

export default VerificationQueuePage;
