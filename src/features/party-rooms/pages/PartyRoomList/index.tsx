import React, { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTablePagination } from "@/components/common/DataTablePagination";
import { getPartyRooms, getPartyRoomOverallStats, closePartyRoom } from "../../mock/mockPartyRooms";
import {
  PartyRoomEntity,
  PartyRoomFilterState,
  PartyRoomTab,
  PartyRoomColumnVisibility,
} from "../../types/partyRoom.types";
import {
  PartyRoomStatsCards,
  PartyRoomFilterBar,
  PartyRoomTable,
  CloseRoomModal,
} from "./components";

export const PartyRoomListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState<PartyRoomEntity[]>(() => getPartyRooms());

  // Filters synced to URL searchParams
  const filter: PartyRoomFilterState = useMemo(() => {
    return {
      search: searchParams.get("search") || "",
      tab: (searchParams.get("tab") as PartyRoomTab) || "ALL",
      category: searchParams.get("category") || "ALL",
      privacy: searchParams.get("privacy") || "ALL",
      status: searchParams.get("status") || "ALL",
      sortBy: (searchParams.get("sortBy") as PartyRoomFilterState["sortBy"]) || "participants",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
      page: Number(searchParams.get("page")) || 1,
      pageSize: 10,
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<PartyRoomFilterState>) => {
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

  // Column Visibility: Laptop screen friendly
  const [columnVisibility, setColumnVisibility] = useState<PartyRoomColumnVisibility>({
    room: true,
    host: true,
    participants: true,
    diamonds: true,
    privacy: true,
    status: true,
    actions: true,
  });

  const toggleColumn = (col: keyof PartyRoomColumnVisibility) => {
    setColumnVisibility((prev) => ({ ...prev, [col]: !prev[col] }));
  };

  // Close room modal
  const [roomToClose, setRoomToClose] = useState<PartyRoomEntity | null>(null);

  // Overall KPI stats
  const overallStats = useMemo(() => getPartyRoomOverallStats(), []);

  // Filtered & Paginated Rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (filter.tab === "LIVE" && r.status !== "LIVE") return false;
      if (filter.tab === "REPORTED" && r.status !== "REPORTED" && r.reports.length === 0)
        return false;
      if (filter.tab === "ENDED" && r.status !== "ENDED") return false;
      if (filter.tab === "TERMINATED" && r.status !== "TERMINATED") return false;

      if (filter.category !== "ALL" && r.category !== filter.category) return false;
      if (filter.privacy !== "ALL" && r.privacy !== filter.privacy) return false;

      if (filter.search.trim()) {
        const q = filter.search.toLowerCase();
        const match =
          r.title.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.host.name.toLowerCase().includes(q) ||
          r.host.username.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [rooms, filter]);

  // Pagination slice
  const paginatedRooms = useMemo(() => {
    const start = (filter.page - 1) * filter.pageSize;
    return filteredRooms.slice(start, start + filter.pageSize);
  }, [filteredRooms, filter.page, filter.pageSize]);

  const handleCloseRoomConfirm = (roomId: string, reason: string, note?: string) => {
    try {
      const updated = closePartyRoom(roomId, reason, note);
      setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success(`Party Room ${roomId} has been forcibly closed.`);
    } catch {
      toast.error("Failed to close party room.");
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Room ID",
      "Title",
      "Category",
      "Privacy",
      "Host Name",
      "Host Username",
      "Occupied Seats",
      "Total Seats",
      "Audience Count",
      "Diamonds Received",
      "Status",
    ];
    const rows = filteredRooms.map((r) => [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      r.category,
      r.privacy,
      `"${r.host.name}"`,
      r.host.username,
      r.occupiedSeats,
      r.totalSeats,
      r.statistics.currentAudienceCount,
      r.statistics.diamondsReceived,
      r.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `party_rooms_export_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Party rooms exported as CSV!");
  };

  const handleRefresh = () => {
    setRooms(getPartyRooms());
    toast.success("Party rooms list refreshed.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Party Rooms Management"
        description="Monitor multi-seat voice stages, mic occupancy, live gifting, audience telemetry, and real-time audio moderation."
      />

      {/* KPI Stats Strip matching Screenshot 1 */}
      <PartyRoomStatsCards
        stats={overallStats}
        selectedTab={filter.tab}
        onSelectTab={(tab) => updateFilters({ tab, page: 1 })}
      />

      {/* Filter Bar with Tabs, Search, Category, Privacy, Columns & CSV */}
      <PartyRoomFilterBar
        filter={filter}
        columnVisibility={columnVisibility}
        onFilterChange={updateFilters}
        onToggleColumn={toggleColumn}
        onExportCsv={handleExportCsv}
        onRefresh={handleRefresh}
        totalCount={filteredRooms.length}
      />

      {/* Room Table matching Screenshot 1 */}
      <PartyRoomTable
        rooms={paginatedRooms}
        columnVisibility={columnVisibility}
        onCloseRoom={(r) => setRoomToClose(r)}
      />

      {/* Pagination */}
      {filteredRooms.length > filter.pageSize && (
        <DataTablePagination
          meta={{
            page: filter.page,
            limit: filter.pageSize,
            total: filteredRooms.length,
            totalPages: Math.ceil(filteredRooms.length / filter.pageSize),
          }}
          onPageChange={(p) => updateFilters({ page: p })}
          onLimitChange={(lim) => updateFilters({ pageSize: lim, page: 1 })}
        />
      )}

      {/* Force Close Modal */}
      <CloseRoomModal
        room={roomToClose}
        isOpen={Boolean(roomToClose)}
        onClose={() => setRoomToClose(null)}
        onConfirm={handleCloseRoomConfirm}
      />
    </div>
  );
};

export default PartyRoomListPage;
