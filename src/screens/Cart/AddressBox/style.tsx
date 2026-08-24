import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";
import { COLOURS } from "../../../Util/Color";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  headerGradient: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 20,
    height: 33,
  },
  leftArrow: {
    width: windowWidth * 0.28,
    top: 20
  },
  headerText: {
    fontSize: 20,
    fontWeight: "500",
    marginLeft: 16,
    fontFamily: "SF Pro Text",
    lineHeight: 27,
    color: "#000",
    top: 20
  },
  section: {
    marginBottom: 10,
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    shadowColor: COLOURS.blue,
    shadowOffset: { width: 10, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 0.1,
      }
    })
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  addressContainer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addressText: {
    fontSize: isTablet ? 18 : 16,
    color: '#555',
  },
  iconContainer: {
    display: "flex",
    flexDirection: 'row',
    justifyContent: "space-between",
    top: 0,
    width: "10%",
    position: "absolute",
    right: 0
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
    color: "#223794",
    fontWeight: "500",
    lineHeight: 22
  },
  input: {
    width: '100%',
    height: 35,
    borderColor: COLOURS.blue,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  toggleContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#555',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  inputContainer: {
    marginBottom: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: "400",
    marginBottom: 5,
    lineHeight: 18,
    color: "#000000"
  },
  cancelButton: {
    color: "white",
  },
  radioButton: {
    height: isTablet ? 30 : 25,
    width: isTablet ? 30 : 25,
    position: "absolute",
    right: 0,
    top: isTablet ? 10 : 5,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    left: -25
  },
  subHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between"
  },
  headerIconContainer: { 
    flexDirection: "row",
    width: "80%"
  },
  subHeaderIconContainer: {  
    borderRadius: 10,
    marginRight: 18
  },
  subHeaderAddressText: {
    color: "#000",
    fontSize: isTablet ? 20 : 17,
    fontWeight: "500"
  },
  button: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect, // Gray color for the circle
    borderRadius: 100, // Circular effect
  },
});

export default styles