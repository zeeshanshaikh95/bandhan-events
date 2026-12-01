/**
 * The opening curtain is a once-per-session moment, not a gate. Reading the
 * flag here (rather than inside the overlay) lets the hero time its own reveal
 * to the curtains parting on a first visit, and start immediately on repeat
 * views or internal navigation.
 */
export const INTRO_SESSION_KEY = "bandhan:curtain-seen";

export function shouldPlayIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  } catch {
    // Private mode / blocked storage should never stop the site from working.
    return true;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    /* no-op */
  }
}
