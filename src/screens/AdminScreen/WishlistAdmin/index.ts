import { Platform, StyleSheet } from "react-native";
import { COLOURS } from "../../../Util/Color";

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#F8FAFC", // Soft slate-50 background for premium feel
    flex: 1,
  },
  input: {
    backgroundColor: "#FFFFFF",
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#1E293B",
    fontSize: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  additionalInput: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: "#E2E8F0",
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  welcomeImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.8,
  },
  welcomeTitle: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 18,
    color: "#1E293B",
    lineHeight: 24,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    textAlign: "center",
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
  },
  basketHeaderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  subHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
  },
  list: {
    paddingBottom: 24,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    ...Platform.select({
      android: {
        elevation: 3,
      },
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
      },
    }),
  },
  image: {
    width: 74,
    height: 74,
    marginRight: 14,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    borderWidth: 1,
  },
  info: {
    flex: 1,
  },
  name: {
    fontWeight: "700",
    fontSize: 15,
    color: "#1E293B",
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.7)", // Premium darker overlay
  },
  modalContent: {
    width: "90%",
    height: "70%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
  },
  fullImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
});

export default styles;
