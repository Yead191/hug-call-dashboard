import { describe, expect, it } from "vitest";
import { previewGameRtp } from "./gameConfigMath";

describe("previewGameRtp", () => {
  it("adds each wheel segment's return and permits zero-multiplier segments", () => {
    const preview = previewGameRtp([
      { key: "X1", multiplier: 1, weight: 90, enabled: true },
      { key: "TRY_AGAIN", multiplier: 0, weight: 10, enabled: true },
      { key: "RETIRED", multiplier: 50, weight: 100, enabled: false },
    ], "WHEEL");

    expect(preview.rows.get("TRY_AGAIN")).toEqual({ chance: 10, rtp: 0 });
    expect(preview.gameRtp).toBe(90);
    expect(preview.tooHigh.size).toBe(0);
  });

  it("uses the highest option RTP for pick games and flags only the options over 100%", () => {
    const preview = previewGameRtp([
      { key: "SAFE", multiplier: 1.5, weight: 60, enabled: true },
      { key: "RISKY", multiplier: 3, weight: 40, enabled: true },
    ], "PICK");

    expect(preview.rows.get("SAFE")?.rtp).toBe(90);
    expect(preview.gameRtp).toBe(120);
    expect([...preview.tooHigh]).toEqual(["RISKY"]);
  });
});
