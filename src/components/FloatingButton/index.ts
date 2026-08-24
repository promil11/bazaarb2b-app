import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";

const styles = StyleSheet.create({
    floatingButton: {
      position: 'absolute',
      zIndex: 1000,
      backgroundColor: COLOURS.blue,
      padding: 10,
      borderRadius: 30,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 5,
    },
  });

  export default styles