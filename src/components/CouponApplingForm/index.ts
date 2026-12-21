import { Platform, StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  headerIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: isTablet ? 15 : 14,
    fontWeight: "700",
    color: "#0F172A",
    fontFamily: "SF Pro Text",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderColor: "#CBD5E1",
    borderWidth: 1,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 42,
    color: "#0F172A",
    fontSize: 13.5,
    fontFamily: "SF Pro Text",
  },
  clearBtn: {
    padding: 4,
    marginLeft: 4,
  },
  applyButton: {
    backgroundColor: "#223794",
    minWidth: 92,
    borderRadius: 12,
    justifyContent: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: isTablet ? 14 : 13,
    fontFamily: "SF Pro Text",
  },
  errorText: {
    color: "#EF4444",
    marginTop: -5,
    marginBottom: 5,
  },
});

export default styles