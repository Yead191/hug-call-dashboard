import { describe, expect, it } from "vitest";
import { activeFourVehicleIds } from "./rotation";

describe("HUG RACING vehicle rotation", () => {
  it("keeps four active vehicles and rotates one in each round", () => {
    expect(activeFourVehicleIds(0)).toEqual(["bike", "supercar", "sportscar", "jeep"]);
    expect(activeFourVehicleIds(1)).toEqual(["supercar", "sportscar", "jeep", "familycar"]);
    expect(activeFourVehicleIds(7)).toEqual(["truck", "bike", "supercar", "sportscar"]);
  });
});
