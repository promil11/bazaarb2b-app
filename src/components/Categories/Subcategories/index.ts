import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";

const styles = StyleSheet.create({
  iconContainer: {
    width: windowWidth >= 600 ? 60 : 50,
    height: windowWidth >= 600 ? 60 : 50,
    borderRadius: windowWidth >= 600 ? 30 : 25,
    backgroundColor: '#ffffff',
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedIconContainer: {
    backgroundColor: '#223794',
    borderColor: '#223794',
    shadowColor: '#223794',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  icon: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: windowWidth >= 600 ? 13 : 11,
    fontWeight: "600",
    lineHeight: windowWidth >= 600 ? 15 : 12,
    fontFamily: "SF Pro Text",
    color: "#475569",
    textAlign: "center",
    marginTop: 2,
    paddingHorizontal: 2,
  },
  selectedText: {
    color: "#223794",
    fontWeight: "700",
  },
});

export default styles;