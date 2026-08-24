import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(15, 23, 42, 0.65)", // Slate dark tint overlay
    },
    dialogBox: {
      width: windowWidth >= 600 ? 400 : windowWidth * 0.88,
      backgroundColor: "#FFFFFF",
      borderRadius: 24,
      paddingVertical: 28,
      paddingHorizontal: 24,
      alignItems: "center",
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
    iconContainer: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: "#EEF2FF", // Soft indigo/blue tint background
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: "#1E293B", // Deep slate text
      marginBottom: 10,
      textAlign: "center",
      fontFamily: "System",
    },
    message: {
      fontSize: 14,
      lineHeight: 20,
      textAlign: "center",
      marginBottom: 24,
      color: "#64748B", // Muted slate text
      fontFamily: "System",
    },
    buttonContainer: {
      flexDirection: "column", // Vertically stacked buttons for better text flow
      width: "100%",  
    },
    button: {
      width: "100%",
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      backgroundColor: COLOURS.blue,
      marginBottom: 10,
    },
    buttonCancel: {
      width: "100%",
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      backgroundColor: "#FFFFFF",
      borderColor: COLOURS.blue,
      borderWidth: 1.5,
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "600",
      fontFamily: "System",
    },
    buttonTextCancel: {
      color: COLOURS.blue,
      fontSize: 14,
      fontWeight: "600",
      fontFamily: "System",
    },
    closeButton: {
      position: "absolute",
      top: 14,
      right: 14,
      zIndex: 10,
      padding: 6,
      borderRadius: 20,
      backgroundColor: "#F1F5F9", // Soft background for close button touch target
    },
  });

  export default styles;
