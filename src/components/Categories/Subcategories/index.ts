import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  tileWrapper: {
    width: "100%",
    alignItems: "center",
  },
  iconContainer: {
    width: "100%",
    height: isTablet ? 88 : 74,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 7,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(34, 55, 148, 0.06)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1,
  },
  selectedIconContainer: {
    borderColor: "#223794",
    borderWidth: 2,
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  iconImage: {
    width: isTablet ? 48 : 38,
    height: isTablet ? 48 : 38,
  },
  text: {
    fontSize: isTablet ? 13 : 11,
    fontWeight: "600",
    lineHeight: isTablet ? 16 : 14,
    fontFamily: "SF Pro Text",
    color: "#334155",
    textAlign: "center",
    paddingHorizontal: 2,
  },
  selectedText: {
    color: "#223794",
    fontWeight: "800",
  },
});

export default styles;