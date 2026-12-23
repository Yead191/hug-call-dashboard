import { describe, expect, it } from "vitest";
import { floorPayout, previewCarGameRtp, previewCarLineups } from "./carRacingMath";
import type { GameAdminOption } from "@/features/games/game.types";

function vehicle(key: string, sortOrder: number, extras: Partial<GameAdminOption> = {}): GameAdminOption {
  return {
    key,
    name: key,
    multiplier: 3.5,
    weight: 200,
    enabled: true,
    sortOrder,
    ...extras,
  };
}

const catalog = [
  vehicle("BIKE", 0, { multiplier: 3.7, weight: 270 }),
  vehicle("SUPERCAR", 1, { multiplier: 2.82, weight: 355 }),
  vehicle("SPORTSCAR", 2, { multiplier: 2.66, weight: 376 }),
  vehicle("JEEP", 3, { multiplier: 2.32, weight: 431 }),
  vehicle("FAMILYCAR", 4),
  vehicle("TRACTOR", 5, { enabled: false }),
  vehicle("MONSTERTRUCK", 6),
  vehicle("TRUCK", 7),
];

describe("Car Racing lineup RTP", () => {
  it("builds one rolling lineup per enabled vehicle when rotation is on", () => {
    const lineups = previewCarLineups(catalog, true, null);
    expect(lineups).toHaveLength(7);
    expect(lineups[0].lineup).toEqual(["BIKE", "SUPERCAR", "SPORTSCAR", "JEEP"]);
    expect(lineups[6].lineup).toEqual(["TRUCK", "BIKE", "SUPERCAR", "SPORTSCAR"]);
  });

  it("uses the fixed lineup when rotation is off", () => {
    const lineups = previewCarLineups(catalog, false, ["BIKE", "JEEP", "FAMILYCAR", "TRUCK"]);
    expect(lineups).toHaveLength(1);
    expect(lineups[0].lineup).toEqual(["BIKE", "JEEP", "FAMILYCAR", "TRUCK"]);
  });

  it("reports the highest lineup RTP as game RTP", () => {
    const preview = previewCarGameRtp(catalog, true, null);
    expect(preview.rtpPercent).toBeGreaterThan(0);
    expect(preview.lineups.every((lineup) => lineup.maxRtpPercent <= preview.rtpPercent + 1e-9)).toBe(true);
  });

  it("floors payouts", () => {
    expect(floorPayout(2000, 2.8)).toBe(5600);
    expect(floorPayout(100, 3.7)).toBe(370);
    expect(floorPayout(150, 2.33)).toBe(349);
  });
});
