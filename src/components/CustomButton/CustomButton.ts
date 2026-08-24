import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  button: {
    borderRadius: 7,
    justifyContent: "center",
    alignItems: 'center',
    height: 38,
  },
  buttonText: {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: windowWidth >= 600 ? 20 : 16,
    color: COLOURS.blue,
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect, // Gray color for the circle
    borderRadius: 100, // Circular effect
  },
  iconWrapper: {
    padding: 5,
    borderRadius: 100,
    overflow: "hidden",
  },
});

export default styles