import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCarRacingSound } from "./useCarRacingSound";

function createAudioParam() {
  return {
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

function createOscillator() {
  return {
    type: "sine",
    frequency: createAudioParam(),
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
    onended: null as (() => void) | null,
  };
}

describe("car racing sound", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("plays distinct engine profiles, raises pitch with race progress, and stops cleanly", () => {
    const oscillators: ReturnType<typeof createOscillator>[] = [];
    const audioContext = {
      currentTime: 1,
      state: "running",
      destination: {},
      createOscillator: vi.fn(() => {
        const oscillator = createOscillator();
        oscillators.push(oscillator);
        return oscillator;
      }),
      createBiquadFilter: vi.fn(() => ({
        type: "lowpass",
        frequency: createAudioParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
      })),
      createGain: vi.fn(() => ({
        gain: createAudioParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
      })),
      close: vi.fn().mockResolvedValue(undefined),
    };
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function AudioContextMock() {
        return audioContext;
      }),
    );

    const { result, unmount } = renderHook(() => useCarRacingSound());
    act(() => {
      result.current.startVehicleMix(["MOTORBIKE", "SPORTS_CAR", "JEEP", "SEDAN"]);
    });

    const engineFrequencies = [0, 1, 2, 3].map(
      (index) => oscillators[index * 2].frequency.setValueAtTime.mock.calls[0][0],
    );
    expect(engineFrequencies).toEqual([118, 86, 58, 64]);
    expect(oscillators).toHaveLength(8);

    act(() => result.current.updateVehicleMix(0.5));
    expect(oscillators[0].frequency.setTargetAtTime).toHaveBeenCalled();

    act(() => result.current.stopVehicleMix());
    expect(oscillators.every((oscillator) => oscillator.stop.mock.calls.length === 1)).toBe(true);

    unmount();
    expect(audioContext.close).toHaveBeenCalledOnce();
  });

  it("does not start vehicle sounds while muted", () => {
    const audioContextConstructor = vi.fn(function AudioContextMock() {
      return {
        currentTime: 0,
        state: "running",
        destination: {},
        createOscillator: vi.fn(),
        close: vi.fn().mockResolvedValue(undefined),
      };
    });
    vi.stubGlobal(
      "AudioContext",
      audioContextConstructor,
    );

    const { result } = renderHook(() => useCarRacingSound());
    act(() => result.current.toggleMuted());
    act(() => result.current.startVehicleMix(["MOTORBIKE"]));

    expect(audioContextConstructor).not.toHaveBeenCalled();
  });
});
