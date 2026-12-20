import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { GameOption } from "../types";
import { RaceTrack } from "./RaceTrack";

describe("car racing track sprites", () => {
  it("uses the existing rear-view vehicle assets during the race", () => {
    const options: GameOption[] = [
      { key: "SPORTS_CAR", name: "Sports Car", multiplier: 4, probability: 25 },
      { key: "MOTORBIKE", name: "Motorbike", multiplier: 4, probability: 25 },
      { key: "JEEP", name: "Jeep", multiplier: 4, probability: 25 },
      { key: "SEDAN", name: "Sedan", multiplier: 4, probability: 25 },
    ];
    const { container } = render(<RaceTrack options={options} plan={null} t={0.5} />);
    const sprites = Array.from(container.querySelectorAll("image"), (image) =>
      image.getAttribute("href")
    );

    expect(sprites).toEqual([
      "/games/car-racing/while-play/bike_rear.png",
      "/games/car-racing/while-play/car_rear.png",
      "/games/car-racing/while-play/jeep_rear.png",
      "/games/car-racing/while-play/sedan_rear.png",
    ]);
  });
});
