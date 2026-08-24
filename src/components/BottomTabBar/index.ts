import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  tabBar: {
    flexDirection: "row",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 12,
    paddingBottom: 8,
    position: "relative",
  },
  activeTab: {},
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: 24,
    height: 3,
    backgroundColor: '#223794',
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  icon: {
    width: isTablet ? 28 : 22,
    height: isTablet ? 28 : 22,
    resizeMode: "contain",
  },
});

export default styles;

