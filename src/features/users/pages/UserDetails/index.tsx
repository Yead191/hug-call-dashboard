import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, ExternalLink, UserX } from "lucide-react";
import {
  getUserById,
  adjustUserDiamonds,
  moderateUserProfile,
  updateUserStatus,
  deleteUserRecord,
  toggleEmailVerification,
  getUserCalls,
  getUserWalletTransactions,
  getUserReports,
  getUserActivityLogs,
} from "../../mock/mockUsers";
import {
  UserEntity,
  UserAccountStatus,
  AdjustDiamondsPayload,
  UserModerationPayload,
} from "../../types/user.types";
import { ConfirmReasonDialog, ConfirmActionType } from "@/components/common/ConfirmReasonDialog";
import { AdjustDiamondsModal, UserModerationModal } from "../../components";
import {
  UserDetailsHeader,
  UserDetailsBanners,
  UserOverviewTab,
  UserCallsTab,
  UserWalletTab,
  UserReportsTab,
  UserActivityTab,
} from "./components";

type UserTab = "overview" | "calls" | "wallet" | "reports" | "activity" | "game-history";

export const UserDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get("tab") as UserTab) || "overview";
  const setActiveTab = (tab: UserTab) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    });
  };

  const [user, setUser] = useState<UserEntity | undefined>(() =>
    id ? getUserById(id) : undefined
  );

  // Modals state
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [isModerateOpen, setIsModerateOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    action: ConfirmActionType;
    targetStatus?: UserAccountStatus;
  }>({ isOpen: false, action: "ACTIVATE" });

  if (!user) {
    return (
      <div className="rounded-3xl bg-[#1F1142] border border-[#362168] p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <UserX className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">User Not Found</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          The requested platform user ID ({id}) could not be located in the current database store.
        </p>
        <button
          type="button"
          onClick={() => navigate("/users")}
          className="px-5 py-2 text-xs font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 rounded-full transition-all cursor-pointer inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to User List
        </button>
      </div>
    );
  }

  const calls = getUserCalls(user.id);
  const transactions = getUserWalletTransactions(user.id);
  const reports = getUserReports(user.id);
  const activities = getUserActivityLogs(user.id);

  // Handlers
  const handleConfirmDiamonds = (payload: AdjustDiamondsPayload) => {
    const { user: updated } = adjustUserDiamonds(user.id, payload);
    setUser(updated);
    toast.success(
      `${payload.action === "CREDIT" ? "Credited" : "Debited"} ${payload.amount.toLocaleString()} diamonds for ${user.fullName}.`
    );
    setIsAdjustOpen(false);
  };

  const handleConfirmModeration = (payload: UserModerationPayload) => {
    const updated = moderateUserProfile(user.id, payload);
    setUser(updated);
    toast.success(`Trust & Safety settings updated for ${user.fullName}`);
    setIsModerateOpen(false);
  };

  const handleOpenStatusDialog = (targetStatus: UserAccountStatus) => {
    let actionType: ConfirmActionType = "ACTIVATE";
    if (targetStatus === "suspended") actionType = "SUSPEND";
    if (targetStatus === "banned") actionType = "BAN";

    setConfirmDialog({
      isOpen: true,
      action: actionType,
      targetStatus,
    });
  };

  const handleOpenDeleteDialog = () => {
    setConfirmDialog({
      isOpen: true,
      action: "DELETE",
    });
  };

  const handleConfirmAction = async (payload: { reason?: string; durationDays?: number }) => {
    if (confirmDialog.action === "DELETE") {
      deleteUserRecord(user.id);
      toast.success(`User ${user.fullName} account deleted permanently.`);
      navigate("/users");
    } else if (confirmDialog.targetStatus) {
      const updated = updateUserStatus(
        user.id,
        confirmDialog.targetStatus,
        payload.reason,
        payload.durationDays
      );
      setUser(updated);
      toast.success(`User status changed to ${confirmDialog.targetStatus.toUpperCase()}`);
    }
    setConfirmDialog({ isOpen: false, action: "ACTIVATE" });
  };

  const handleToggleVerification = (verified: boolean) => {
    const updated = toggleEmailVerification(user.id, verified);
    setUser(updated);
    toast.success(
      verified
        ? `Email for ${user.fullName} marked as verified.`
        : `Email verification revoked for ${user.fullName}.`
    );
  };

  const tabs: { id: UserTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "calls", label: "Calls History", count: calls.length },
    { id: "wallet", label: "Diamond Wallet", count: transactions.length },
    { id: "reports", label: "Moderation Reports", count: reports.length },
    { id: "activity", label: "Activity Audit", count: activities.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header Profile Section */}
      <UserDetailsHeader
        user={user}
        onAdjustDiamonds={() => setIsAdjustOpen(true)}
        onModerateUser={() => setIsModerateOpen(true)}
        onChangeStatus={handleOpenStatusDialog}
        onDelete={handleOpenDeleteDialog}
        onToggleVerification={handleToggleVerification}
      />

      {/* Alert Banners */}
      <UserDetailsBanners
        user={user}
        onReactivate={() => handleOpenStatusDialog("active")}
        onVerifyEmail={() => handleToggleVerification(true)}
      />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#362168] overflow-x-auto pb-1">
        {[
          ...tabs,
          { id: "game-history" as const, label: "Game history" },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === "game-history") {
                  navigate(`/games/CAR_RACING/players/${encodeURIComponent(user.id)}`);
                } else {
                  setActiveTab(tab.id);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
                isActive
                  ? "border-[#6DF8FB] text-[#6DF8FB]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === "game-history" && <ExternalLink className="h-3 w-3" />}
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-[#6DF8FB] text-[#130538]"
                      : "bg-[#1F1142] text-slate-400 border border-[#362168]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "overview" && <UserOverviewTab user={user} />}
      {activeTab === "calls" && <UserCallsTab calls={calls} />}
      {activeTab === "wallet" && (
        <UserWalletTab transactions={transactions} availableDiamonds={user.availableDiamonds} />
      )}
      {activeTab === "reports" && <UserReportsTab reports={reports} />}
      {activeTab === "activity" && <UserActivityTab logs={activities} />}

      {/* Financial: Adjust Diamonds Modal */}
      {isAdjustOpen && (
        <AdjustDiamondsModal
          isOpen={isAdjustOpen}
          user={user}
          onClose={() => setIsAdjustOpen(false)}
          onSubmit={handleConfirmDiamonds}
        />
      )}

      {/* Trust & Safety: Moderation Modal */}
      {isModerateOpen && (
        <UserModerationModal
          isOpen={isModerateOpen}
          user={user}
          onClose={() => setIsModerateOpen(false)}
          onSubmit={handleConfirmModeration}
        />
      )}

      {/* Confirmation Dialog */}
      <ConfirmReasonDialog
        isOpen={confirmDialog.isOpen}
        actionType={confirmDialog.action}
        targetName={`${user.fullName} (${user.userCode})`}
        isDestructive={confirmDialog.action === "BAN" || confirmDialog.action === "DELETE"}
        onClose={() => setConfirmDialog({ isOpen: false, action: "ACTIVATE" })}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
};

export default UserDetailsPage;
