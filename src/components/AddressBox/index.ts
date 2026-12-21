import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 36,
  },
  footerContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 28,
    gap: 12,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#223794",
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: isTablet ? 16 : 15,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
  addNewContainer: {
    width: "100%",
    height: 46,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  addNewText: {
    fontSize: isTablet ? 15 : 14,
    fontWeight: "700",
    color: "#223794",
    fontFamily: "SF Pro Text",
  },
  button: {
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect,
    borderRadius: 12,
  },
});

export default styles;
