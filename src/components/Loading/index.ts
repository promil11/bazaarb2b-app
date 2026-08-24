import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC", // Sleek soft slate background
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    width: "80%",
    maxWidth: 300,
  },
  logo: {
    width: 90,
    height: 90,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingText: {
    color: "#64748B", // Soft slate-500 text
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.3,
    fontFamily: "System",
  },
});

export default styles;
