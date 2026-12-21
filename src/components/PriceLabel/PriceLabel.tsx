import React from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { formatEuropeNumbers } from "../../Util/Utilities";
import styles from "./index";

const PriceLabel = ({ product, session, label, grid = false }: any) => {
  const { t } = useTranslation();

  let role =
    session && session?.user?.roleId ? session?.user?.roleId : 0;

  role = product?.priceType == 0 ? 0 : product?.prices?.length > 1 ? role : 0;

  let productPrice;

  if (product?.priceType === 0) {
    productPrice = product?.prices?.find((item: any) => item?.roleId == 0);
  } else {
    productPrice =
      product?.prices?.find((item: any) => item?.roleId == role) ||
      product?.prices?.find((item: any) => item?.roleId == 0);
  }

  return (
    <View style={{ display: "flex", flexDirection: "column" }}>
      <View style={[styles.priceContainer, grid ? { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 6 } : { flexDirection: "row", alignItems: "baseline", gap: 6 }]}>
        <Text
          style={[
            label == true ? styles.actualPriceProductDetails : styles.price,
          ]}
        >
          € {formatEuropeNumbers(productPrice?.discount_total_price || productPrice?.total_price)}
        </Text>
        {!!product?.actualPrice && (
          <Text
            style={[
              styles.strikeThrough,
              label == true ? styles.actualPriceProductDetails : styles.strikePrice,
            ]}
          >
            € {formatEuropeNumbers(parseFloat(product?.actualPrice).toFixed(2))}
          </Text>
        )}
      </View>
      <View style={[styles.priceContainer, { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6, marginTop: 2 }]}>
        {!!productPrice?.unit_price && (
          <Text
            style={
              label == true ? styles.unitPriceProductDetails : styles.unitPrice
            }
          >
            € {formatEuropeNumbers((productPrice?.discount_unit_price || productPrice?.unit_price))}/
            {t("common.productDetails.unit")}
          </Text>
        )}
        {!!(product?.salesPerUnitPrice && product?.salesPerUnitPrice > 0) && (
          <Text
            style={[
              styles.strikeThrough,
              label == true ? styles.unitPriceProductDetails : styles.unitPriceStrike,
            ]}
          >
            €{formatEuropeNumbers(parseFloat(product?.salesPerUnitPrice).toFixed(2))}/{t("common.productDetails.unit")}
          </Text>
        )}
      </View>
    </View>
  );
};

export default PriceLabel;
