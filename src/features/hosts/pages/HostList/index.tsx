import React, { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { UserPlus, Download } from "lucide-react";
import { toast } from "sonner";
import {
  getHosts,
  getAgencies,
  createHostRecord,
  updateHostRecord,
  updateHostStatus,
  reassignHostAgencyRecord,
  approveEntityVerification,
  rejectEntityVerification,
  requestEntityResubmission,
} from "@/features/shared/mock/mockData";
import { HostEntity } from "@/features/shared/types";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { DocumentViewer } from "@/components/common/DocumentViewer";
import {
  HostStatsCards,
  HostFilterBar,
  HostTable,
  HostCreateEditModal,
  HostReassignAgencyModal,
} from "./components";
import { HostFilterState, HostListTab, HostColumnVisibility } from "../../types/host.types";

export const HostListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hosts, setHosts] = useState<HostEntity[]>(() => getHosts());
  const agencies = useMemo(() => getAgencies(), []);

  // Filter State synced from URL params
  const filter: HostFilterState = useMemo(() => {
    return {
      search: searchParams.get("search") || "",
      tab: (searchParams.get("tab") as HostListTab) || "ALL",
      accountStatus: (searchParams.get("status") as HostFilterState["accountStatus"]) || "ALL",
      verificationStatus:
        (searchParams.get("verif") as HostFilterState["verificationStatus"]) || "ALL",
      hostType: (searchParams.get("type") as HostFilterState["hostType"]) || "ALL",
      agencyId: searchParams.get("agencyId") || "ALL",
      registeredVia: "ALL",
      sortBy: (searchParams.get("sortBy") as HostFilterState["sortBy"]) || "joinedAt",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
      page: Number(searchParams.get("page")) || 1,
      pageSize: 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<HostFilterState>) => {
      setSearchParams((prev) => {
        Object.entries(patch).forEach(([key, val]) => {
          if (val === undefined || val === "" || val === "ALL") {
            prev.delete(key);
          } else {
            prev.set(key, String(val));
          }
        });
        return prev;
      });
    },
    [setSearchParams]
  );

  // Column Visibility State — only core columns on by default to fit laptop screens
  const [columnVisibility, setColumnVisibility] = useState<HostColumnVisibility>({
    host: true,
    type: true,
    totalEarnings: true,
    availableBalance: false, // secondary — toggle via Columns menu
    level: false, // secondary
    calls: false, // secondary
    reports: true,
    verification: true,
    status: true,
    joined: false, // secondary
    actions: true,
  });

  const toggleColumn = (col: keyof HostColumnVisibility) => {
    setColumnVisibility((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(searchParams.get("action") === "create");
  const [hostToEdit, setHostToEdit] = useState<HostEntity | null>(null);
  const [hostToReassign, setHostToReassign] = useState<HostEntity | null>(null);
  const [hostToInspectDoc, setHostToInspectDoc] = useState<HostEntity | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    host: HostEntity | null;
    action: ConfirmActionType;
  }>({ isOpen: false, host: null, action: "ACTIVATE" });

  // Filtering & Sorting
  const filteredHosts = useMemo(() => {
    return hosts
      .filter((h) => {
        if (filter.tab === "INDIVIDUAL" && h.hostType !== "INDIVIDUAL") return false;
        if (filter.tab === "UNDER_AGENCY" && h.hostType !== "UNDER_AGENCY") return false;
        if (filter.tab === "PENDING_VERIFICATION" && h.verificationStatus !== "pending")
          return false;

        if (filter.search.trim()) {
          const q = filter.search.toLowerCase();
          const match =
            h.fullName.toLowerCase().includes(q) ||
            h.username.toLowerCase().includes(q) ||
            h.hostCode.toLowerCase().includes(q) ||
            h.phone.toLowerCase().includes(q);
          if (!match) return false;
        }

        if (filter.accountStatus !== "ALL" && h.accountStatus !== filter.accountStatus)
          return false;
        if (
          filter.verificationStatus !== "ALL" &&
          h.verificationStatus !== filter.verificationStatus
        )
          return false;
        if (filter.agencyId !== "ALL") {
          if (filter.agencyId === "INDIVIDUAL" && h.hostType !== "INDIVIDUAL") return false;
          if (filter.agencyId !== "INDIVIDUAL" && h.agencyId !== filter.agencyId) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const factor = filter.sortOrder === "asc" ? 1 : -1;
        if (filter.sortBy === "totalEarningDiamonds") {
          return (a.totalEarningDiamonds - b.totalEarningDiamonds) * factor;
        }
        if (filter.sortBy === "availableBalanceDiamonds") {
          return (a.availableBalanceDiamonds - b.availableBalanceDiamonds) * factor;
        }
        if (filter.sortBy === "level") {
          return (a.level - b.level) * factor;
        }
        if (filter.sortBy === "fullName") {
          return a.fullName.localeCompare(b.fullName) * factor;
        }
        return (new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()) * factor;
      });
  }, [hosts, filter]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      ALL: hosts.length,
      INDIVIDUAL: hosts.filter((h) => h.hostType === "INDIVIDUAL").length,
      UNDER_AGENCY: hosts.filter((h) => h.hostType === "UNDER_AGENCY").length,
      PENDING_VERIFICATION: hosts.filter((h) => h.verificationStatus === "pending").length,
    };
  }, [hosts]);

  // Actions
  const handleSaveHost = (data: Partial<HostEntity>) => {
    if (hostToEdit) {
      const updated = updateHostRecord(hostToEdit.id, data);
      setHosts(getHosts());
      setHostToEdit(null);
      toast.success(`Host ${updated.fullName} updated successfully`);
    } else {
      const created = createHostRecord(data);
      setHosts(getHosts());
      setIsCreateOpen(false);
      toast.success(`Host ${created.fullName} created successfully`);
    }
  };

  const handleConfirmStatus = (data: { reason?: string; durationDays?: number }) => {
    if (!confirmDialog.host) return;
    const { host, action } = confirmDialog;
    try {
      if (action === "ACTIVATE") {
        updateHostStatus(host.id, "active");
        toast.success(`Host ${host.fullName} activated`);
      } else if (action === "SUSPEND") {
        updateHostStatus(host.id, "suspended", data.reason, data.durationDays);
        toast.warning(`Host ${host.fullName} suspended`);
      } else if (action === "BAN") {
        updateHostStatus(host.id, "banned", data.reason);
        toast.error(`Host ${host.fullName} banned`);
      } else if (action === "APPROVE_VERIFICATION") {
        approveEntityVerification("HOST", host.id);
        toast.success(`Verification approved for ${host.fullName}`);
      } else if (action === "REJECT_VERIFICATION") {
        rejectEntityVerification("HOST", host.id, data.reason || "Rejected");
        toast.error(`Verification rejected for ${host.fullName}`);
      } else if (action === "REQUEST_RESUBMISSION") {
        requestEntityResubmission("HOST", host.id, data.reason || "Resubmit required");
        toast.warning(`Resubmission requested from ${host.fullName}`);
      }
      setHosts(getHosts());
    } finally {
      setConfirmDialog({ isOpen: false, host: null, action: "ACTIVATE" });
    }
  };

  const handleConfirmReassign = (destinationAgencyId: string, reason: string) => {
    if (!hostToReassign) return;
    try {
      reassignHostAgencyRecord(hostToReassign.id, destinationAgencyId, reason);
      setHosts(getHosts());
      toast.success(`Creator affiliation updated successfully`);
    } finally {
      setHostToReassign(null);
    }
  };

  const exportCsv = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["ID,Code,Name,Username,Type,Agency,Earnings,Balance,Status,Verification,Joined"]
        .concat(
          filteredHosts.map(
            (h) =>
              `"${h.id}","${h.hostCode}","${h.fullName}","${h.username}","${h.hostType}","${h.agencyName || "N/A"}",${h.totalEarningDiamonds},${h.availableBalanceDiamonds},"${h.accountStatus}","${h.verificationStatus}","${h.joinedAt}"`
          )
        )
        .join("\n");
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encoded);
    link.setAttribute("download", `hosts_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Host data exported to CSV");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Host Management</h1>
          <p className="text-xs text-slate-400">
            Monitor streaming creators, manage individual & agency affiliations, and verify talent.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-slate-300 hover:text-white bg-[#1F1142] hover:bg-[#2A1A50] border border-[#362168] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 transition-all cursor-pointer shadow-lg"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register Host
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <HostStatsCards hosts={hosts} onSelectFilter={(tab) => updateFilters({ tab, page: 1 })} />

      {/* Filters Bar */}
      <HostFilterBar
        filter={filter}
        onFilterChange={updateFilters}
        tabCounts={tabCounts}
        agencies={agencies}
        columnVisibility={columnVisibility}
        onToggleColumn={toggleColumn}
        onExportCsv={exportCsv}
        onClearFilters={() =>
          updateFilters({
            search: "",
            tab: "ALL",
            accountStatus: "ALL",
            verificationStatus: "ALL",
            agencyId: "ALL",
          })
        }
        activeFilterCount={
          (filter.search ? 1 : 0) +
          (filter.accountStatus !== "ALL" ? 1 : 0) +
          (filter.verificationStatus !== "ALL" ? 1 : 0) +
          (filter.agencyId !== "ALL" ? 1 : 0)
        }
      />

      {/* High-Density Hosts Table */}
      <HostTable
        hosts={filteredHosts}
        columnVisibility={columnVisibility}
        filter={filter}
        onSortChange={(col) =>
          updateFilters({
            sortBy: col,
            sortOrder: filter.sortBy === col && filter.sortOrder === "asc" ? "desc" : "asc",
          })
        }
        onEditHost={(h) => setHostToEdit(h)}
        onStatusChange={(h) =>
          setConfirmDialog({
            isOpen: true,
            host: h,
            action: h.accountStatus === "active" ? "SUSPEND" : "ACTIVATE",
          })
        }
        onReassignAgency={(h) => setHostToReassign(h)}
        onReviewDocuments={(h) => setHostToInspectDoc(h)}
      />

      {/* Create / Edit Modal */}
      {(isCreateOpen || hostToEdit) && (
        <HostCreateEditModal
          isOpen={isCreateOpen || Boolean(hostToEdit)}
          hostToEdit={hostToEdit || undefined}
          defaultAgencyId={searchParams.get("agencyId") || undefined}
          onClose={() => {
            setIsCreateOpen(false);
            setHostToEdit(null);
          }}
          onSubmit={handleSaveHost}
        />
      )}

      {/* Reassign Agency Modal */}
      <HostReassignAgencyModal
        isOpen={Boolean(hostToReassign)}
        host={hostToReassign}
        onClose={() => setHostToReassign(null)}
        onConfirm={handleConfirmReassign}
      />

      {/* Confirm Status Change Dialog */}
      <ConfirmReasonDialog
        isOpen={confirmDialog.isOpen}
        actionType={confirmDialog.action}
        entityType="HOST"
        targetName={confirmDialog.host?.fullName || "Host"}
        onClose={() => setConfirmDialog({ isOpen: false, host: null, action: "ACTIVATE" })}
        onConfirm={handleConfirmStatus}
      />

      {/* Document Lightbox Review */}
      {hostToInspectDoc &&
        (hostToInspectDoc.documentImageUrl || hostToInspectDoc.documentBackImageUrl) && (
          <DocumentViewer
            isOpen={Boolean(hostToInspectDoc)}
            onClose={() => setHostToInspectDoc(null)}
            documentImageUrl={hostToInspectDoc.documentImageUrl}
            documentBackImageUrl={hostToInspectDoc.documentBackImageUrl}
            documentType={hostToInspectDoc.documentType || "NID"}
            applicantName={hostToInspectDoc.fullName}
            dateOfBirth={hostToInspectDoc.dateOfBirth}
            verificationStatus={hostToInspectDoc.verificationStatus}
            onApprove={() => {
              setHostToInspectDoc(null);
              setConfirmDialog({
                isOpen: true,
                host: hostToInspectDoc,
                action: "APPROVE_VERIFICATION",
              });
            }}
            onReject={() => {
              setHostToInspectDoc(null);
              setConfirmDialog({
                isOpen: true,
                host: hostToInspectDoc,
                action: "REJECT_VERIFICATION",
              });
            }}
            onRequestResubmission={() => {
              setHostToInspectDoc(null);
              setConfirmDialog({
                isOpen: true,
                host: hostToInspectDoc,
                action: "REQUEST_RESUBMISSION",
              });
            }}
          />
        )}
    </div>
  );
};

export default HostListPage;
