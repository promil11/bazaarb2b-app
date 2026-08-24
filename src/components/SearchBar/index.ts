import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const styles = StyleSheet.create({
  header: {
    display: "flex",
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: windowWidth >= 600 ? 58 : 50,
    backgroundColor: 'transparent',
    width: windowWidth * 0.92,
    alignSelf: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: "#E2E8F0", 
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    borderRadius: 24,
    width: windowWidth * 0.58,
    height: 44,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchContainerNotVisible : {
    width: windowWidth * 0.58,
    backgroundColor: 'transparent',
  },
  headerText: {
    fontSize: windowWidth >= 600 ? 24 : 18,
    fontWeight: "600",
    fontFamily: "SF Pro Text",
    lineHeight: 24,
    color: "#1E293B",
  },
  searchInput: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    backgroundColor: 'transparent',
    color: '#1E293B',
    height: 44,
    fontSize: 14,
  },
  drawerItemIcon: {
    marginRight: 10,
  },
  searchIcon: {
    width: windowWidth >= 600 ? 22 : 18,
    height: windowWidth >= 600 ? 22 : 18,
    marginRight: 6,
    tintColor: '#64748B',
  },
  clearButton: {
    padding: 8,
  },
  activeTab: {
    fontWeight: '500',
    color: '#223794',
    lineHeight: 22,
    marginHorizontal: 16
  },
  clearIcon: {
    width: 14,
    height: 14,
    tintColor: "#64748B",
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: 'rgba(34, 55, 148, 0.08)',
    borderRadius: 100,
  },
  iconWrapper: {
    padding: 6,
    borderRadius: 100,
    overflow: "hidden",
  },
  cartIcon: {
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
  }
});

export default styles;