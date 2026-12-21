import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    marginTop: 6,
  },
  topCategoriesTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 10,
  },
  textStyle: {
    fontWeight: "800",
    fontSize: windowWidth >= 600 ? 20 : 17,
    lineHeight: 22,
    color: "#0F172A",
    fontFamily: "SF Pro Text",
    letterSpacing: -0.2,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#223794",
    fontFamily: "SF Pro Text",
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
    backgroundColor: "#e1e1e1",
    borderRadius: 7,
    margin: 3,
    width: windowWidth / 2 - 10,
    padding: 10,
  },
  skeletonImage: {
    width: windowWidth / 2 - 20,
    height: 200,
    borderRadius: 7,
  },
  skeletonText: {
    marginTop: 6,
    width: windowWidth / 2 - 20,
    height: 20,
    borderRadius: 4,
  },
  skeletonTextShort: {
    marginTop: 6,
    width: windowWidth / 2 - 50,
    height: 20,
    borderRadius: 4,
  },

  skeletonCardList: {
    flexDirection: "column",
    backgroundColor: "#e1e1e1",
    borderRadius: 7,
    margin: 3,
    width: windowWidth - 10,
    padding: 10,
  },
  skeletonImageList: {
    width: windowWidth - 20,
    height: 100,
    borderRadius: 7,
  },
  skeletonTextList: {
    marginTop: 6,
    width: windowWidth - 50,
    height: 20,
    borderRadius: 4,
  },
  skeletonTextShortList: {
    marginTop: 6,
    width: windowWidth  - 100,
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
});

export default styles;
