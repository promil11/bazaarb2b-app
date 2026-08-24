import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    zIndex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 40,
    height: 33,
  },
  leftArrow: {
    width: windowWidth * 0.36,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "500",
    marginLeft: 16,
    fontFamily: "SF Pro Text",
    lineHeight: 27,
    color: "#000",
  },
  profileSection: {
    marginHorizontal: 16,
  },
  profileHeaderCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  initialsCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#223794',
    justifyContent: 'center',
    alignItems: 'center',
    position: "relative",
  },
  initialsText: {
    color: '#ffffff',
    fontSize: isTablet ? 26 : 22,
    fontWeight: 'bold',
  },
  profileTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: '800',
    color: "#1E293B",
  },
  roleBadge: {
    backgroundColor: "rgba(34, 55, 148, 0.06)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  roleText: {
    fontSize: isTablet ? 13 : 11,
    color: '#223794',
    fontWeight: '700',
    fontFamily: "SF Pro Text",
  },
  menu: {
    marginTop: 4,
  },
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginVertical: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  menuItemPressed: {
    backgroundColor: "#F1F5F9",
  },
  menuItemText: {
    fontSize: isTablet ? 15 : 13,
    fontWeight: "600",
    fontFamily: "SF Pro Text",
    color: "#334155",
  },
  menuSeparator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 16,
  },
  activeMenuItem: {
    backgroundColor: '#F1ECFF',
  },
  activeMenuItemText: {
    color: '#223794',
  },
  activeStatus: {
    position: 'absolute',
    right: 2,
    bottom: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#fff',
  },
  pressedStyleItem: {
    backgroundColor: "#F1F5F9",
  },
});

export default styles;