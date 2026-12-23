export const HUG_RACING_VEHICLE_IDS = [
  "bike",
  "supercar",
  "sportscar",
  "jeep",
  "familycar",
  "tractor",
  "monstertruck",
  "truck",
] as const;

export function activeFourVehicleIds(shuffleCursor: number) {
  return Array.from({ length: 4 }, (_, index) => {
    return HUG_RACING_VEHICLE_IDS[(shuffleCursor + index) % HUG_RACING_VEHICLE_IDS.length];
  });
}
