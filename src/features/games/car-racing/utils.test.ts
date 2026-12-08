import { describe, expect, it } from "vitest";
import {
  raceTrackVehiclePosition,
  racingVehicleImage,
  selectionVehicleImage,
} from "./utils";

describe("car racing vehicle assets", () => {
  it("uses the supplied selection and racing sprites for each vehicle", () => {
    expect(selectionVehicleImage("SPORTS_CAR")).toBe(
      "/games/car-racing/car-selection/sports_car.png"
    );
    expect(selectionVehicleImage("MOTORBIKE")).toBe(
      "/games/car-racing/car-selection/motorbike.png"
    );
    expect(selectionVehicleImage("JEEP")).toBe(
      "/games/car-racing/car-selection/jeep.png"
    );
    expect(selectionVehicleImage("SEDAN")).toBe(
      "/games/car-racing/car-selection/sedan.png"
    );

    expect(racingVehicleImage("SPORTS_CAR")).toBe(
      "/games/car-racing/while-play/car_rear.png"
    );
    expect(racingVehicleImage("MOTORBIKE")).toBe(
      "/games/car-racing/while-play/bike_rear.png"
    );
    expect(racingVehicleImage("JEEP")).toBe(
      "/games/car-racing/while-play/jeep_rear.png"
    );
    expect(racingVehicleImage("SEDAN")).toBe(
      "/games/car-racing/while-play/sedan_rear.png"
    );
  });

  it("uses the backend image for unknown keys when one is provided", () => {
    expect(selectionVehicleImage("CUSTOM_CAR", "/custom-car.png")).toBe(
      "/custom-car.png"
    );
    expect(racingVehicleImage("CUSTOM_CAR")).toBeUndefined();
  });

  it("keeps cars on the track and converges the outer lanes toward the finish", () => {
    const startLeft = raceTrackVehiclePosition(0, 4, 0);
    const startRight = raceTrackVehiclePosition(3, 4, 0);
    const finishLeft = raceTrackVehiclePosition(0, 4, 1);
    const finishRight = raceTrackVehiclePosition(3, 4, 1);

    expect(finishLeft.left).toBeGreaterThan(startLeft.left);
    expect(finishRight.left).toBeLessThan(startRight.left);
    expect(finishLeft.left).toBeGreaterThan(35);
    expect(finishRight.left).toBeLessThan(65);
    expect(finishRight.left - finishLeft.left).toBeGreaterThan(25);
    expect(finishLeft.bottom).toBeLessThan(60);
    expect(finishLeft.scale).toBeLessThan(1);
    expect(raceTrackVehiclePosition(0, 4, 2).bottom).toBe(finishLeft.bottom);
  });
});
