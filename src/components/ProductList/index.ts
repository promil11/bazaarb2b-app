import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  containerNotFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    flex: 1,
    flexDirection: "column",
    position: "relative",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderRadius: 7,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    alignItems: "center",
    margin: 3,
    width: windowWidth / 2 - 10,
  },
  stretch: {
    objectFit: "contain",
    aspectRatio: 1 / 1,
  },
  subtitle: {
    fontSize: 13,
    color: "#333",
  },
  button: {
    backgroundColor: "#194885",
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    height: 33,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    padding: 5,
  },
  skeletonCard: {
    flexDirection: "column",
    backgroundColor: "#E2E8F0",
    borderRadius: 18,
    margin: 6,
    width: isTablet ? windowWidth / 3 - 16 : windowWidth / 2 - 20,
    padding: 10,
  },
  skeletonImage: {
    width: windowWidth / 2 - 36,
    height: 150,
    borderRadius: 14,
  },
  skeletonText: {
    marginTop: 10,
    width: windowWidth / 2 - 36,
    height: 16,
    borderRadius: 6,
  },
  skeletonTextShort: {
    marginTop: 8,
    width: windowWidth / 2 - 70,
    height: 16,
    borderRadius: 6,
  },

  skeletonCardList: {
    flexDirection: "column",
    backgroundColor: "#E2E8F0",
    borderRadius: 18,
    margin: 6,
    width: windowWidth - 32,
    padding: 12,
  },
  skeletonImageList: {
    width: windowWidth - 56,
    height: 96,
    borderRadius: 14,
  },
  skeletonTextList: {
    marginTop: 6,
    width: windowWidth - 50,
    height: 20,
    borderRadius: 4,
  },
  skeletonTextShortList: {
    marginTop: 6,
    width: windowWidth - 100,
    height: 20,
    borderRadius: 4,
  },

  image: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  text: {
    fontSize: 18,
    color: COLOURS.blue,
    fontWeight: "500",

  },
  flatListStyleToken: {
    paddingBottom: 100,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    margin: 1,
  },
  itemInvisible: {
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingRow: {
    flexDirection: "row",
  },
  footerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  footerDoneContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  footerDoneImage: {
    width: isTablet ? 120 : 92,
    height: isTablet ? 120 : 92,
    marginBottom: 5,
    resizeMode: "contain",
    opacity: 0.9,
  },
  footerDoneText: {
    color: "#6b7280",
    fontSize: isTablet ? 15 : 13,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10
  },
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  notFoundIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 8,
    fontFamily: "SF Pro Text",
  },
  notFoundDesc: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
    fontFamily: "SF Pro Text",
  },
  notFoundButton: {
    backgroundColor: "#3c4470ff",
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#4e578bff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  notFoundButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
});

export default styles;
