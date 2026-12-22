import { Platform } from "react-native";

export const isStandalonePwa = (): boolean => {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return false;
  }
  return Boolean(
    (window.navigator as any)?.standalone ||
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.matchMedia?.("(display-mode: fullscreen)")?.matches,
  );
};

/**
 * Returns bottom padding for bottom-anchored bars:
 * - On regular mobile/desktop browsers, Safari/Chrome already keep the layout
 *   viewport above their browser toolbar, so adding `insets.bottom` again
 *   creates an extra gap at the bottom.
 * - On native iOS/Android and standalone Home Screen PWAs, apply the full
 *   `insets.bottom` so controls clear the home indicator.
 */
export const getBottomBarPadding = (
  insetsBottom: number,
  minPadding: number,
): number => {
  if (Platform.OS === "web" && !isStandalonePwa()) {
    return minPadding;
  }
  return Math.max(insetsBottom, minPadding);
};
