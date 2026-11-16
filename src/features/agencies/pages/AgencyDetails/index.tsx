import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import {
  getAgencyById,
  updateAgencyRecord,
  updateAgencyStatus,
  updateAgencyCommission,
  approveEntityVerification,
  rejectEntityVerification,
  requestEntityResubmission,
  getHostsByAgencyId,
  getWalletTransactionsByEntity,
  getActivityLogsByEntity,
} from "@/features/shared/mock/mockData";
import { AgencyEntity } from "@/features/shared/types";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DocumentViewer } from "@/components/common/DocumentViewer";
import { AgencyCreateEditModal } from "../../components/AgencyCreateEditModal";
import {
  AgencyDetailsHeader,
  AgencyDetailsBanners,
  AgencyOverviewTab,
  AgencyHostsTab,
  AgencyDocumentsTab,
  AgencyWalletTab,
  AgencyActivityTab,
} from "./components";

type DetailsTab = "overview" | "hosts" | "documents" | "wallet" | "activity";

export const AgencyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get("tab") as DetailsTab) || "overview";
  const setActiveTab = (tab: DetailsTab) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  const [agency, setAgency] = useState<AgencyEntity | undefined>(() =>
    id ? getAgencyById(id) : undefined
  );

  // Modals & Dialogs
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    action: ConfirmActionType;
  }>({ isOpen: false, action: "ACTIVATE" });

  if (!agency) {
    return (
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Agency Not Found</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Agency identifier <span className="font-mono text-[#6DF8FB]">{id}</span> does not exist or has been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate("/agencies")}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Agencies
        </button>
      </div>
    );
  }

  const hosts = getHostsByAgencyId(agency.id);
  const transactions = getWalletTransactionsByEntity(agency.id);
  const activities = getActivityLogsByEntity(agency.id);

  const openConfirm = (action: ConfirmActionType) => {
    setConfirmState({ isOpen: true, action });
  };

  const handleConfirmAction = (data: { reason?: string; durationDays?: number; newRate?: number }) => {
    try {
      let updated = agency;
      switch (confirmState.action) {
        case "ACTIVATE":
          updated = updateAgencyStatus(agency.id, "active");
          toast.success("Agency activated successfully");
          break;
        case "SUSPEND":
          updated = updateAgencyStatus(agency.id, "suspended", data.reason, data.durationDays);
          toast.warning(`Agency suspended for ${data.durationDays || 7} days`);
          break;
        case "BAN":
          updated = updateAgencyStatus(agency.id, "banned", data.reason);
          toast.error("Agency permanently banned");
          break;
        case "APPROVE_VERIFICATION":
          updated = approveEntityVerification("AGENCY", agency.id) as AgencyEntity;
          toast.success("Agency verification approved");
          break;
        case "REJECT_VERIFICATION":
          updated = rejectEntityVerification("AGENCY", agency.id, data.reason || "Documents rejected") as AgencyEntity;
          toast.error("Agency verification rejected");
          break;
        case "REQUEST_RESUBMISSION":
          updated = requestEntityResubmission("AGENCY", agency.id, data.reason || "Please resubmit") as AgencyEntity;
          toast.warning("Resubmission requested from agency");
          break;
        case "CHANGE_COMMISSION":
          if (data.newRate !== undefined) {
            updated = updateAgencyCommission(agency.id, data.newRate, data.reason);
            toast.success(`Commission rate updated to ${data.newRate}%`);
          }
          break;
      }
      setAgency({ ...updated });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to execute action");
    } finally {
      setConfirmState((prev) => ({ ...prev, isOpen: false }));
    }
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "hosts", label: `Hosts (${hosts.length})` },
    { id: "documents", label: "Documents & Verification" },
    { id: "wallet", label: "Wallet & Earnings" },
    { id: "activity", label: `Activity (${activities.length})` },
  ] as const;

  return (
    <div className="space-y-6">
      <AgencyDetailsHeader
        agency={agency}
        onEdit={() => setIsEditModalOpen(true)}
        onStatusChange={() =>
          openConfirm(agency.accountStatus === "active" ? "SUSPEND" : "ACTIVATE")
        }
        onReviewDocuments={() => setActiveTab("documents")}
        onChangeCommission={() => openConfirm("CHANGE_COMMISSION")}
      />

      <AgencyDetailsBanners
        agency={agency}
        onReviewDocuments={() => setActiveTab("documents")}
      />

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as DetailsTab)}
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
        <AgencyOverviewTab
          agency={agency}
          onChangeCommission={() => openConfirm("CHANGE_COMMISSION")}
          onViewHosts={() => setActiveTab("hosts")}
        />
      )}
      {activeTab === "hosts" && (
        <AgencyHostsTab
          agencyId={agency.id}
          agencyName={agency.name}
          hosts={hosts}
          onAddHost={() => navigate(`/hosts?action=create&agencyId=${agency.id}`)}
        />
      )}
      {activeTab === "documents" && (
        <AgencyDocumentsTab
          agency={agency}
          onOpenViewer={() => setIsViewerOpen(true)}
          onApprove={() => openConfirm("APPROVE_VERIFICATION")}
          onReject={() => openConfirm("REJECT_VERIFICATION")}
          onRequestResubmission={() => openConfirm("REQUEST_RESUBMISSION")}
        />
      )}
      {activeTab === "wallet" && (
        <AgencyWalletTab agency={agency} transactions={transactions} />
      )}
      {activeTab === "activity" && <AgencyActivityTab activities={activities} />}

      {/* Modals & Dialogs */}
      <AgencyCreateEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        agencyToEdit={agency}
        onSubmit={(data) => {
          const updated = updateAgencyRecord(agency.id, data);
          setAgency({ ...updated });
          setIsEditModalOpen(false);
          toast.success("Agency profile updated successfully");
        }}
      />

      <ConfirmReasonDialog
        isOpen={confirmState.isOpen}
        actionType={confirmState.action}
        entityType="AGENCY"
        targetName={agency.name}
        currentRate={agency.commissionRate}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
      />

      {(agency.documentImageUrl || agency.documentBackImageUrl) && (
        <DocumentViewer
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          documentImageUrl={agency.documentImageUrl}
          documentBackImageUrl={agency.documentBackImageUrl}
          documentType={agency.documentType || "NID"}
          applicantName={agency.ownerName}
          dateOfBirth={agency.dateOfBirth}
          verificationStatus={agency.verificationStatus}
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

export default AgencyDetailsPage;
