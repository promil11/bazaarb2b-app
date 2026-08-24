import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  bannerGradient: {
    borderRadius: 20,
    padding: isTablet ? 28 : 22,
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: isTablet ? 11 : 9,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 1,
    fontFamily: "SF Pro Text",
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textSection: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: isTablet ? 20 : 16,
    fontWeight: "800",
    color: "#FFFFFF",
    fontFamily: "SF Pro Text",
    lineHeight: isTablet ? 26 : 22,
    marginBottom: 8,
  },
  description: {
    fontSize: isTablet ? 13 : 11,
    color: "#E0E7FF",
    fontFamily: "SF Pro Text",
    lineHeight: isTablet ? 18 : 15,
    opacity: 0.9,
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: isTablet ? 12 : 10,
    paddingHorizontal: isTablet ? 20 : 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  buttonText: {
    color: "#223794",
    fontSize: isTablet ? 14 : 12,
    fontWeight: "800",
    fontFamily: "SF Pro Text",
    marginRight: 6,
  },
  iconWrapper: {
    marginLeft: 8,
    opacity: 0.15,
    position: "absolute",
    right: -10,
    bottom: -10,
  },
});

export default styles;
