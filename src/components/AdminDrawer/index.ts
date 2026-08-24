import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 40,
    // backgroundColor: '#FFFFFF',
    // ...Platform.select({
    //   ios: {
    //     marginTop: -30
    //   },
    // }),
  },
  closeIconContainer: {
    alignItems: 'flex-end',
    marginRight: 8,
    // marginTop: 10,
  },
  drawerItemLabel: {
    fontSize: isTablet ? 20 : 14,
    fontWeight: '600',
    color: '#475569', // Slate-600
    marginLeft: 12,
    fontFamily: 'SF Pro Text',
  },
  icon: {
    marginRight: 15,
  },
  arrowIcon: {
    marginLeft: 'auto',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedItem: {
    backgroundColor: "#EFF6FF", // Brand Light Blue
    borderRadius: 10,
  },
  selectedLabel: {
    color: "#2563EB", // Brand Blue
    fontWeight: '700',
  },
  nestedItemsContainer: {
    paddingLeft: 32,
    borderLeftWidth: 1.5,
    borderLeftColor: '#E2E8F0',
    marginLeft: 28,
    marginVertical: 4,
  },
  nestedItem: {
    marginVertical: 1,
    borderRadius: 8,
  },
  nestedItemText: {
    fontSize: isTablet ? 16 : 13,
    color: '#475569',
    fontFamily: 'SF Pro Text',
    fontWeight: '500',
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  logo: {
    width: isTablet ? 150 : 120,
    height: isTablet ? 60 : 50,
  },
  updateSection: {
    marginTop: 20,
    marginBottom: 30,
    padding: 12,
    backgroundColor: '#FFFBEB', // Amber background
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeContainer: {
    position: 'absolute',
    top: -5,
    right: -10,
  },
  updateText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
    color: '#B45309', // Amber text
    fontFamily: 'SF Pro Text',
  },
  buttonCross: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 100,
  },
  pressedStyleItem: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  pressedStyleCross: {
    backgroundColor: '#F1F5F9',
    borderRadius: 100,
  },
  iconWrapper: {
    padding: 4,
    borderRadius: 100,
    overflow: "hidden",
  },
  wrapper: {
    borderRadius: 50,
  },
  pressedStyle: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  // Profile Section Styles
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  profileAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 15,
    fontFamily: 'SF Pro Text',
  },
  profileInfo: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: 'SF Pro Text',
  },
  profileEmail: {
    fontSize: 11,
    color: '#64748B',
    fontFamily: 'SF Pro Text',
    marginTop: 1,
  },
});

export default styles;
