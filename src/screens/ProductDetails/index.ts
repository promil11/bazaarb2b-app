import { Platform, StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";

const isTablet = windowWidth >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  imageCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    margin: 16,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  productImage: {
    width: "100%",
    height: 200,
    resizeMode: 'contain',
  },
  productName: {
    fontSize: isTablet ? 24 : 20,
    fontWeight: '800',
    marginHorizontal: 16,
    marginTop: 8,
    color: '#1E293B',
    fontFamily: 'SF Pro Text',
  },
  loginContainer: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  addToCartContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  addToCartText: {
    textAlign: "center",
    color: "white",
    marginLeft: 2
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
    elevation: 1,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  detailLabel: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'SF Pro Text',
  },
  detailValue: {
    fontSize: isTablet ? 16 : 14,
    color: '#1E293B',
    fontWeight: '700',
    fontFamily: 'SF Pro Text',
  },
  addedToCartText: {
    color: "#16A34A",
    fontSize: isTablet ? 15 : 13,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F0FDF4",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCFCE7",
    fontFamily: "SF Pro Text",
  },
  errorContainer: {
    marginVertical: 8,
    width: "100%",
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    fontFamily: 'SF Pro Text',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
  },
  price: {
    fontSize: isTablet ? 22 : 18,
    fontWeight: 'bold',
    color: '#223794',
  },
  inStockBadge: {
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  outOfStockBadge: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  inStockText: {
    fontFamily: 'SF Pro Text',
    fontWeight: '700',
    fontSize: 13,
    color: '#16A34A',
  },
  outOfStockText: {
    fontFamily: 'SF Pro Text',
    fontWeight: '700',
    fontSize: 13,
    color: '#EF4444',
  },
  actionContainer: {
    flexDirection: 'column',
    width: "100%",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    marginTop: 16,
    width: '100%',
  },
  quantityWrapper: {
    flex: 1.2,
    marginRight: 12,
  },
  buttonWrapper: {
    flex: 1.8,
  },
  addToCartButton: {
    backgroundColor: "#223794",
    borderRadius: 10,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  text: {
    fontSize: 15,
    color: "#475569",
    lineHeight: 22,
    fontFamily: 'SF Pro Text',
  },
  switchContainer: {
    alignItems: 'center',
  },
  switch: {
    ...Platform.select({
      ios: {
        transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }],
      }
    })
  },
  headingContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  headingText: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'SF Pro Text',
  },
  descriptionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.01,
    shadowRadius: 8,
    elevation: 1,
  },
  descriptionText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    fontFamily: 'SF Pro Text',
  },
});

export default styles;