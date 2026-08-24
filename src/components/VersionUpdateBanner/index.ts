import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const styles = StyleSheet.create({
    bannerContainer: {
      position: "absolute",
      height: 90,
      top: 16,
      left: 0,
      right: 0,
      zIndex: 100000,
      padding: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.8,
      shadowRadius: 2,
      elevation: 5,
      alignItems: "center",
    },
    closeButton: {
      position: "absolute",
      right: 10,
      top: 10,
      height: 30, width: 35,
    },
    ropeContainer: {
      position: "absolute",
      top: -80,
      left: "50%",
      transform: [{ translateX: -windowWidth * 0.45 }],
      width: windowWidth * 0.9,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 18,
    },
    rope: {
      width: 5,
      height: 80,
      backgroundColor: "#b5b4b3",
      zIndex: -100,
    },
    content: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      height: 70,
    },
    image: {
      width: 50,
      height: 50,
      borderRadius: 10,
    },
    text: {
      flex: 1,
      fontSize: 16,
      fontWeight: "bold",
      marginHorizontal: 10,
    },
    updateButton: {
      backgroundColor: COLOURS.blue,
      paddingVertical: 5,
      paddingHorizontal: 15,
      borderRadius: 5,
    },
    updateButtonText: {
      fontSize: 14,
      color: "#fff",
      fontWeight: "bold",
    },


    modalOverlayDelete: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContainerDelete: {
      backgroundColor: '#fff',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      paddingBottom: 30,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    modalText: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 10,
      textAlign: 'center',
      color: "#000"
    },
    modalTextAvailable: {
      fontSize: 16,
      fontWeight: "400",
      textAlign: 'center',
      marginBottom: 20,
      color: "#000"
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    modalButton: {
      flex: 1,
      paddingVertical: 10,
      marginHorizontal: 5,
      borderRadius: 10,
      alignItems: 'center',
    },
    confirmButton: {
      backgroundColor: COLOURS.blue,
    },
    cancelButton: {
      backgroundColor: '#89918b',
    },
    buttonText: {
      color: 'white',
      fontWeight: 'bold',
      padding: 5,
      fontSize: 16
    },  
  });

  export default styles