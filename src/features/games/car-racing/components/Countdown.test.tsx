import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Countdown } from "./Countdown";

describe("car racing betting countdown", () => {
  it("uses the urgent color during the final ten seconds and critical color for the final three", () => {
    const { rerender, getByText } = render(<Countdown seconds={11} />);
    expect(getByText("11")).toHaveClass("text-white");

    rerender(<Countdown seconds={10} />);
    expect(getByText("10")).toHaveClass("text-amber-200");

    rerender(<Countdown seconds={3} />);
    expect(getByText("3")).toHaveClass("text-rose-300");
  });
});
