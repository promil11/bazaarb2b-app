import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";


const styles = StyleSheet.create({
  drawerContainer: { flex: 1, flexDirection: "row" },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 65,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    zIndex: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  headerButton: { fontSize: windowWidth >= 600 ? 17 : 14, color: COLOURS.blue, fontWeight: '700' },
  leftContainer: {
    flex: 1,
    minWidth: 48,
    backgroundColor: "#F8FAFC",
    padding: 10,
    paddingTop: 50,
    borderRightColor: "#E2E8F0",
    borderRightWidth: 1,
    marginTop: 15
  },
  rightContainer: {
    flex: 2.4,
    backgroundColor: "#fff",
    top: 50,
    marginTop: 15
  },
  bottomRightIconContainer: {
    position: 'absolute',
    top: -5,
    right: -5
  },
  bottomRightIcon: {
    width: 25,
    height: 25,
  },
  item: {
    fontSize: 14,
    marginVertical: 6,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  itemText: {
    fontSize: windowWidth >= 600 ? 17 : 14,
    marginLeft: 0,
    color: "#64748B",
    fontWeight: "600",
    fontFamily: "SF Pro Text",
  },
  activeItem: {
    backgroundColor: "rgba(34, 55, 148, 0.08)",
    marginLeft: 0,
    borderRadius: 8,
  },
  activeItemView: {
    marginRight: 0,
    marginLeft: 0,
    backgroundColor: "transparent",
  },
  activeItemText: {
    fontSize: windowWidth >= 600 ? 17 : 14,
    color: "#223794",
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    marginHorizontal: 16,
  },
  checkbox: {
    width: 20,  // Ensure the checkbox has a width
    height: 20, // Ensure the checkbox has a height
  },
  checkboxLabel: {
    fontSize: 15,
    marginLeft: 10,
    color: "#1E293B",
    fontWeight: "600",
    fontFamily: "SF Pro Text",
  },
  contentText: { fontSize: 24, fontWeight: "bold" },
  footer: {
    position: "absolute",
    display: "flex",
    flexDirection: "row",
    bottom: 0,
    left: 0,
    right: 0,
    height: 65,
    backgroundColor: "#fff",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 1,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  footerButton: { fontSize: 16, fontWeight: "bold", color: "#007bff" },
  scrollViewContent: {
    flexGrow: 1,
  },
});

export default styles