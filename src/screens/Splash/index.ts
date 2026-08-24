import { StyleSheet } from "react-native";
import { windowHeight, windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    height: windowHeight,
  },
  imageContainer: {
  },
  logo: {
    width: windowWidth * 0.5,
    resizeMode: "contain",
  },
  versionContainer: {
    position: "absolute",
    bottom: 50,
  },
  textStyle: {
    fontSize: isTablet ? 20 : 16,
    color: "#000",
  },
  logoText: {
    fontSize: 30,
    color: COLOURS.blue,
    fontWeight: '700',
  },
  logoContainer: {
    flexDirection: 'row',
  },
});

export default styles