import { StyleSheet } from "react-native";
import { windowWidth } from "../../../constants/common.constants";
const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: isTablet ? 80 : 24,
  },
  forgotText: { 
    alignItems: "center",
    width: "100%",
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
  title: {
    fontSize: isTablet ? 36 : 28,
    fontWeight: "800",
    marginBottom: 10,
    color: "#1E293B",
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  subtitle: {
    fontSize: isTablet ? 16 : 14,
    textAlign: "center",
    marginBottom: 24,
    color: "#64748B",
    lineHeight: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "#fff",
    height: 52,
    marginBottom: 6,
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    marginTop: 16,
    width: "100%",
    backgroundColor: "#223794",
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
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
  errorText: {
    alignSelf: "flex-start",
    color: "#EF4444",
    fontSize: 12,
    marginTop: -2,
    marginBottom: 10,
    paddingHorizontal: 4,
  }
});

export default styles;