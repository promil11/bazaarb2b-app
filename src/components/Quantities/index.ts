import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
const styles = StyleSheet.create({
  container: {
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center', 
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
  },

  upperButton: {
    height: 28,
    width: 28,
    justifyContent: 'center', 
    alignItems: 'center',
  },

  pressedStyleItem: {
    backgroundColor: COLOURS.touchEffect,
    borderRadius: 100,
  },

  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
input: {
  textAlign: 'center',
  fontSize: 15,
  fontWeight: '700',
  width: "50%",
  color: '#1E293B',
  height: '100%',              
  paddingVertical: 0,          
  includeFontPadding: false,   
  textAlignVertical: 'center', 
  lineHeight: 18,
  fontFamily: 'SF Pro Text',
},
});
export default styles