import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";
import { COLOURS } from "../../../Util/Color";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
  },
  footerContainer: {
    flexDirection: "column", // Stack the items vertically by default
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 16,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#1F3F88", // Example primary color
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: windowWidth * 0.8, // Make button responsive (80% of screen width)
  },
  buttonText: {
    color: "#FFF",
    fontSize: isTablet ? 18 : 16,
    fontWeight: "bold",
  },
  addNewContainer: {
    marginTop: 10,
  },
  addNewText: {
    fontSize: isTablet ? 18 : 14,
    fontWeight: "600",
    color: "#1F3F88",
    textDecorationLine: "underline",
    marginBottom: 0
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '90%',
    height: "90%",
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  button: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect, // Gray color for the circle
    borderRadius: 10, // Circular effect
  },
});

export default styles