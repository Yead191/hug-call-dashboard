import { describe, expect, it } from "vitest";
import { SupportTicket } from "@/api/supportApi";
import { getSupportTicketActions } from "./utils";

const ticket: SupportTicket = {
  _id: "ticket-1",
  ticketNo: "TK-1",
  user: { _id: "user-1", name: "Customer", email: "customer@example.com" },
  email: "customer@example.com",
  subject: "Payment issue",
  description: "Payment is missing",
  attachments: [],
  status: "PENDING",
  assignedTo: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
};

describe("support ticket action permissions", () => {
  it("allows a sub-admin to work only on tickets assigned to them", () => {
    expect(
      getSupportTicketActions(ticket, { id: "sub-1", role: "SUB_ADMIN" })
    ).toEqual({
      canAssign: false,
      canStart: false,
      canResolve: false,
      canNote: false,
    });

    expect(
      getSupportTicketActions(
        { ...ticket, assignedTo: { _id: "sub-1", name: "Support Admin", role: "SUB_ADMIN" } },
        { id: "sub-1", role: "SUB_ADMIN" }
      )
    ).toEqual({
      canAssign: false,
      canStart: true,
      canResolve: true,
      canNote: true,
    });
  });

  it("lets a super admin assign any open ticket, but never changes a resolved ticket", () => {
    expect(
      getSupportTicketActions(ticket, { id: "super-1", role: "SUPER_ADMIN" })
    ).toEqual({
      canAssign: true,
      canStart: true,
      canResolve: true,
      canNote: true,
    });

    expect(
      getSupportTicketActions({ ...ticket, status: "RESOLVED" }, { id: "super-1", role: "SUPER_ADMIN" })
    ).toEqual({
      canAssign: false,
      canStart: false,
      canResolve: false,
      canNote: false,
    });
  });

  it("allows an explicitly page-granted admin to work across support tickets", () => {
    expect(
      getSupportTicketActions(ticket, {
        id: "admin-1",
        role: "ADMIN",
        canManageAllTickets: true,
      })
    ).toEqual({
      canAssign: true,
      canStart: true,
      canResolve: true,
      canNote: true,
    });
  });
});
