import { StyleSheet, Dimensions } from "react-native";
import { windowHeight, windowWidth } from "../../constants/common.constants";
const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  modalContainer: {
    width: windowWidth,
    height: windowHeight * 0.88,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 30,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topSection: {
    width: '100%',
    height: windowHeight * 0.38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationImage: {
    width: windowWidth * 0.85,
    height: windowHeight * 0.34,
    borderRadius: 16,
  },
  contentSection: {
    width: '100%',
    height: windowHeight * 0.44,
    alignItems: 'center',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  brandLogo: {
    width: windowWidth * 0.4,
    height: windowHeight * 0.08,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 8,
    fontFamily: 'SF Pro Text',
  },
  subDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
    marginBottom: 30,
    fontFamily: 'SF Pro Text',
  },
  primaryUpdateButton: {
    width: '85%',
    height: 50,
    borderRadius: 14,
    backgroundColor: '#223794',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#223794',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryUpdateButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: 'SF Pro Text',
  },
  // Keep legacy styles to prevent compile breaks elsewhere
  versionText: {
    fontSize: 20,
    color: "#000000",
    textAlign: "center",
  },
});

export default styles;
