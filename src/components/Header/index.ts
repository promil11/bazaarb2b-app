import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  mainContainer: {
    width: windowWidth,
    top: 0,
    height: 50,
    backgroundColor: '#fff',

  },
    headerContainer: {
      flex: 1, 
      height: 50,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 16,
    },
    logo: {
      width: windowWidth*0.22,
      height: 60,
      resizeMode: 'contain',
    },
    title: {
      fontSize: 18,
      fontWeight: 'bold',
    },
    iconContainer: {
      
    },
    icon: {
      marginLeft: 15,
    },
  });

  export default styles