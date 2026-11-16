import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import {
  getHostById,
  updateHostRecord,
  updateHostStatus,
  reassignHostAgencyRecord,
  approveEntityVerification,
  rejectEntityVerification,
  requestEntityResubmission,
  getHostCalls,
  getHostReports,
  getWalletTransactionsByEntity,
  getActivityLogsByEntity,
} from "@/features/shared/mock/mockData";
import { HostEntity } from "@/features/shared/types";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DocumentViewer } from "@/components/common/DocumentViewer";
import { HostCreateEditModal, HostReassignAgencyModal } from "../HostList/components";
import {
  HostDetailsHeader,
  HostDetailsBanners,
  HostOverviewTab,
  HostCallsTab,
  HostReportsTab,
  HostWalletTab,
  HostDocumentsTab,
  HostActivityTab,
} from "./components";

type HostTab = "overview" | "calls" | "reports" | "wallet" | "documents" | "activity";

export const HostDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get("tab") as HostTab) || "overview";
  const setActiveTab = (tab: HostTab) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  const [host, setHost] = useState<HostEntity | undefined>(() =>
    id ? getHostById(id) : undefined
  );

  // Modals & Dialogs
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    action: ConfirmActionType;
  }>({ isOpen: false, action: "ACTIVATE" });

  if (!host) {
    return (
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Host Creator Not Found</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Creator identifier <span className="font-mono text-[#6DF8FB]">{id}</span> does not exist
          or has been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate("/hosts")}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Hosts
        </button>
      </div>
    );
  }

  const calls = getHostCalls(host.id);
  const reports = getHostReports(host.id);
  const transactions = getWalletTransactionsByEntity(host.id);
  const activities = getActivityLogsByEntity(host.id);

  const openConfirm = (action: ConfirmActionType) => {
    setConfirmState({ isOpen: true, action });
  };

  const handleConfirmAction = (data: { reason?: string; durationDays?: number }) => {
    try {
      let updated = host;
      switch (confirmState.action) {
        case "ACTIVATE":
          updated = updateHostStatus(host.id, "active");
          toast.success("Host account activated");
          break;
        case "SUSPEND":
          updated = updateHostStatus(host.id, "suspended", data.reason, data.durationDays);
          toast.warning(`Host suspended for ${data.durationDays || 7} days`);
          break;
        case "BAN":
          updated = updateHostStatus(host.id, "banned", data.reason);
          toast.error("Host permanently banned");
          break;
        case "APPROVE_VERIFICATION":
          updated = approveEntityVerification("HOST", host.id) as HostEntity;
          toast.success("Host identity verified and approved");
          break;
        case "REJECT_VERIFICATION":
          updated = rejectEntityVerification(
            "HOST",
            host.id,
            data.reason || "Rejected"
          ) as HostEntity;
          toast.error("Host identity verification rejected");
          break;
        case "REQUEST_RESUBMISSION":
          updated = requestEntityResubmission(
            "HOST",
            host.id,
            data.reason || "Resubmit required"
          ) as HostEntity;
          toast.warning("Resubmission requested from creator");
          break;
      }
      setHost({ ...updated });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to execute action");
    } finally {
      setConfirmState((prev) => ({ ...prev, isOpen: false }));
    }
  };

  const handleSaveReassign = (destinationAgencyId: string, reason: string) => {
    try {
      const updated = reassignHostAgencyRecord(host.id, destinationAgencyId, reason);
      setHost({ ...updated });
      setIsReassignOpen(false);
      toast.success("Creator affiliation reassigned successfully");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to reassign");
    }
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "calls", label: `Calls (${calls.length})` },
    { id: "reports", label: `Reports (${reports.length})` },
    { id: "wallet", label: "Wallet & Ledger" },
    { id: "documents", label: "Identity & Verification" },
    { id: "activity", label: `Audit Log (${activities.length})` },
  ] as const;

  return (
    <div className="space-y-6">
      <HostDetailsHeader
        host={host}
        onEdit={() => setIsEditOpen(true)}
        onStatusChange={() => openConfirm(host.accountStatus === "active" ? "SUSPEND" : "ACTIVATE")}
        onReviewDocuments={() => setActiveTab("documents")}
        onReassignAgency={() => setIsReassignOpen(true)}
      />

      <HostDetailsBanners
        host={host}
        onReviewDocuments={() => setActiveTab("documents")}
        onViewReports={() => setActiveTab("reports")}
      />

      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as HostTab)}
            className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
              activeTab === tab.id
                ? "border-[#6DF8FB] text-[#6DF8FB]"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Tab Panel */}
      {activeTab === "overview" && (
        <HostOverviewTab
          host={host}
          onViewCalls={() => setActiveTab("calls")}
          onViewReports={() => setActiveTab("reports")}
          onReassignAgency={() => setIsReassignOpen(true)}
        />
      )}
      {activeTab === "calls" && <HostCallsTab calls={calls} />}
      {activeTab === "reports" && <HostReportsTab reports={reports} />}
      {activeTab === "wallet" && <HostWalletTab host={host} transactions={transactions} />}
      {activeTab === "documents" && (
        <HostDocumentsTab
          host={host}
          onOpenViewer={() => setIsViewerOpen(true)}
          onApprove={() => openConfirm("APPROVE_VERIFICATION")}
          onReject={() => openConfirm("REJECT_VERIFICATION")}
          onRequestResubmission={() => openConfirm("REQUEST_RESUBMISSION")}
        />
      )}
      {activeTab === "activity" && <HostActivityTab activities={activities} />}

      {/* Edit Modal */}
      {isEditOpen && (
        <HostCreateEditModal
          isOpen={isEditOpen}
          hostToEdit={host}
          onClose={() => setIsEditOpen(false)}
          onSubmit={(data) => {
            const updated = updateHostRecord(host.id, data);
            setHost({ ...updated });
            setIsEditOpen(false);
            toast.success("Host profile updated successfully");
          }}
        />
      )}

      {/* Reassign Agency Modal */}
      <HostReassignAgencyModal
        isOpen={isReassignOpen}
        host={host}
        onClose={() => setIsReassignOpen(false)}
        onConfirm={handleSaveReassign}
      />

      {/* Status Confirm Dialog */}
      <ConfirmReasonDialog
        isOpen={confirmState.isOpen}
        actionType={confirmState.action}
        entityType="HOST"
        targetName={host.fullName}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
      />

      {/* Lightbox Viewer */}
      {(host.documentImageUrl || host.documentBackImageUrl) && (
        <DocumentViewer
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          documentImageUrl={host.documentImageUrl}
          documentBackImageUrl={host.documentBackImageUrl}
          documentType={host.documentType || "NID"}
          applicantName={host.fullName}
          dateOfBirth={host.dateOfBirth}
          verificationStatus={host.verificationStatus}
          onApprove={() => {
            setIsViewerOpen(false);
            openConfirm("APPROVE_VERIFICATION");
          }}
          onReject={() => {
            setIsViewerOpen(false);
            openConfirm("REJECT_VERIFICATION");
          }}
          onRequestResubmission={() => {
            setIsViewerOpen(false);
            openConfirm("REQUEST_RESUBMISSION");
          }}
        />
      )}
    </div>
  );
};

export default HostDetailsPage;
