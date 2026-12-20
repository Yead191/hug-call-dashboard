import { describe, expect, it } from "vitest";
import {
  positionAt,
  raceTrackVehiclePosition,
  racingVehicleImage,
  raceSceneVehicleImage,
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
    expect(raceSceneVehicleImage("SPORTS_CAR")).toBe(
      "/games/car-racing/race-vehicles/sportscar.png"
    );
    expect(raceSceneVehicleImage("MOTORBIKE")).toBe(
      "/games/car-racing/race-vehicles/bike.png"
    );
    expect(raceSceneVehicleImage("JEEP")).toBe(
      "/games/car-racing/race-vehicles/jeep.png"
    );
    expect(raceSceneVehicleImage("SEDAN")).toBe(
      "/games/car-racing/race-vehicles/familycar.png"
    );
    expect(raceSceneVehicleImage("SUPERCAR")).toBe(
      "/games/car-racing/race-vehicles/supercar.png"
    );
    expect(raceSceneVehicleImage("TRACTOR")).toBe(
      "/games/car-racing/race-vehicles/tractor.png"
    );
    expect(raceSceneVehicleImage("MONSTERTRUCK")).toBe(
      "/games/car-racing/race-vehicles/monstertruck.png"
    );
    expect(raceSceneVehicleImage("TRUCK")).toBe(
      "/games/car-racing/race-vehicles/truck.png"
    );
  });

  describe("server race progress", () => {
    it("interpolates checkpoint progress without easing to a stop at each checkpoint", () => {
      const plan = {
        ranking: ["SEDAN"],
        checkpoints: [0.5, 1],
        progress: { SEDAN: [0.5, 1] },
      };

      expect(positionAt(plan, "SEDAN", 0.49)).toBeCloseTo(0.49, 2);
      expect(positionAt(plan, "SEDAN", 0.5)).toBeCloseTo(0.5, 2);
      expect(positionAt(plan, "SEDAN", 0.51)).toBeCloseTo(0.51, 2);
    });
  });

  it("uses the backend image for unknown keys when one is provided", () => {
    expect(selectionVehicleImage("CUSTOM_CAR", "/custom-car.png")).toBe(
      "/custom-car.png"
    );
    expect(racingVehicleImage("CUSTOM_CAR")).toBeUndefined();
    expect(raceSceneVehicleImage("CUSTOM_CAR", "/custom-car.png")).toBe("/custom-car.png");
  });

  it("keeps every car inside its track lane from the start through the finish", () => {
    const startLeft = raceTrackVehiclePosition(0, 4, 0);
    const startRight = raceTrackVehiclePosition(3, 4, 0);
    const finishLeft = raceTrackVehiclePosition(0, 4, 1);
    const finishRight = raceTrackVehiclePosition(3, 4, 1);

    expect(finishLeft.left).toBeGreaterThan(startLeft.left);
    expect(finishRight.left).toBeLessThan(startRight.left);
    expect(startLeft.left).toBeGreaterThan(10);
    expect(startRight.left).toBeLessThan(90);
    expect(finishLeft.left).toBeGreaterThan(25);
    expect(finishRight.left).toBeLessThan(75);
    expect(finishRight.left - finishLeft.left).toBeGreaterThan(30);
    expect(startLeft.bottom).toBeCloseTo(((274 - 248) / 274) * 100);
    expect(finishLeft.bottom).toBeCloseTo(((274 - (74 + 0.12 * 174)) / 274) * 100);
    expect(finishLeft.scale).toBeCloseTo(0.52 + 0.12 * 0.56);
    expect(raceTrackVehiclePosition(0, 4, 2).bottom).toBe(finishLeft.bottom);
  });

  it("keeps the finish position above the racing track and handles a single lane", () => {
    const single = raceTrackVehiclePosition(0, 1, 0.5);
    const finished = raceTrackVehiclePosition(0, 1, 1);

    expect(single.left).toBeCloseTo(50);
    expect(single.bottom).toBeGreaterThan(8);
    expect(single.bottom).toBeLessThan(64);
    expect(finished.left).toBeCloseTo(50);
    expect(finished.bottom).toBeCloseTo(((274 - (74 + 0.12 * 174)) / 274) * 100);
    expect(finished.scale).toBeGreaterThan(0);
  });

  it("bounds all four vehicles to the visible road throughout the race", () => {
    for (const progress of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
      for (let lane = 0; lane < 4; lane += 1) {
        const position = raceTrackVehiclePosition(lane, 4, progress);
        const x = (position.left / 100) * 358;
        const y = 274 * (1 - position.bottom / 100);
        const roadDepth = (y - 74) / 200;
        const roadLeft = 86 + roadDepth * (18 - 86);
        const roadRight = 272 + roadDepth * (340 - 272);
        const halfVehicleWidth = 24 * position.scale;

        expect(x - halfVehicleWidth).toBeGreaterThanOrEqual(roadLeft);
        expect(x + halfVehicleWidth).toBeLessThanOrEqual(roadRight);
        expect(y - 24 * position.scale).toBeGreaterThanOrEqual(74);
        expect(y + 20 * position.scale).toBeLessThanOrEqual(274);
        expect(position.scale).toBeGreaterThanOrEqual(0.58);
        expect(position.scale).toBeLessThanOrEqual(1.08);
      }
    }
  });
});
