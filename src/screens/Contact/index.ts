import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  contactSection: {
    marginHorizontal: 16,
    paddingBottom: 30,
  },
  subHeader: {
    fontSize: isTablet ? 20 : 18,
    fontWeight: "800",
    color: "#1E293B",
    fontFamily: "SF Pro Text",
    marginVertical: 16,
  },
  description: {
    fontSize: isTablet ? 15 : 13,
    color: "#64748B",
    marginTop: 4,
    fontWeight: "400",
    fontFamily: "SF Pro Text",
    lineHeight: 18,
    maxWidth: windowWidth * 0.9,
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
      }
    })
  },
  innerCard: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircle: {
    backgroundColor: "rgba(34, 55, 148, 0.06)",
    borderRadius: 24,
    height: 48,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    tintColor: "#223794",
  },
  cardContent: {
    marginLeft: 12,
    justifyContent: "center",
    flex: 1,
  },
  cardTitle: {
    fontSize: isTablet ? 16 : 14,
    color: "#1E293B",
    fontWeight: "700",
    fontFamily: "SF Pro Text",
    marginBottom: 2,
  },
  cardText: {
    fontSize: isTablet ? 14 : 12,
    color: "#64748B",
    fontWeight: "500",
    fontFamily: "SF Pro Text",
    lineHeight: 16,
    flexWrap: "wrap",
  },
  inputContainer: {
    marginTop: 10,
  },
  input: {
    width: "100%",
    height: 52,
    backgroundColor: "#ffffff",
    marginBottom: 6,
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
    marginTop: 16,
  },
  mapContainer: {
    height: 220,
    marginTop: 20,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: "#ffffff",
    elevation: 2,
    overflow: "hidden",
  },
  textArea: {
    height: 120,
  },
});

export default styles;