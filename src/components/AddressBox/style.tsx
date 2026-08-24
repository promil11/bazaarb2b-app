import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  headerGradient: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 20,
    height: 33,
  },
  leftArrow: {
    width: windowWidth * 0.28,
    top: 20
  },
  headerText: {
    fontSize: 20,
    fontWeight: "500",
    marginLeft: 16,
    fontFamily: "SF Pro Text",
    lineHeight: 27,
    color: "#000",
    top: 20
  },
  section: {
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: "100%",
  },
  addressContainer: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addressText: {
    fontSize: isTablet ? 16 : 14,
    color: '#475569',
    fontFamily: "SF Pro Text",
    lineHeight: 20,
    marginVertical: 1,
  },
  addressNameText: {
    fontSize: isTablet ? 17 : 14,
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: "SF Pro Text",
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
    width: "100%",
  },
  radioButton: {
    height: isTablet ? 30 : 25,
    width: isTablet ? 30 : 25,
    position: "absolute",
    right: 0,
    top: isTablet ? 10 : 5,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  subHeader: { 
    flexDirection: "row", 
    alignItems: "center",
    flex: 1,
  },
  headerIconContainer: { 
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  subHeaderIconContainer: {  
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shippingIconBg: {
    backgroundColor: 'rgba(34, 55, 148, 0.06)',
  },
  billingIconBg: {
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  subHeaderAddressText: {
    color: '#1E293B',
    fontSize: isTablet ? 18 : 15,
    fontWeight: '800',
    fontFamily: "SF Pro Text",
  },
  actionHeaderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect,
    borderRadius: 100,
  },
  
});

export default styles