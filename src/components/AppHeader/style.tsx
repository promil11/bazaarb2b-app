import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  gradientWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(34, 55, 148, 0.06)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 16,
    position: "relative",
    height: 58,
  },
  backButton: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(34, 55, 148, 0.10)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerText: {
    fontSize: windowWidth >= 600 ? 21 : 18,
    fontWeight: "800",
    fontFamily: "SF Pro Text",
    lineHeight: 24,
    color: "#0F172A",
    letterSpacing: -0.2,
  },
});


export default styles