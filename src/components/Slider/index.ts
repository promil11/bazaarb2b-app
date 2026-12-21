import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";

const styles = StyleSheet.create({
  outerContainer: {
    height: windowWidth >= 600 ? 320 : 214,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 14,
    overflow: 'hidden',
    borderRadius: 20,
  },
  container: {
    height: windowWidth >= 600 ? 320 : 210,
    width: "100%",
    alignSelf: "center",
  },
  wrapper: {
    height: windowWidth >= 600 ? 320 : 210,
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    borderRadius: 20,
    overflow: "hidden",
    width: "100%",
    height: "100%",
    backgroundColor: "#E2E8F0",
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.06)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  image: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },
  imageStyle: {
    borderRadius: 20,
  },
  textContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    paddingTop: 32,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    justifyContent: "flex-end",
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