import type { GameAdminOption } from "@/features/games/game.types";
import type { CarLineupRtp } from "@/features/games/game.types";

export const CAR_RACING_KEYS = [
  "BIKE",
  "SUPERCAR",
  "SPORTSCAR",
  "JEEP",
  "FAMILYCAR",
  "TRACTOR",
  "MONSTERTRUCK",
  "TRUCK",
] as const;

export function enabledVehiclesByOrder(options: GameAdminOption[]) {
  return options
    .filter((option) => option.enabled)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.key.localeCompare(b.key));
}

export function previewCarLineups(
  options: GameAdminOption[],
  rotationEnabled: boolean,
  fixedLineup?: string[] | null,
): CarLineupRtp[] {
  const enabled = enabledVehiclesByOrder(options);
  if (enabled.length < 4) return [];

  const byKey = new Map(options.map((option) => [option.key, option]));
  const lineups: string[][] = [];

  if (!rotationEnabled) {
    const chosen =
      Array.isArray(fixedLineup) && fixedLineup.length === 4
        ? fixedLineup
        : enabled.slice(0, 4).map((option) => option.key);
    lineups.push(chosen);
  } else {
    for (let index = 0; index < enabled.length; index += 1) {
      lineups.push(
        Array.from({ length: 4 }, (_, offset) => enabled[(index + offset) % enabled.length].key),
      );
    }
  }

  return lineups.map((lineup) => {
    const vehicles = lineup.map((key) => byKey.get(key)).filter(Boolean) as GameAdminOption[];
    const totalWeight = vehicles.reduce((sum, vehicle) => sum + vehicle.weight, 0);
    const rtp = vehicles.map((vehicle) => {
      const chance = totalWeight > 0 ? vehicle.weight / totalWeight : 0;
      return { key: vehicle.key, rtpPercent: chance * vehicle.multiplier * 100 };
    });
    return {
      lineup,
      rtp,
      maxRtpPercent: Math.max(0, ...rtp.map((item) => item.rtpPercent)),
    };
  });
}

export function previewCarGameRtp(
  options: GameAdminOption[],
  rotationEnabled: boolean,
  fixedLineup?: string[] | null,
) {
  const lineups = previewCarLineups(options, rotationEnabled, fixedLineup);
  return {
    lineups,
    rtpPercent: Math.max(0, ...lineups.map((item) => item.maxRtpPercent)),
  };
}

export function floorPayout(amount: number, multiplier: number) {
  return Math.floor(amount * multiplier);
}
