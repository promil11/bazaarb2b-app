import { StyleSheet } from "react-native";
import { COLOURS } from "../../Util/Color";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    zIndex: 1,
  },
  subContainer: {
    marginHorizontal: 16,
    flex: 1,
  },
  headerGradient: {
    paddingBottom: 20,
    zIndex: 1,
    marginTop: 10
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    height: 40,
  },
  searchContainer: {
    height: 50,
    marginBottom: 7,
    alignItems: "center",
    justifyContent: "center",
    top: 10,
    marginHorizontal: 16,
  },
  title: {
    fontSize: isTablet ? 26 : 20,
    fontWeight: '800',
    color: '#223794',
    fontFamily: 'SF Pro Text',
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    height: 32,
  },
  flatListContainer: {
    flex: 1,
  },
  orderList: {
    paddingBottom: 20,
  },
  dropdown: {
    height: 32,
    backgroundColor: "white",
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    minWidth: isTablet ? 140 : 120,
    maxWidth: isTablet ? 180 : 160,
  },
  placeholderStyle: {
    fontSize: isTablet ? 14 : 12,
    color: '#64748B',
    fontFamily: 'SF Pro Text',
  },
  selectedTextStyle: {
    fontSize: isTablet ? 14 : 12,
    color: '#1E293B',
    fontWeight: '600',
    fontFamily: 'SF Pro Text',
  },
  containerNotFound: {
    justifyContent: 'center',
    alignItems: 'center',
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
  loadingStyle: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  }

});


export default styles;