import { PartyRoomRow } from "@/api/partyRoomsAdminApi";

export function formatPartyRoomDuration(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  return hours
    ? `${hours}h ${minutes}m`
    : `${minutes}m ${Math.floor(safeSeconds % 60)}s`;
}

export function formatPartyRoomDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatPartyRoomNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(
    Number.isFinite(value) ? value : 0
  );
}

export function formatPartyRoomEndReason(
  reason: PartyRoomRow["endReason"]
): string {
  switch (reason) {
    case "CREATOR_ENDED":
      return "Host ended";
    case "HOST_DISCONNECTED":
      return "Host disconnected";
    case "ADMIN_ENDED":
      return "Admin ended";
    default:
      return "—";
  }
}
