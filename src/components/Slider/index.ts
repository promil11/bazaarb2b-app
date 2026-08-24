import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  outerContainer: {
    height: windowWidth >= 600 ? 350 : 270,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    overflow: 'hidden',
    borderRadius: 16,
  },
  container: {
    height: windowWidth >= 600 ? 350 : 260,
    width: "100%",
    alignSelf: "center",
  },
  wrapper: {
    height: windowWidth >= 600 ? 350 : 260,
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    width: "100%",
    height: "100%",
    backgroundColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  image: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end", // Push text container to the bottom
  },
  imageStyle: {
    borderRadius: 16,
  },
  textContainer: {
    backgroundColor: "rgba(15, 23, 42, 0.7)", // Deep professional semi-transparent slate
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  exclusiveOffer: {
    fontSize: windowWidth >= 600 ? 20 : 16,
    fontWeight: "800",
    color: "#fff",
    textAlign: "left",
    fontFamily: "SF Pro Text",
  },
  weSupply: {
    fontSize: windowWidth >= 600 ? 16 : 12,
    fontWeight: "600",
    color: "#F1F5F9",
    marginTop: 2,
    textAlign: "left",
    fontFamily: "SF Pro Text",
  },
  description: {
    fontSize: windowWidth >= 600 ? 14 : 10,
    color: "#E2E8F0",
    marginTop: 4,
    textAlign: "left",
    fontFamily: "SF Pro Text",
  },
  pagination: {
    bottom: 12,
    left: undefined,
    right: 16, // Place pagination dots in the bottom right corner
  },
  activeDot: {
    backgroundColor: '#ffffff',
    width: 16,
    height: 6,
    borderRadius: 3,
    marginLeft: 3,
    marginRight: 3,
    marginTop: 3,
    marginBottom: 3,
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 3,
    marginRight: 3,
    marginTop: 3,
    marginBottom: 3,
  },
});

export default styles;