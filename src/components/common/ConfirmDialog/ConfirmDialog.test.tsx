import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/dom";
import { render } from "@testing-library/react";
import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog Component", () => {
  it("renders title, description and triggers confirmation callback", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Approve Settlement?"
        description="This will credit the agency payout."
        confirmLabel="Approve"
      />
    );

    expect(screen.getByText("Approve Settlement?")).toBeInTheDocument();
    expect(screen.getByText("This will credit the agency payout.")).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: /approve/i });
    fireEvent.click(confirmBtn);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button is clicked", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={onConfirm}
        title="Reject Item?"
        description="Are you sure?"
        cancelLabel="Discard"
      />
    );

    const cancelBtn = screen.getByRole("button", { name: /discard/i });
    fireEvent.click(cancelBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
