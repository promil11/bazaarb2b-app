import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  chipsContainer: {
    paddingHorizontal: 12,
    paddingBottom: 18,
  },
  chip: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 10.5,
    paddingHorizontal: 11,
    marginVertical: 4,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  chipLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginRight: 8,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleActive: {
    borderColor: "#223794",
    backgroundColor: "#223794",
  },
  chipText: {
    flex: 1,
    color: "#334155",
    fontSize: isTablet ? 14.5 : 13,
    fontWeight: "600",
    fontFamily: "SF Pro Text",
  },
  activeCat: {
    backgroundColor: "#EEF2FF",
    borderColor: "#223794",
    borderWidth: 1.5,
    shadowColor: "#223794",
    shadowOpacity: 0.08,
    elevation: 2,
  },
  activeCatText: {
    color: "#223794",
    fontWeight: "700",
  },
  chipRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  countPill: {
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    minWidth: 28,
    alignItems: "center",
  },
  countPillActive: {
    backgroundColor: "#223794",
  },
  countPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    fontFamily: "SF Pro Text",
  },
  countPillTextActive: {
    color: "#FFFFFF",
  },
  nestedContainer: {
    paddingLeft: 10,
    marginLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: "#C7D2FE",
    marginVertical: 4,
    paddingTop: 2,
    paddingBottom: 2,
  },
  childChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    alignSelf: "flex-start",
    marginBottom: 5,
  },
  childAllText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#223794",
    fontFamily: "SF Pro Text",
  },
  childRow: {
    marginVertical: 3,
    paddingVertical: 9,
  },
});

export default styles;
