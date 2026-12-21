import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

export const styles = StyleSheet.create({
  gradientRoot: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  orbTopRight: {
    position: "absolute",
    top: -110,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(59, 91, 219, 0.10)",
  },
  orbBottomLeft: {
    position: "absolute",
    bottom: -120,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(34, 55, 148, 0.08)",
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: 420,
  },
  heroCluster: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 26,
  },
  outerHalo: {
    position: "absolute",
    width: 244,
    height: 154,
    borderRadius: 42,
    backgroundColor: "rgba(34, 55, 148, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(199, 210, 254, 0.7)",
  },
  outerHaloTablet: {
    width: 296,
    height: 184,
    borderRadius: 48,
  },
  logoCard: {
    width: 220,
    height: 128,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#1E2F8A",
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.14,
        shadowRadius: 28,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: "0 18px 40px rgba(30, 47, 138, 0.14)",
      } as any,
    }),
  },
  logoCardTablet: {
    width: 270,
    height: 154,
    borderRadius: 34,
  },
  logoFrame: {
    width: 174,
    height: 62,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  logoFrameTablet: {
    width: 214,
    height: 76,
  },
  logo: {
    width: 174,
    height: 174,
  },
  logoTablet: {
    width: 214,
    height: 214,
  },
  brandTextWrap: {
    alignItems: "center",
    marginBottom: 28,
  },
  b2bPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 12,
  },
  b2bDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#223794",
  },
  b2bPillText: {
    fontSize: isTablet ? 12 : 11,
    fontWeight: "800",
    color: "#223794",
    letterSpacing: 1.1,
  },
  taglineText: {
    fontSize: isTablet ? 16 : 14.5,
    fontWeight: "600",
    color: "#475569",
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 12,
  },
  loaderSection: {
    width: "100%",
    alignItems: "center",
  },
  progressTrack: {
    width: 200,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
    marginBottom: 10,
  },
  progressRunner: {
    width: 96,
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressGradient: {
    width: "100%",
    height: "100%",
  },
  loadingHint: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#64748B",
    letterSpacing: 0.2,
  },
  versionContainer: {
    paddingBottom: Platform.OS === "ios" ? 18 : 28,
    alignItems: "center",
  },
  versionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 1,
      },
      web: {
        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
      } as any,
    }),
  },
  versionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  versionDivider: {
    width: 1,
    height: 12,
    backgroundColor: "#CBD5E1",
  },
  versionValue: {
    fontSize: 12,
    fontWeight: "800",
    color: "#223794",
  },
});

export default styles;
