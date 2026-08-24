import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
    container: {
    },
    dropdown: {
      height: windowWidth >= 600 ? 50 : 30,
      backgroundColor: "white",
      borderColor: 'gray',
      borderWidth: 0.5,
      borderRadius: 8,
      paddingHorizontal: 8,
    },
    icon: {
      marginRight: 5,
    },
    label: {
      position: 'absolute',
      backgroundColor: 'white',
      left: 2,
      top: 8,
      zIndex: 999,
      paddingHorizontal: 7,
      fontSize: 1,
    },
    placeholderStyle: {
      fontSize: windowWidth >= 600 ? 16 : 14,
      color:"#555555"
    },
    selectedTextStyle: {
      fontSize: 16,
    },
    iconStyle: {
      width: 20,
      height: 20,
    },
    inputSearchStyle: {
      height: 40,
      fontSize: 16,
    },
  });

  export default styles