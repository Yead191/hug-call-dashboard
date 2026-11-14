import React from "react";
import { Shield, Mail } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/date";

const MOCK_ADMINS = [
  {
    id: "adm-01",
    fullName: "Alex Rivera",
    email: "superadmin@hugcall.com",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    createdAt: "2025-01-10T08:00:00Z",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "adm-02",
    fullName: "Sarah Chen",
    email: "admin@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2025-02-15T10:30:00Z",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: "adm-03",
    fullName: "Marcus Vance",
    email: "marcus.ops@hugcall.com",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2025-03-01T12:00:00Z",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  },
];

export const AdminListPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Administrators"
        description="Manage privileged operator accounts, delegate operational roles, and enforce security policies."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_ADMINS.map((admin) => (
          <div
            key={admin.id}
            className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-xl space-y-4 hover:border-[#6DF8FB]/40 transition-all"
          >
            <div className="flex items-center gap-3">
              <img
                src={admin.avatarUrl}
                alt={admin.fullName}
                className="w-12 h-12 rounded-full object-cover border border-[#362168]"
              />
              <div>
                <h4 className="text-base font-bold text-white">{admin.fullName}</h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Mail className="w-3.5 h-3.5" />
                  {admin.email}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#130538] border border-[#362168] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#6DF8FB]">
                <Shield className="w-3.5 h-3.5" />
                {admin.role.replace("_", " ")}
              </div>
              <StatusBadge status={admin.status} />
            </div>

            <div className="text-[11px] text-slate-400">
              Account created on {formatDate(admin.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminListPage;
