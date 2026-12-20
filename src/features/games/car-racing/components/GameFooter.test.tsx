import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GameFooter } from "./GameFooter";

describe("car racing game footer", () => {
  it("uses the supplied diamond image for both balance and last win", () => {
    const { container } = render(<GameFooter balance={1250} lastWin={300} />);
    const diamondIcons = container.querySelectorAll('img[src="/images/diamond.png"]');

    expect(diamondIcons).toHaveLength(2);
    expect(Array.from(diamondIcons).every((icon) => icon.getAttribute("alt") === "")).toBe(true);
  });
});
