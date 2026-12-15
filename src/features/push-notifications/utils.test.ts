import { describe, expect, it } from "vitest";
import { getPushCreatorDetails } from "./utils";

describe("push campaign creator display", () => {
  it("formats a populated creator object without rendering the object itself", () => {
    expect(
      getPushCreatorDetails({
        _id: "6b069ed9fbc5f4a6eb33789e",
        name: "Super Admin",
        email: "admin@gmail.com",
        profile: "/image.png",
      })
    ).toEqual({ name: "Super Admin", email: "admin@gmail.com" });
  });

  it("continues supporting legacy creator IDs", () => {
    expect(getPushCreatorDetails("admin-123")).toEqual({
      name: "admin-123",
      email: undefined,
    });
  });
});
