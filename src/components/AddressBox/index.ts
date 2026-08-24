import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8F9FA',
  },
  footerContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    gap: 16,
    width: "100%",
    marginBottom: 100,
  },
  saveButton: {
    backgroundColor: "#223794",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    width: windowWidth * 0.9,
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: "#FFF",
    fontSize: isTablet ? 18 : 16,
    fontWeight: "bold",
    fontFamily: 'SF Pro Text',
  },
  addNewContainer: {
    marginTop: 6,
  },
  addNewText: {
    fontSize: isTablet ? 18 : 14,
    fontWeight: "700",
    color: "#223794",
    textDecorationLine: "none",
    marginBottom: 0,
    fontFamily: 'SF Pro Text',
  },
  button: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect,
    borderRadius: 10,
  },
  
});

export default styles