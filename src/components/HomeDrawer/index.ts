import { Platform, StyleSheet } from "react-native";
import { windowHeight, windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    marginLeft: 25,
    justifyContent: "space-between",
    height: "100%",
    ...Platform.select({
      ios: {
        marginTop: -30
      }
    })
  },
  closeIconContainer: {
    alignItems: "flex-end",
    paddingRight: 25,
    marginTop: 10
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingRight: 25,
    marginBottom: 8,
  },
  logo: {
    width: isTablet ? 130 : 100,
    height: isTablet ? 78 : 60,
    // resizeMode: 'contain',
  },
  userInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    marginVertical: 16,
    marginRight: 25,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#223794',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#223794',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'SF Pro Text',
  },
  userInfoTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  userNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'SF Pro Text',
    marginBottom: 4,
  },
  userRoleBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#223794',
    backgroundColor: 'rgba(34, 55, 148, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'SF Pro Text',
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    marginRight: 25,
  },
  activeDrawerItem: {
    backgroundColor: "rgba(34, 55, 148, 0.08)",
  },
  drawerItemIcon: {
  },
  drawerItemLabel: {
    fontSize: isTablet ? 17 : 14,
    color: "#64748B",
    fontWeight: "600",
    marginLeft: 15,
    fontFamily: "SF Pro Text",
  },
  activeDrawerLabel: {
    color: "#223794",
    fontWeight: "800",
  },
  versionUpdateContainer: {
    padding: 20,
  },
  versionUpdateTouchable: {
    flexDirection: "row",
    alignItems: "center",
  },
  appUpdate: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: windowWidth * 0.6,
  },
  updateTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  updateTextWrapper: {
    marginLeft: 10,
  },
  updateText: {
    fontSize: 16,
    color: "#000",
  },
  updateSubText: {
    fontSize: 14,
    color: "#666",
  },
  updateChevron: {
    justifyContent: "center",
  },
  updateBadge: {
    position: "absolute",
    right: 0,
    top: -20,
    borderWidth: 0.1,
    width: "30%",
    backgroundColor: "#87ffb1",
  },
  updateBadgeText: {
    textAlign: "center",
    color: "#3f403f",
  },
  emptyStateContainer: {
    backgroundColor: "#fff",
    width: isTablet ? windowWidth * 0.45 : windowWidth * 0.6,
  },
  placeholderImage: {
    marginBottom: 20,
    position: "absolute",
    resizeMode: "contain",
    width: isTablet ? windowWidth * 0.3 : windowWidth * 0.4,
    height: windowHeight * 0.25,
    aspectRatio: 1 / 1,
    left: isTablet ? windowWidth * 0.05 : windowWidth * 0.1,
    top: windowHeight * 0.03
  },
  placeholderImageBack: {
    position: "relative",
    resizeMode: "contain",
    width: isTablet ? windowWidth * 0.4 : windowWidth * 0.6,
    height: windowHeight * 0.3,
  },
  emptyStateTitle: {
    fontSize: isTablet ? 18 : 16,
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
    lineHeight: 22
  },
  loginButton: {
    backgroundColor: COLOURS.blue,
    padding: 10,
    borderRadius: 7,
    width: isTablet ? windowWidth * 0.4 : windowWidth * 0.5,
    marginHorizontal: "auto"
  },
  loginButtonText: {
    color: "#fff",
    fontSize: isTablet ? 18 : 16,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "500",
  },
  loginOutDrawer: {
    display: "flex", flexDirection: "column", justifyContent: "space-between", borderColor: "red", borderWidth: 1, height: windowHeight * 0.7
  },

  buttonCross: {
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyleItem: {
    backgroundColor: COLOURS.touchEffect, // Gray circle background
    borderRadius: 5, // Circular effect
  },
  pressedStyleCross: {
    backgroundColor: COLOURS.touchEffect, // Gray circle background
    borderRadius: 100, // Circular effect
  },
  iconWrapper: {
    padding: 5,
    borderRadius: 100,
    overflow: "hidden",
  },
});

export default styles

