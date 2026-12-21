import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 14,
  },
  tabBar: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    position: "relative",
  },
  slidingSlot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
  },
  slidingTopIndicator: {
    width: 34,
    height: 3.5,
    backgroundColor: "#223794",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },
  slidingPillBackdrop: {
    marginTop: 4.5,
    width: 56,
    height: 34,
    borderRadius: 15,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#D6E0FF",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
    paddingBottom: 7,
    position: "relative",
    zIndex: 1,
  },
  tabContentWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconPill: {
    width: 52,
    height: 32,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  haloRing: {
    position: "absolute",
    width: 38,
    height: 30,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#223794",
    backgroundColor: "rgba(34, 55, 148, 0.12)",
  },
  icon: {
    width: isTablet ? 23 : 20,
    height: isTablet ? 23 : 20,
    resizeMode: "contain",
  },
  updateBadgePos: {
    position: "absolute",
    top: 0,
    right: 6,
  },
  labelText: {
    marginTop: 3,
    fontFamily: "SF Pro Text",
    letterSpacing: 0.1,
  },
});

export default styles;
