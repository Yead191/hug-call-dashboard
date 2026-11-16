import React, { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Building2, Plus, Download } from "lucide-react";
import { toast } from "sonner";
import {
  AgencyEntity,
  AgencyFilterState,
  AgencyListTab,
  AgencyFormData,
  AgencyTableColumnVisibility,
} from "../../types/agency.types";
import {
  getAgencies,
  createAgencyRecord,
  updateAgencyRecord,
  updateAgencyStatus,
  updateAgencyCommission,
  approveEntityVerification,
  rejectEntityVerification,
  requestEntityResubmission,
} from "@/features/shared/mock/mockData";
import {
  AgencyStatsCards,
  AgencyFilterBar,
  AgencyTable,
  AgencyCreateEditModal,
} from "../../components";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DocumentViewer } from "@/components/common/DocumentViewer";

export const AgencyListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [agencies, setAgencies] = useState<AgencyEntity[]>(() => getAgencies());

  // URL-synced state
  const filters: AgencyFilterState = useMemo(() => ({
    tab: (searchParams.get("tab") as AgencyListTab) || "all",
    search: searchParams.get("search") || "",
    accountStatus: (searchParams.get("status") as AgencyFilterState["accountStatus"]) || "ALL",
    verificationStatus: (searchParams.get("verification") as AgencyFilterState["verificationStatus"]) || "ALL",
    registeredVia: (searchParams.get("registeredVia") as AgencyFilterState["registeredVia"]) || "ALL",
    sortBy: (searchParams.get("sortBy") as AgencyFilterState["sortBy"]) || "newest",
    page: parseInt(searchParams.get("page") || "1", 10),
    limit: 10,
  }), [searchParams]);

  const updateFilters = (newFilters: AgencyFilterState) => {
    const params = new URLSearchParams();
    if (newFilters.tab !== "all") params.set("tab", newFilters.tab);
    if (newFilters.search) params.set("search", newFilters.search);
    if (newFilters.accountStatus !== "ALL") params.set("status", newFilters.accountStatus);
    if (newFilters.verificationStatus !== "ALL") params.set("verification", newFilters.verificationStatus);
    if (newFilters.registeredVia !== "ALL") params.set("registeredVia", newFilters.registeredVia);
    if (newFilters.sortBy !== "newest") params.set("sortBy", newFilters.sortBy);
    if (newFilters.page > 1) params.set("page", String(newFilters.page));
    setSearchParams(params);
  };

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [agencyToEdit, setAgencyToEdit] = useState<AgencyEntity | null>(null);
  const [reviewingAgency, setReviewingAgency] = useState<AgencyEntity | null>(null);

  // Dialog State
  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    actionType: ConfirmActionType;
    title: string;
    description: string;
    agency: AgencyEntity | null;
  }>({
    isOpen: false,
    actionType: "ACTIVATE",
    title: "",
    description: "",
    agency: null,
  });

  // Column Visibility
  const [columnVisibility, setColumnVisibility] = useState<AgencyTableColumnVisibility>({
    agency: true,
    owner: true,
    hosts: true,
    earnings: true,
    commission: true,
    verification: true,
    status: true,
    registeredVia: true,
    createdAt: true,
  });

  // Tab counts
  const tabCounts = useMemo(() => ({
    all: agencies.length,
    pending_verification: agencies.filter((a) => a.verificationStatus === "pending").length,
    active: agencies.filter((a) => a.accountStatus === "active").length,
    suspended_banned: agencies.filter((a) => a.accountStatus === "suspended" || a.accountStatus === "banned").length,
  }), [agencies]);

  // Filtered & Sorted
  const filteredAgencies = useMemo(() => {
    return agencies.filter((a) => {
      // Tab filter
      if (filters.tab === "pending_verification" && a.verificationStatus !== "pending") return false;
      if (filters.tab === "active" && a.accountStatus !== "active") return false;
      if (filters.tab === "suspended_banned" && a.accountStatus !== "suspended" && a.accountStatus !== "banned") return false;

      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          a.name.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q) ||
          a.ownerName.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Dropdown filters
      if (filters.accountStatus !== "ALL" && a.accountStatus !== filters.accountStatus) return false;
      if (filters.verificationStatus !== "ALL" && a.verificationStatus !== filters.verificationStatus) return false;
      if (filters.registeredVia !== "ALL" && a.registeredVia !== filters.registeredVia) return false;

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === "earnings") return b.totalEarningDiamonds - a.totalEarningDiamonds;
      if (filters.sortBy === "hosts") return b.totalHosts - a.totalHosts;
      if (filters.sortBy === "commission") return b.commissionRate - a.commissionRate;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [agencies, filters]);

  // Handlers
  const handleSaveAgency = (formData: AgencyFormData, isEdit: boolean) => {
    try {
      if (isEdit && agencyToEdit) {
        const updated = updateAgencyRecord(agencyToEdit.id, {
          ...formData,
          verificationStatus: formData.verifyNow ? "approved" : agencyToEdit.verificationStatus,
        });
        setAgencies(getAgencies());
        setAgencyToEdit(null);
        toast.success(`Agency ${updated.name} updated successfully.`);
      } else {
        const created = createAgencyRecord({
          ...formData,
          verificationStatus: formData.verifyNow ? "approved" : "pending",
        });
        setAgencies(getAgencies());
        setIsCreateModalOpen(false);
        toast.success(`Agency ${created.name} registered with code ${created.code}.`);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save agency.");
    }
  };

  const handleExportCsv = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Code,Name,Owner,Phone,Email,Hosts,Total Diamonds,Status,Verification"]
        .concat(
          filteredAgencies.map(
            (a) =>
              `${a.code},"${a.name}","${a.ownerName}",${a.phone},${a.email},${a.totalHosts},${a.totalEarningDiamonds},${a.accountStatus},${a.verificationStatus}`
          )
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hugcall_agencies_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Agency directory CSV downloaded.");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Agencies</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-[#6DF8FB]" />
              Talent Hubs
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage partner agencies, monitor host recruitments, enforce identity verification, and track commissions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] rounded-full transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full shadow-[0_0_15px_rgba(109,248,251,0.3)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Register Agency
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <AgencyStatsCards agencies={agencies} />

      {/* Toolbar & Filters */}
      <AgencyFilterBar
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({
            tab: "all",
            search: "",
            accountStatus: "ALL",
            verificationStatus: "ALL",
            registeredVia: "ALL",
            sortBy: "newest",
            page: 1,
            limit: 10,
          })
        }
        onExportCsv={handleExportCsv}
        tabCounts={tabCounts}
        columnVisibility={columnVisibility}
        onColumnVisibilityChange={setColumnVisibility}
        totalResults={filteredAgencies.length}
      />

      {/* Interactive Table */}
      <AgencyTable
        agencies={filteredAgencies}
        columnVisibility={columnVisibility}
        onEdit={(agency) => setAgencyToEdit(agency)}
        onStatusChange={(agency) =>
          setDialogConfig({
            isOpen: true,
            actionType: agency.accountStatus === "active" ? "SUSPEND" : "ACTIVATE",
            title: `Update Status: ${agency.name}`,
            description: `Change operational status for agency organization ${agency.name}.`,
            agency,
          })
        }
        onChangeCommission={(agency) =>
          setDialogConfig({
            isOpen: true,
            actionType: "CHANGE_COMMISSION",
            title: `Adjust Commission: ${agency.name}`,
            description: `Set the platform earnings commission percentage for this agency.`,
            agency,
          })
        }
        onReviewDocuments={(agency) => setReviewingAgency(agency)}
      />

      {/* Modals & Dialogs */}
      <AgencyCreateEditModal
        isOpen={isCreateModalOpen || Boolean(agencyToEdit)}
        onClose={() => {
          setIsCreateModalOpen(false);
          setAgencyToEdit(null);
        }}
        agencyToEdit={agencyToEdit}
        onSubmit={handleSaveAgency}
      />

      {/* Action Dialog */}
      <ConfirmReasonDialog
        isOpen={dialogConfig.isOpen}
        onClose={() => setDialogConfig((prev) => ({ ...prev, isOpen: false }))}
        actionType={dialogConfig.actionType}
        title={dialogConfig.title}
        description={dialogConfig.description}
        targetName={dialogConfig.agency?.name || ""}
        currentCommissionRate={dialogConfig.agency?.commissionRate}
        isDestructive={dialogConfig.actionType === "BAN"}
        onConfirm={async (payload) => {
          if (!dialogConfig.agency) return;
          if (dialogConfig.actionType === "CHANGE_COMMISSION" && payload.newCommissionRate !== undefined) {
            updateAgencyCommission(dialogConfig.agency.id, payload.newCommissionRate, payload.reason);
            toast.success(`Commission rate updated to ${payload.newCommissionRate}%.`);
          } else if (dialogConfig.actionType === "SUSPEND") {
            updateAgencyStatus(dialogConfig.agency.id, "suspended", payload.reason, payload.durationDays);
            toast.success(`Agency suspended for ${payload.durationDays || "custom"} days.`);
          } else if (dialogConfig.actionType === "ACTIVATE") {
            updateAgencyStatus(dialogConfig.agency.id, "active", payload.reason);
            toast.success(`Agency activated.`);
          }
          setAgencies(getAgencies());
        }}
      />

      {/* Document Viewer Lightbox */}
      {reviewingAgency && (
        <DocumentViewer
          isOpen={Boolean(reviewingAgency)}
          onClose={() => setReviewingAgency(null)}
          imageUrl={reviewingAgency.documentImageUrl}
          documentType={reviewingAgency.documentType || "NID"}
          applicantName={reviewingAgency.name}
          dateOfBirth={reviewingAgency.dateOfBirth}
          verificationStatus={reviewingAgency.verificationStatus}
          submittedAt={reviewingAgency.createdAt}
          onApprove={() => {
            approveEntityVerification("AGENCY", reviewingAgency.id);
            setAgencies(getAgencies());
            setReviewingAgency(null);
            toast.success(`Agency verification approved for ${reviewingAgency.name}.`);
          }}
          onReject={() => {
            rejectEntityVerification("AGENCY", reviewingAgency.id, "Document illegible or invalid.");
            setAgencies(getAgencies());
            setReviewingAgency(null);
            toast.error(`Verification rejected for ${reviewingAgency.name}.`);
          }}
          onRequestResubmission={() => {
            requestEntityResubmission("AGENCY", reviewingAgency.id, "Please upload a clearer document photo.");
            setAgencies(getAgencies());
            setReviewingAgency(null);
            toast.info(`Resubmission requested from ${reviewingAgency.name}.`);
          }}
        />
      )}
    </div>
  );
};

export default AgencyListPage;
