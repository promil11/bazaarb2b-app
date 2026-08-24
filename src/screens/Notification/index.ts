import { Dimensions, Platform, StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const screenWidth = Dimensions.get('window').width;
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 100000,
  },
  notificationIcon: {
    fontSize: 24,
    color: "#000",
  },
  notificationBadge: {
    position: "absolute",
    top: -15,
    left: -2,
    backgroundColor: COLOURS.blue,
    borderRadius: 12,
    width: 22,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
    fontSize: 8,
    color: "#fff",
  },
  dropdown: {
    position: "absolute",
    ...Platform.select({
      ios: {
        top: 110,
      },
      android: {
        top: 55,
      }
    }),
    right: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    width: screenWidth >= 500 ? 340 : screenWidth * 0.82,
    maxHeight: 400,
    zIndex: 1000,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  notificationItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomColor: "#F1F5F9",
    borderBottomWidth: 1,
    backgroundColor: "#FFFFFF",
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  notificationImage: {
    width: 38,
    height: 38,
    borderRadius: 8,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  notificationHeading: {
    fontWeight: "700",
    fontSize: isTablet ? 16 : 14,
    color: "#1E293B", // Deep slate text
  },
  notificationTime: {
    fontSize: isTablet ? 13 : 11,
    color: "#94A3B8", // Soft slate text
    marginTop: 2,
  },
  notificationMessage: {
    fontSize: isTablet ? 14 : 12,
    lineHeight: 18,
    color: "#475569", // Medium slate text
    marginTop: 6,
  },
  notificationList: {
    paddingHorizontal: 0, // Let items span the full width cleanly
  },
  viewAllButton: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLOURS.blue,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  viewAllText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0)',
  }
});

export default styles;
