import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
    },
    headerGradient: {
      paddingBottom: 20,
      paddingHorizontal: 20,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 40,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '500',
      marginLeft: 10,
      color: '#000000',
      fontFamily: 'SF Pro Text',
      textAlign:'center',
      left: 87,
      height: 28,
      width: 154
    },
    inputContainer: {
      marginBottom: 20,
      paddingHorizontal: 20,
    },
    input: {
      borderWidth: 1,
      borderColor: '#223794',
      borderRadius: 5,
      padding: 10,
      marginTop: 5,
      backgroundColor: '#F5F5F5',
    },
    passwordContainer: {
        alignItems: 'center',
        marginTop: 50, 
        position: 'absolute', 
        left: 340,
        paddingRight: 20
    },
    inputLabels:{
        left:-8,
        marginBottom: 10,
        color: '#000000',
        fontWeight: '400',
        fontSize: 14,
        paddingLeft: 10,
        lineHeight:18.76,
        letterSpacing:-0.3,
        fontFamily: 'SF Pro Text',
    },
    button: {
      width: "92%",
      height: 48,
      backgroundColor: "#223794",
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 2,
      left: 20,
      top:10,
    },
  });

  export default styles