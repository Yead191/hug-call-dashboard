import { render } from "@testing-library/react";
import { screen } from "@testing-library/dom";
import { describe, expect, it } from "vitest";
import type { GameOption } from "../types";
import { ResultOverlay } from "./ResultOverlay";

describe("car racing winner screen", () => {
  it("uses the selection vehicle image and shows the winning vehicle summary", () => {
    const winner: GameOption = {
      key: "SEDAN",
      name: "Sedan",
      multiplier: 4,
      probability: 25,
    };

    render(<ResultOverlay winner={winner} didBet={false} />);

    expect(screen.getByRole("img", { name: "Sedan" }).getAttribute("src")).toBe(
      "/games/car-racing/car-selection/sedan.png"
    );
    expect(screen.getByText("Winning Vehicle")).toBeInTheDocument();
    expect(screen.getByText("4×")).toBeInTheDocument();
  });

  it("shows the won multiplier, payout, and net win", () => {
    const winner: GameOption = {
      key: "SEDAN",
      name: "Sedan",
      multiplier: 4,
      probability: 25,
    };

    render(
      <ResultOverlay
        winner={winner}
        didBet
        settled={{
          roundId: "round-1",
          won: true,
          totalBet: 500,
          payout: 2000,
          balance: 5000,
        }}
      />
    );

    expect(screen.getByText("YOU WON")).toBeInTheDocument();
    expect(screen.getByText("4×")).toBeInTheDocument();
    expect(screen.getByText("+2,000")).toBeInTheDocument();
    expect(screen.getByText(/Net win \+1,500/)).toBeInTheDocument();
  });

  it("shows a clear loss state without presenting it as a multiplier win", () => {
    const winner: GameOption = {
      key: "SEDAN",
      name: "Sedan",
      multiplier: 4,
      probability: 25,
    };

    render(
      <ResultOverlay
        winner={winner}
        didBet
        settled={{
          roundId: "round-2",
          won: false,
          totalBet: 500,
          payout: 0,
          balance: 4500,
        }}
      />
    );

    expect(screen.getByText("NO WIN THIS ROUND")).toBeInTheDocument();
    expect(screen.getByText("4×")).toBeInTheDocument();
    expect(screen.getByText("Better luck next time · Bet 500 ◆")).toBeInTheDocument();
  });
});
