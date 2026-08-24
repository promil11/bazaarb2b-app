import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingVertical: 16,
      backgroundColor: '#F8F9FA',
    },
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#E2E8F0',
      padding: 16,
      marginBottom: 16,
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.02,
      shadowRadius: 8,
      elevation: 2,
    },
    title: {
      fontSize: isTablet ? 32 : 26,
      fontWeight: '800',
      marginBottom: 6,
      color: "#1E293B",
      fontFamily: "SF Pro Text",
    },
    subtitle: {
      fontSize: isTablet ? 15 : 13,
      fontWeight: '800',
      color: "#223794",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 12,
      fontFamily: "SF Pro Text",
    },
    heading: {
      fontSize: isTablet ? 18 : 16,
      fontWeight: '700',
      color: "#1E293B",
      marginBottom: 8,
      fontFamily: "SF Pro Text",
    },
    text: {
      fontSize: isTablet ? 16 : 14,
      lineHeight: 22,
      color: "#475569",
      fontFamily: "SF Pro Text",
    },
    link: {
      color: "#223794",
      fontWeight: "700",
      textDecorationLine: 'underline',
    },
    metaLabel: {
      color: "#64748B",
      fontSize: isTablet ? 14 : 12,
      fontWeight: "600",
      fontFamily: "SF Pro Text",
      marginBottom: 2,
    },
  });

  export default styles