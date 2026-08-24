import { Platform, StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: "400",
    marginBottom: 10,
    color: "#000",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    height: 40
  },
  input: {
    flex: 1,
    borderColor: COLOURS.blue,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    paddingHorizontal: 10,
    borderBottomLeftRadius: 5,
    borderTopLeftRadius: 5,
    ...Platform.select({
      ios: { height: 36 }
    }),
    color: "#000"
  },
  applyButton: {
    backgroundColor: COLOURS.blue,
    width: windowWidth * 0.24,
    borderRadius: 0,
    borderColor: COLOURS.blue,
    borderTopWidth: 1,
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: isTablet ? 17 : 14,
  },
  errorText: {
    color: "red",
    marginTop: -5,
    marginBottom: 5,
  },
});

export default styles