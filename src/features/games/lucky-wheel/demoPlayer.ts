const DEMO_PLAYER_KEY = "lucky-wheel-demo-player";
export const DEMO_PLAYER_EVENT = "lucky-wheel-demo-player";
export const DEMO_PLAYING_MAX = 179;
export const DEMO_PLAYING_MIN = 30;

export function readDemoPlayerEnabled() {
  try {
    return window.localStorage.getItem(DEMO_PLAYER_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeDemoPlayerEnabled(enabled: boolean) {
  try {
    window.localStorage.setItem(DEMO_PLAYER_KEY, enabled ? "1" : "0");
  } catch {
    /* storage may be blocked in the app WebView */
  }
  window.dispatchEvent(new Event(DEMO_PLAYER_EVENT));
}

export function nextDemoPlayingCount(current: number, direction: 1 | -1) {
  const step = 1 + Math.floor(Math.random() * 4);
  let next = current + direction * step;
  let nextDirection = direction;
  if (next <= DEMO_PLAYING_MIN) {
    next = DEMO_PLAYING_MIN;
    nextDirection = 1;
  } else if (next >= DEMO_PLAYING_MAX) {
    next = DEMO_PLAYING_MAX;
    nextDirection = -1;
  }
  return { count: next, direction: nextDirection };
}
