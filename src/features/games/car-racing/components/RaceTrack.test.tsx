import { render, waitFor } from "@testing-library/react";
import { Box3, Mesh, PlaneGeometry } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameOption } from "../types";
import { RaceTrack } from "./RaceTrack";
import { createScene } from "./RaceTrackScene";

describe("car racing track", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses supplied rear-view assets and keeps bet markers tied to the player's options", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const options: GameOption[] = [
      { key: "SPORTS_CAR", name: "Sports Car", multiplier: 4, probability: 25 },
      { key: "MOTORBIKE", name: "Motorbike", multiplier: 4, probability: 25 },
      { key: "JEEP", name: "Jeep", multiplier: 4, probability: 25 },
      { key: "SEDAN", name: "Sedan", multiplier: 4, probability: 25 },
    ];
    const plan = {
      ranking: ["SPORTS_CAR", "MOTORBIKE", "JEEP", "SEDAN"],
      checkpoints: [0.5, 1],
      progress: {
        SPORTS_CAR: [0.5, 1],
        MOTORBIKE: [0.5, 1],
        JEEP: [0.5, 1],
        SEDAN: [0.5, 1],
      },
    };
    const { container, rerender } = render(
      <RaceTrack options={options} plan={plan} t={0} myOptions={["JEEP"]} />
    );

    await waitFor(() => {
      expect(Array.from(container.querySelectorAll("img"), (image) => image.getAttribute("src"))).toEqual([
        "/games/car-racing/while-play/bike_rear.png",
        "/games/car-racing/while-play/car_rear.png",
        "/games/car-racing/while-play/jeep_rear.png",
        "/games/car-racing/while-play/sedan_rear.png",
      ]);
    });
    expect(container.querySelectorAll('[data-testid="bet-marker"]')).toHaveLength(1);

    for (const raceTime of [0, 0.5, 1]) {
      rerender(
        <RaceTrack options={options} plan={plan} t={raceTime} myOptions={["JEEP"]} />
      );
      const positions = Array.from(container.querySelectorAll("img"), (image) =>
        Number.parseFloat(image.style.top)
      );
      expect(positions.every((position) => position >= 2 && position <= 78)).toBe(true);
    }

    rerender(
      <RaceTrack options={options} plan={plan} t={1} winner="JEEP" myOptions={["JEEP"]} />
    );
    expect(container.querySelectorAll("img")).toHaveLength(3);
    expect(container.querySelectorAll('[data-testid="bet-marker"]')).toHaveLength(0);
  });

  it("shows a selection marker only on the selected vehicle when there is no placed bet", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const options: GameOption[] = [
      { key: "SPORTS_CAR", name: "Sports Car", multiplier: 4, probability: 25 },
      { key: "MOTORBIKE", name: "Motorbike", multiplier: 4, probability: 25 },
      { key: "JEEP", name: "Jeep", multiplier: 4, probability: 25 },
      { key: "SEDAN", name: "Sedan", multiplier: 4, probability: 25 },
    ];
    const { container, rerender } = render(
      <RaceTrack options={options} plan={null} t={0.5} selectedOption="SEDAN" />,
    );

    await waitFor(() => {
      expect(container.querySelectorAll('[data-testid="selected-vehicle-marker"]')).toHaveLength(1);
    });
    expect(container.querySelector('[data-testid="selected-vehicle-marker"]')?.parentElement?.textContent).toContain(
      "Sedan",
    );
    expect(container.querySelectorAll('[data-testid="bet-marker"]')).toHaveLength(0);

    rerender(<RaceTrack options={options} plan={null} t={0.5} selectedOption={null} />);
    expect(container.querySelectorAll('[data-testid="selected-vehicle-marker"]')).toHaveLength(0);
  });

  it("fits four vehicles into four centered lanes within the road edges", () => {
    const options: GameOption[] = [
      { key: "SPORTS_CAR", name: "Sports Car", multiplier: 4, probability: 25 },
      { key: "MOTORBIKE", name: "Motorbike", multiplier: 4, probability: 25 },
      { key: "JEEP", name: "Jeep", multiplier: 4, probability: 25 },
      { key: "SEDAN", name: "Sedan", multiplier: 4, probability: 25 },
    ];
    const { scene, markers, racers } = createScene(options);

    expect(racers).toHaveLength(4);
    const dividerPositions = Array.from(new Set(markers.children.map((marker) => marker.position.x))).sort(
      (a, b) => a - b,
    );
    expect(dividerPositions).toHaveLength(3);

    const road = scene.children.find(
      (child) =>
        child instanceof Mesh &&
        child.geometry instanceof PlaneGeometry &&
        child.geometry.parameters.height === 54,
    );
    if (!(road instanceof Mesh) || !(road.geometry instanceof PlaneGeometry)) {
      throw new Error("Unable to find the racing road geometry.");
    }

    const halfRoadWidth = road.geometry.parameters.width / 2;
    const laneBoundaries = [-halfRoadWidth, ...dividerPositions, halfRoadWidth];
    racers.forEach((racer, index) => {
      const laneCenter = (laneBoundaries[index] + laneBoundaries[index + 1]) / 2;
      expect(racer.vehicle.position.x).toBeCloseTo(laneCenter);

      const vehicleBounds = new Box3().setFromObject(racer.vehicle);
      expect(vehicleBounds.min.x).toBeGreaterThan(-halfRoadWidth);
      expect(vehicleBounds.max.x).toBeLessThan(halfRoadWidth);
    });
  });
});
