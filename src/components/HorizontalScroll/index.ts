import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  horizontalScrollContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingRight: 4,
    paddingVertical: 2,
  },
  scrollItem: {
    marginRight: 10,
  },
  category: {
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  pressedStyle: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  viewAllTile: {
    width: "100%",
    alignItems: "center",
  },
  viewAllIconBox: {
    width: "100%",
    height: isTablet ? 88 : 74,
    borderRadius: 18,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 7,
  },
  viewAllLabel: {
    fontSize: isTablet ? 13 : 11,
    fontWeight: "700",
    lineHeight: isTablet ? 16 : 14,
    fontFamily: "SF Pro Text",
    color: "#223794",
    textAlign: "center",
    paddingHorizontal: 2,
  },
});

export default styles;
