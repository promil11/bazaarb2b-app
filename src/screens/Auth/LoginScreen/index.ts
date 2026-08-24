import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";
const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: isTablet ? 80 : 24,
    paddingVertical: 40,
  },
  cardContainer: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: isTablet ? 30 : 24,
    fontWeight: "800",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 8,
    fontFamily: "SF Pro Text",
  },
  innerFormContainer: { 
    alignItems: "center",
    width: "100%",
    paddingVertical: 30,
  },
  logoContainer: {
    padding: 10,
    marginBottom: 8,
  },
  logo: {
    width: isTablet ? 190 : 200,
    height: isTablet ? 90 : 75,
  },
  modalTextSmall: {
    fontSize: isTablet ? 16 : 14,
    marginBottom: 24,
    textAlign: "center",
    color: "#64748B",
  },
  input: {
    width: "100%",
    height: 52,
    marginBottom: 6,
  },
  passwordContainer: {
    width: "100%",
    position: "relative",
    marginTop: 10,
  },
  eyeIcon: {
    position: "absolute",
    right: 14,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  errorText: {
    alignSelf: "flex-start",
    color: "#EF4444",
    fontSize: 12,
    marginTop: -2,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  bottomContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    width: "100%",
    marginVertical: 10,
  },
  rememberMeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  forgotPassword: {
    fontSize: isTablet ? 15 : 13, 
    color: "#223794",
    fontWeight: "600",
  },
  button: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    backgroundColor: "#223794",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    marginTop: 12,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loginText: {
    color: "#fff", 
    marginLeft: 8,
    fontWeight: "700",
  },
  separatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
    width: "100%",
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  orText: {
    marginHorizontal: 16,
    fontSize: isTablet ? 16 : 14,
    color: "#94A3B8",
    fontWeight: "500",
  },
  registerText: {
    fontSize: isTablet ? 16 : 14,
    color: "#64748B",
    textAlign: "center",
    fontWeight: "500",
    fontFamily: 'SF Pro Text',
  },
  createOneText: {
    color: "#223794",
    fontWeight: "700",
  },
});

export default styles;
