const SOUND_KEY = "lucky-wheel-sound-enabled";
export const SOUND_EVENT = "lucky-wheel-sound";

export function readSoundEnabled() {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "0";
  } catch {
    return true;
  }
}

export function writeSoundEnabled(enabled: boolean) {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? "1" : "0");
  } catch {
    /* storage may be blocked in the app WebView */
  }
  window.dispatchEvent(new Event(SOUND_EVENT));
}
