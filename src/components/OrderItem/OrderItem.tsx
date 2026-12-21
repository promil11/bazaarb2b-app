import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useDispatch } from "react-redux";
import { orderStatusOption } from "../../constants/common.constants";
import { resetInvoice, resetOrder } from "../../redux/slices/order/orderSlice";
import { AppDispatch } from "../../redux/store";
import {
  formatEuropeNumbers,
  formatId,
  getRelativeTime,
} from "../../Util/Utilities";
import styles from "./index";

const BagBadgeIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z"
      stroke="#223794"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 6H21"
      stroke="#223794"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10"
      stroke="#223794"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EyeIcon = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const InvoiceIcon = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M14 2V8H20M16 13H8M16 17H8M10 9H8"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const OrderItem = React.memo(({ item }: any) => {
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  const getStatusLabel = (status: any) => {
    const statusOption = orderStatusOption.find(
      (option) => option.value === status,
    );
    return statusOption ? statusOption.label : "Unknown";
  };

  const getStatusStyles = (status: number) => {
    switch (status) {
      case 1: // Order approved
      case 4: // Delivered / Picked up
        return {
          backgroundColor: "#F0FDF4",
          borderColor: "#BBF7D0",
          color: "#15803D",
          dotColor: "#16A34A",
        };
      case 2: // Ready for dispatch / Pickup
      case 3: // Dispatched
        return {
          backgroundColor: "#EEF2FF",
          borderColor: "#C7D2FE",
          color: "#223794",
          dotColor: "#223794",
        };
      case 5: // Order Cancelled
        return {
          backgroundColor: "#FEF2F2",
          borderColor: "#FECACA",
          color: "#DC2626",
          dotColor: "#EF4444",
        };
      default: // Awaiting approval (0) or unknown
        return {
          backgroundColor: "#FFFBEB",
          borderColor: "#FDE68A",
          color: "#B45309",
          dotColor: "#D97706",
        };
    }
  };

const getItemsCount = (order: any): number => {
  if (Array.isArray(order?.productDetails)) return order.productDetails.length;
  if (typeof order?.productDetails === "string") {
    try {
      const parsed = JSON.parse(order.productDetails);
      if (Array.isArray(parsed)) return parsed.length;
    } catch {
      // Ignore invalid JSON
    }
  }
  const directCount =
    order?.totalItems ??
    order?.itemsCount ??
    order?.itemCount ??
    order?.totalProducts ??
    order?.productsCount ??
    order?.productCount ??
    order?.orderItemsCount;
  if (typeof directCount === "number" && directCount >= 0) return directCount;
  if (
    typeof directCount === "string" &&
    directCount.trim() !== "" &&
    !Number.isNaN(Number(directCount))
  ) {
    return Number(directCount);
  }
  for (const key of [
    "orderItems",
    "order_items",
    "items",
    "products",
    "orderDetails",
  ]) {
    if (Array.isArray(order?.[key])) return order[key].length;
  }
  return -1;
};

  const statusStyles = getStatusStyles(item?.status ?? 0);
  const itemsCount = getItemsCount(item);

  return (
    <View style={styles.orderItemContainer}>
      <View style={styles.orderItemHeader}>
        <View style={styles.orderIconBadge}>
          <BagBadgeIcon />
        </View>
        <View style={styles.orderTitleBlock}>
          <Text style={styles.orderId} numberOfLines={1}>
            {t("orderPage.orderId")} {formatId(item?.id)}
          </Text>
          <View style={styles.orderMetaHeaderRow}>
            <Text style={styles.orderTimeAgo} numberOfLines={1}>
              {getRelativeTime(item?.createdAt, t)}
            </Text>
            <View
              style={[
                styles.orderStatusPill,
                {
                  backgroundColor: statusStyles.backgroundColor,
                  borderColor: statusStyles.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusStyles.dotColor },
                ]}
              />
              <Text
                style={[styles.orderStatus, { color: statusStyles.color }]}
                numberOfLines={1}
              >
                {item?.status !== undefined && item?.status !== null
                  ? getStatusLabel(item?.status)
                  : "-"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.orderSummaryStrip}>
        <View style={styles.orderMetaCol}>
          <Text style={styles.orderDate} numberOfLines={1}>
            {item?.createdAt
              ? new Date(item?.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "-"}
          </Text>
          {itemsCount > 0 && (
            <View style={styles.itemsCountPill}>
              <Text style={styles.orderItems}>
                {itemsCount} {t("orderPage.items")}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.orderTotalCol}>
          <Text style={styles.orderPrice}>
            {item?.invoiceTotal > 0
              ? `${formatEuropeNumbers(item?.invoiceTotal)} €`
              : "-"}
          </Text>
        </View>
      </View>

      <View style={styles.orderButtonsContainer}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.viewMoreButton}
          onPress={() => {
            //@ts-ignore
            dispatch(resetOrder());
            navigation.navigate("OrderView", { item: item });
          }}
        >
          <EyeIcon />
          <Text style={styles.viewMoreButtonText}>{t("orderPage.view")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.detailsButton}
          onPress={() => {
            //@ts-ignore
            dispatch(resetInvoice());
            navigation.navigate("OrderDetail", { item: item });
          }}
        >
          <InvoiceIcon />
          <Text style={styles.detailsButtonText}>{t("common.Invoice")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default OrderItem;
