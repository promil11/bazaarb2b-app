import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    actionMenuContainer: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: '#fff',
      padding: 10,
      borderRadius: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 5,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 5,
    },
    actionText: {
      marginLeft: 5,
      color: '#000',
    },
  });
  
  export default styles;