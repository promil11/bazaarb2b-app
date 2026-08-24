import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 16,
    marginVertical: 14,
  },
  topCategoriesTitle: {
    marginBottom: 10,
  },
  textStyle: {
    fontWeight: "700",
    fontSize: windowWidth >= 600 ? 20 : 16,
    lineHeight: 22,
    color: "#1E293B",
    fontFamily: "SF Pro Text",
  },
  topCategoriesSlider: {
    marginTop: 4,
  },
  sliderContent: {
    alignItems: "center",
    paddingRight: 16,
  },
  skeletonContainer: {
    flexDirection: "row",
  },
  skeletonItem: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 12,
  },
});

export default styles;