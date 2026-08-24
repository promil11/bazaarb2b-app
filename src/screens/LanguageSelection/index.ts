import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: isTablet ? 100 : 20,
    backgroundColor: '#F8F9FA',
    alignItems: 'stretch',
  },
  title: {
    fontSize: isTablet ? 32 : 26,
    fontWeight: '800',
    color: '#1E293B',
    marginVertical: 16,
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  subtitle: {
    fontSize: isTablet ? 18 : 14,
    color: '#64748B',
    marginBottom: 32,
    fontWeight: "500",
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  languageOption: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  languageSelected: {
    borderColor: '#223794',
    borderWidth: 2,
  },
  languageText: {
    fontSize: isTablet ? 20 : 16,
    fontWeight: "700",
    color: "#1E293B",
    fontFamily: "SF Pro Text",
  },
  languageTextSelected: {
    color: '#223794',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#94A3B8",
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelected: {
    borderColor: "#223794",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#223794",
  },
  outerButtonContainer: {
    width: "100%",
    marginTop: 10,
  },
  pressedStyleItem: {
    backgroundColor: COLOURS.touchEffect,
    borderRadius: 16,
  },
  });

  export default styles