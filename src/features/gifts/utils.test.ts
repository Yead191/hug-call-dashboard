import { describe, expect, it } from "vitest";
import { APP_CONFIG } from "@/config/app.config";
import { getGiftAssetUrl, getGiftFieldErrors } from "./utils";

describe("gift management utilities", () => {
  it("maps backend field paths to gift form fields", () => {
    const fieldErrors = getGiftFieldErrors({
      status: 409,
      data: {
        success: false,
        message: "Validation failed",
        errors: [
          { path: ["body", "name"], message: "Name already exists" },
          { path: ["body", "sortOrder"], message: "Slot is already used" },
        ],
      },
    });

    expect(fieldErrors).toEqual({
      name: "Name already exists",
      sortOrder: "Slot is already used",
    });
  });

  it("resolves relative gift assets against the API host", () => {
    const apiHost = APP_CONFIG.apiUrl.replace(/\/api\/v1\/?$/i, "").replace(/\/$/, "");

    expect(getGiftAssetUrl("/gift-emoji/rose.png")).toBe(`${apiHost}/gift-emoji/rose.png`);
    expect(getGiftAssetUrl("https://cdn.example.com/rose.png")).toBe(
      "https://cdn.example.com/rose.png"
    );
  });
});
