import { Platform, StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginVertical: 3,
    },
    label: {
        fontSize: isTablet ? 17 : 13,
        color: '#5d5e5d',
    },
    switch: {
      ...Platform.select({
        ios: {
          transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }],
        },
        android: {
          transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
        },
      })
    }
  });
  
  export default styles;