import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
const styles = StyleSheet.create({
  container: {
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },

  upperButton: {
    height: 26,
    width: 26,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  pressedStyleItem: {
    backgroundColor: '#DBEAFE',
    borderRadius: 8,
  },

  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    width: "48%",
    color: '#0F172A',
    height: '100%',
    paddingVertical: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: 18,
    fontFamily: 'SF Pro Text',
  },
});
export default styles