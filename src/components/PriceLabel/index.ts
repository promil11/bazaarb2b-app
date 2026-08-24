import { StyleSheet } from "react-native";
import { windowWidth } from "../../constants/common.constants";
const isTablet = windowWidth >= 600

const styles = StyleSheet.create({
  priceContainer: {
    flexDirection: 'row',
    gap: 1, // 'gap' is not directly supported, use margin or padding for spacing
  },
  price: {
    fontSize: isTablet ? 16 : 13,
    fontWeight: 'bold',
    color: 'rgb(var(--primary-rgb))',
  },
  strikeThrough: {
    textDecorationLine: 'line-through',
    color: "#5b5c5b",
  },
  unitPrice: {
    color: "#555955",
    fontSize: isTablet ? 13 : 10,
  },
  actualPriceProductDetails: {
    fontFamily: 'SFProText',
    fontWeight: '500',
    fontSize: isTablet ? 23 :20,
    lineHeight: 27.58,
    color: '#202020',
    // width: 268,
    height: 28,
  },
  unitPriceProductDetails: {
    fontFamily: 'SFProText',
    fontWeight: '400',
    fontSize: isTablet ? 17 : 14,
    lineHeight: 18.76,
    color: '#202020',
    // width: 268,
    height: 28,
  }
});

export default styles;