import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  priceContainer: {
    flexDirection: 'row',
  },
  price: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'SF Pro Text',
    letterSpacing: -0.2,
  },
  strikePrice: {
    fontSize: isTablet ? 13 : 11.5,
    fontWeight: '600',
    color: '#94A3B8',
    fontFamily: 'SF Pro Text',
  },
  strikeThrough: {
    textDecorationLine: 'line-through',
    color: "#94A3B8",
  },
  unitPrice: {
    color: "#64748B",
    fontSize: isTablet ? 12.5 : 11,
    fontWeight: '600',
    fontFamily: 'SF Pro Text',
  },
  unitPriceStrike: {
    color: "#94A3B8",
    fontSize: isTablet ? 11.5 : 10,
    fontWeight: '500',
    fontFamily: 'SF Pro Text',
  },
  actualPriceProductDetails: {
    fontFamily: 'SFProText',
    fontWeight: '700',
    fontSize: isTablet ? 23 : 20,
    lineHeight: 27.58,
    color: '#0F172A',
    height: 28,
  },
  unitPriceProductDetails: {
    fontFamily: 'SFProText',
    fontWeight: '500',
    fontSize: isTablet ? 17 : 14,
    lineHeight: 18.76,
    color: '#475569',
    height: 28,
  }
});

export default styles;