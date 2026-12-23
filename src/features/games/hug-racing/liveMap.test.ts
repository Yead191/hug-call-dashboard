import { describe, expect, it } from "vitest";
import { engineBodyType, hugIdFromKey, interpolatePlanProgress, nextServerClock, optionKeyFromHugId, remainingMs } from "./liveMap";

describe("HUG Racing live mapping", () => {
  it("maps backend keys to bundled hug ids", () => {
    expect(hugIdFromKey("BIKE")).toBe("bike");
    expect(hugIdFromKey("MONSTERTRUCK")).toBe("monstertruck");
    expect(optionKeyFromHugId("jeep")).toBe("JEEP");
  });

  it("keeps monster truck body type compatible with the 3D engine", () => {
    expect(engineBodyType("monstertruck", "monstertruck")).toBe("monster");
    expect(engineBodyType("bike", "bike")).toBe("bike");
  });

  it("interpolates a published race plan", () => {
    const plan = {
      ranking: ["JEEP", "BIKE"],
      checkpoints: [0.5, 1],
      progress: { JEEP: [0.4, 1], BIKE: [0.3, 0.9] },
    };
    expect(interpolatePlanProgress(plan, "JEEP", 0)).toBe(0);
    expect(interpolatePlanProgress(plan, "JEEP", 0.5)).toBe(0.4);
    expect(interpolatePlanProgress(plan, "JEEP", 1)).toBe(1);
  });

  it("keeps the original server offset when the same serverTime is reused", () => {
    const first = nextServerClock("2026-12-23T11:13:25.637Z", null, 0, Date.parse("2026-12-23T11:13:25.637Z"));
    const later = nextServerClock(
      "2026-12-23T11:13:25.637Z",
      first.serverTime,
      first.offsetMs,
      Date.parse("2026-12-23T11:27:21.882Z"),
    );
    expect(later.offsetMs).toBe(0);
    expect(later.serverTime).toBe("2026-12-23T11:13:25.637Z");
  });
});
