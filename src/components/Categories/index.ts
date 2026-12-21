import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  topCategoriesTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  textStyle: {
    fontWeight: "800",
    fontSize: isTablet ? 20 : 17,
    lineHeight: 22,
    color: "#0F172A",
    fontFamily: "SF Pro Text",
    letterSpacing: -0.2,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#223794",
    fontFamily: "SF Pro Text",
  },
  topCategoriesSlider: {
    marginTop: 2,
  },
  skeletonContainer: {
    flexDirection: "row",
    flexWrap: "nowrap",
    overflow: "hidden",
  },
  skeletonItemWrapper: {
    width: isTablet ? 104 : 84,
    marginRight: 10,
    alignItems: "center",
  },
  skeletonItem: {
    width: "100%",
    height: isTablet ? 88 : 74,
    borderRadius: 18,
  },
  skeletonLabel: {
    marginTop: 6,
    width: "75%",
    height: 10,
    borderRadius: 4,
  },
});

export default styles;