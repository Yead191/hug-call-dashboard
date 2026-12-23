const SOUND_KEY = "hug-racing-sound-enabled";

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
}
