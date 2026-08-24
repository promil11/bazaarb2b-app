import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
const isTablet = windowWidth >= 600
const styles = StyleSheet.create({
  orderItemContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
    justifyContent: 'space-between', 
    zIndex: 1
  },
  orderItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: "center",
    zIndex: 1
  },
  orderId: {
    fontWeight: '800',
    fontSize: isTablet ? 16 : 14,
    color: '#1E293B',
    fontFamily: 'SF Pro Text',
  },
  orderDate: {
    fontSize: isTablet ? 14 : 12,
    color: '#64748B',
    fontWeight: '600',
    fontFamily: 'SF Pro Text',
    zIndex: 1
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  orderPriceStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderPriceItemsContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  orderPrice: {
    fontSize: isTablet ? 20 : 16,
    color: '#223794',
    fontWeight: '800',
    fontFamily: 'SF Pro Text',
  },
  orderItems: {
    fontSize: isTablet ? 14 : 12,
    color: '#64748B',
    marginTop: 2,
    fontFamily: 'SF Pro Text',
  },
  orderStatusContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  orderStatus: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    fontSize: isTablet ? 14 : 12,
    fontWeight: '700',
    marginBottom: 4,
    zIndex: 1,
    overflow: 'hidden',
  },
  orderTimeAgo: {
    fontSize: isTablet ? 14 : 12,
    color: '#94A3B8',
    fontFamily: 'SF Pro Text',
  },
  orderButtonsContainer: {
    flexDirection: 'row',
    alignItems: "center",
    gap: 12,
    marginTop: 14,
    width: "100%",
  },
  viewMoreButton: {
    flex: 1,
    backgroundColor: '#223794',
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  viewMoreButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: isTablet ? 14 : 12,
    fontFamily: 'SF Pro Text',
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#223794',
    borderRadius: 10,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  detailsButtonText: {
    color: '#223794',
    fontWeight: '700',
    fontSize: isTablet ? 14 : 12,
    fontFamily: 'SF Pro Text',
  },
  button: {
    backgroundColor: COLOURS.blue,
    borderRadius: 5,
    height: 28,
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 0, 
  },
  buttonText: {
    fontSize: 10,
    textAlign: 'center',
    color: "#fff"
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
  containerNotFound: {
    flex: 1,
    borderColor: "red", borderWidth:1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default styles;
