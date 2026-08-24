import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA', // Soft slate neutral canvas
    zIndex: 1,
  },
  headerGradient: {
    paddingBottom: 12,
    marginTop: 10,
    zIndex: 1,
  },
  searchContainer: {
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    top: 6,
    marginHorizontal: 16,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 10,
  },
  dropdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryFilterBtn: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    height: 36,
    paddingHorizontal: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryFilterText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: isTablet ? 15 : 13,
    marginRight: 6,
    fontFamily: "SF Pro Text",
  },
  dropDownContainer: {
    minHeight: 10,
    borderRadius: 30,
    borderColor: '#dbdbdb',
    marginRight: 5,
    minWidth: isTablet ? windowWidth / 7 : windowWidth / 4 + 15
  },
  imageFilter: {
    height: 14,
    width: 14,
    tintColor: "#64748B",
  },
  flatListStyleToken: {
    marginHorizontal: 7,
  },
  gridDesign: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: windowWidth >= 600 ? 80 : 64,
  },
  viewToggleButton: {
    height: 32,
    width: 32,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
  viewToggleButtonActive: {
    borderColor: '#223794',
    backgroundColor: 'rgba(34, 55, 148, 0.06)',
  },
  selectedFiltersWrapper: {
    marginVertical: 4,
  },
  selectedFiltersScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: "center",
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(34, 55, 148, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(34, 55, 148, 0.15)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    justifyContent: "center",
  },
  filterPillText: {
    color: "#223794",
    fontWeight: "600",
    fontSize: 12,
    fontFamily: "SF Pro Text",
    marginRight: 6,
    textAlignVertical: "center",
  },
  filterPillClose: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(34, 55, 148, 0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  filterPillCloseText: {
    color: "#223794",
    fontWeight: "800",
    fontSize: 12,
    lineHeight: 14,
  },
  icon: {
    width: 14,
    height: 14,
    margin: "auto",
  },
  selectedTextStyle: {
    color: '#000',
  },
  addButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#ffffff",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addButtonText: {
    justifyContent: "center",
    alignItems: "center",
  },
});

export default styles;