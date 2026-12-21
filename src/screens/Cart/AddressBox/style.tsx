import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";
import { COLOURS } from "../../../Util/Color";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionSelected: {
    borderColor: "#223794",
    borderWidth: 1.5,
    backgroundColor: "#F5F7FF",
    shadowColor: "#223794",
    shadowOpacity: 0.08,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  subHeader: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  radioOuter: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  radioOuterActive: {
    borderColor: COLOURS.blue,
  },
  radioInner: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: COLOURS.blue,
  },
  subHeaderIconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  shippingIconBg: {
    backgroundColor: "#EEF2FF",
  },
  billingIconBg: {
    backgroundColor: "#ECFDF5",
  },
  titleBadgeWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  subHeaderAddressText: {
    color: "#0F172A",
    fontSize: isTablet ? 15 : 14,
    fontWeight: "800",
    fontFamily: "SF Pro Text",
  },
  defaultBadge: {
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 7,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#223794",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    fontFamily: "SF Pro Text",
  },
  actionButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconActionButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteActionButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
  },
  addressBodyWrap: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  addressName: {
    fontSize: isTablet ? 15 : 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
    fontFamily: "SF Pro Text",
  },
  addressCompany: {
    fontSize: isTablet ? 13.5 : 12.5,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 2,
    fontFamily: "SF Pro Text",
  },
  addressText: {
    fontSize: isTablet ? 13.5 : 12.5,
    color: "#64748B",
    lineHeight: 18,
    fontFamily: "SF Pro Text",
  },
  emptyAddressWrap: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    gap: 6,
  },
  emptyAddressText: {
    color: "#64748B",
    fontSize: 13,
    fontFamily: "SF Pro Text",
  },
  sameAsBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  sameAsText: {
    color: COLOURS.blue,
    fontWeight: "700",
    fontSize: 12,
    fontFamily: "SF Pro Text",
  },
  pressedStyle: {
    opacity: 0.75,
  },
});

export default styles;
