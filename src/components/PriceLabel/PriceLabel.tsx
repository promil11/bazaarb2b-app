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
      <View style={[styles.priceContainer, grid ? { flexDirection: "column" } : { flexDirection: "row" }]}>
        {!!product?.actualPrice && (
          <Text
            style={[
              styles.strikeThrough,
              label == true ? styles.actualPriceProductDetails : styles.price, { color: "#5b5c5b" }
            ]}
          >
            € {formatEuropeNumbers(parseFloat(product?.actualPrice).toFixed(2))}
          </Text>
        )}
        <Text
          style={[
            label == true ? styles.actualPriceProductDetails : styles.price, { color: "#5b5c5b" }
          ]}
        >
          € {formatEuropeNumbers(productPrice?.discount_total_price || productPrice?.total_price)}
        </Text>
      </View >
      <View style={[styles.priceContainer, grid ? { flexDirection: "column" } : { flexDirection: "row" }]}>
        {!!(product?.salesPerUnitPrice && product?.salesPerUnitPrice > 0) && (
          <Text
            style={[
              styles.strikeThrough,
              label == true ? styles.unitPriceProductDetails : styles.unitPrice,
            ]}
          >
            €
            {formatEuropeNumbers(
              parseFloat(product?.salesPerUnitPrice).toFixed(2)
            )}
            /{t("common.productDetails.unit")}
          </Text>
        )}
        {!!productPrice?.unit_price && (
          <Text
            style={
              label == true ? styles.unitPriceProductDetails : styles.unitPrice
            }
          >
            € {formatEuropeNumbers((productPrice?.discount_unit_price || productPrice?.unit_price),)}/
            {t("common.productDetails.unit")}
          </Text>
        )}
      </View>
    </View>
  );
};

export default PriceLabel;
