import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameOption } from "../types";
import { RaceTrack } from "./RaceTrack";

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
});
