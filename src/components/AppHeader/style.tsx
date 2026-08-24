import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    // marginTop: 10,
    // marginBottom: 20,
    position: "relative", 
    height: 50,
  },
  backButton: {
    position: "absolute",
    left: 4.4,
    lineHeight: 50,
    marginHorizontal: "auto",
  },
  headerText: {
    fontSize: windowWidth >= 600 ? 25 : 20,
    fontWeight: "500",
    fontFamily: "SF Pro Text",
    lineHeight: 27,
    color: "#000",
  },
});


export default styles