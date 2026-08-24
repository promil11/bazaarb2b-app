import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { useDispatch } from "react-redux";
import { formatEuropeNumbers, formatId, getRelativeTime } from "../../Util/Utilities";
import { orderStatusOption } from "../../constants/common.constants";
import { resetInvoice, resetOrder } from "../../redux/slices/order/orderSlice";
import { AppDispatch } from "../../redux/store";
import styles from "./index";

const OrderItem = React.memo(({ item }: any) => {
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();

  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const getStatusLabel = (status: any) => {
    const statusOption = orderStatusOption.find(
      (option) => option.value === status
    );
    return statusOption ? statusOption.label : "Unknown";
  };

  const getStatusStyles = (status: number) => {
    switch (status) {
      case 1: // Order approved
      case 4: // Delivered / Picked up
        return {
          backgroundColor: "#DEF7EC",
          color: "#03543F",
        };
      case 2: // Ready for dispatch / Pickup
      case 3: // Dispatched
        return {
          backgroundColor: "#E1EFFE",
          color: "#1E429F",
        };
      case 5: // Order Cancelled
        return {
          backgroundColor: "#FDE8E8",
          color: "#9B1C1C",
        };
      default: // Awaiting approval (0) or unknown
        return {
          backgroundColor: "#FEF3C7",
          color: "#92400E",
        };
    }
  };

  const statusStyles = getStatusStyles(item?.status ?? 0);

  return (
    <View style={styles.orderItemContainer}>
      <View style={styles.orderItemHeader}>
        <Text style={styles.orderId}>
          {t("orderPage.orderId")} {formatId(item?.id)}
        </Text>
        <Text style={styles.orderDate}>
          {item?.createdAt ? (
            new Date(item?.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          ) : (
            <>-</>
          )}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.orderPriceStatusContainer}>
        <View style={styles.orderPriceItemsContainer}>
          <Text style={styles.orderPrice}>
            {item?.invoiceTotal > 0 ? (
              <>{formatEuropeNumbers(item?.invoiceTotal) + "€"}</>
            ) : (
              <>-</>
            )}
          </Text>
          <Text style={styles.orderItems}>
            {t("orderPage.for")}{" "}
            {item?.productDetails?.length > 0 && item?.productDetails?.length}{" "}
            {t("orderPage.items")}
          </Text>
        </View>
        <View style={styles.orderStatusContainer}>
          <Text style={[styles.orderStatus, statusStyles]}>
            {item?.status !== undefined && item?.status !== null ? (
              <>{getStatusLabel(item?.status)}</>
            ) : (
              <>-</>
            )}
          </Text>
          <Text style={styles.orderTimeAgo}>
            {getRelativeTime(item?.createdAt, t)}
          </Text>
        </View>
      </View>

      <View style={styles.orderButtonsContainer}>
        <TouchableOpacity
          style={styles.viewMoreButton}
          onPress={() => {
            //@ts-ignore
            dispatch(resetOrder())
            navigation.navigate("OrderView", { item: item });
          }}
        >
          <Text style={styles.viewMoreButtonText}>{t("orderPage.view")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => {
            //@ts-ignore
            dispatch(resetInvoice())
            navigation.navigate("OrderDetail", { item: item });
          }}
        >
          <Text style={styles.detailsButtonText}>{t("common.Invoice")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default OrderItem;
