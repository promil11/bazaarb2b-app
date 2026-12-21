import { IMAGE_BASE_URL } from "@envModule";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Modal,
  RefreshControl,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import { ScrollView } from "react-native-gesture-handler";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import styles from ".";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay";
import ConfirmDialogPopup from "../../components/ConfirmDialogPopup/ConfirmDialogPopup";
import BillingIcon from "../../components/Icons/Billing/BillingIcon";
import CrossIcon from "../../components/Icons/Cross/CrossIcon";
import ShippingIcon from "../../components/Icons/Shipping/Shipping";
import Loading from "../../components/Loading/Loading";
import PrimaryButton from "../../components/PrimaryButton/PrimaryButton";
import Search from "../../components/SearchBar/Search";
import { EuropeanCountries, orderStatusOption } from "../../constants/common.constants";
import { addToCart, clearCart, getCartListing } from "../../redux/slices/cart/cartSlice";
import { getOrderInfo, resetOrder } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { getInvoiceSummary } from "../../services/invoiceCalculations.tsx";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { formatEuropeNumbers, formatId, useScrollViewScrollToTopOnFocus } from "../../Util/Utilities";
import DownloadInvoiceButton from "./_component/downloadInvoiceButton.jsx";

const ItemsBagSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6zM3 6h18M16 10a4 4 0 0 1-8 0"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ReceiptSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM14 2v6h6M16 13H8M16 17H8"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CommentSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RepeatSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const getStatusStyles = (status: number) => {
  switch (status) {
    case 1:
    case 4:
      return {
        backgroundColor: "#DCFCE7",
        borderColor: "#86EFAC",
        color: "#166534",
        dotColor: "#16A34A",
      };
    case 2:
    case 3:
      return {
        backgroundColor: "#E0E7FF",
        borderColor: "#A5B4FC",
        color: "#1E3A8A",
        dotColor: "#223794",
      };
    case 5:
      return {
        backgroundColor: "#FEE2E2",
        borderColor: "#FCA5A5",
        color: "#991B1B",
        dotColor: "#EF4444",
      };
    default:
      return {
        backgroundColor: "#FEF3C7",
        borderColor: "#FDE68A",
        color: "#92400E",
        dotColor: "#D97706",
      };
  }
};

const OrderView = ({ route }: any) => {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const isWide = width >= 780;
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [addressInfo, setAddressInfo] = useState<any>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [disabledValue, setDisabledValue] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [addToCartModalVisible, setAddToCartModalVisible] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { netConnection } = useSelector((state: RootState) => state?.auth);
  const { orderInfo }: any = useSelector((state: RootState) => state.order);
  const { item } = route.params;
  const orderId = item?.id;
  const userType = session?.user?.roleName;
  const showDialog = () => setVisible(true);
  const scrollViewRef = useScrollViewScrollToTopOnFocus();

  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(64);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  const reStartOrderView = () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken &&
      orderId
    ) {
      dispatch(resetOrder(""));
      setLoading(true);
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getOrderInfo({ orderId, config }))
        .unwrap()
        .then(() => {})
        .catch(() => {
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    netConnection && reStartOrderView();
  }, [netConnection]);

  const openModal = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setModalVisible(true);
  };

  const closeOrderAgainPopup = () => {
    setVisible(false);
  };

  useEffect(() => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken &&
      orderId
    ) {
      dispatch(resetOrder(""));
      setLoading(true);
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getOrderInfo({ orderId, config }))
        .unwrap()
        .then(() => {})
        .catch(() => {
          setLoading(false);
        });
    }
  }, [session?.user?.status, orderId]);

  useEffect(() => {
    if (orderInfo) {
      try {
        const parsed = orderInfo?.addressDetails
          ? JSON.parse(orderInfo.addressDetails)
          : {};
        setAddressInfo({
          shippingAddress: parsed?.shippingAddress || parsed,
          billingAddress: parsed?.billingAddress || parsed,
        });
      } catch {
        setAddressInfo({});
      }
    }
  }, [orderInfo]);

  useEffect(() => {
    orderInfo && setLoading(false);
  }, [orderInfo]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (
        session &&
        session.user.status === "authenticated" &&
        session.user.accessToken &&
        orderId
      ) {
        const config = {
          accessToken: session.user.accessToken,
        };
        await dispatch(getOrderInfo({ orderId, config })).unwrap();
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    } finally {
      setRefreshing(false);
    }
  };

  //comment: This Functionality is using for price according to user Type 
  const getPriceForUserType = (product: any, _userType: any) => {
    try {
      return product?.price ? product?.price?.discount_total_price || product?.price?.total_price : null;
    } catch (error) {
      return null;
    }
  };

  const orderSummary = useMemo(() => {
    const productDetails = Array.isArray(orderInfo?.productDetails)
      ? orderInfo.productDetails
      : [];

    let parsedAddressDetails: any = {};
    let parsedCouponInfo: any = null;

    try {
      parsedAddressDetails = orderInfo?.addressDetails
        ? JSON.parse(orderInfo.addressDetails)
        : {};
    } catch {
      parsedAddressDetails = {};
    }

    try {
      parsedCouponInfo = orderInfo?.couponInfo
        ? JSON.parse(orderInfo.couponInfo)
        : null;
    } catch {
      parsedCouponInfo = null;
    }

    const billingCountry =
      parsedAddressDetails?.billingAddress?.country || parsedAddressDetails?.country;

    const pfandAmount = productDetails.reduce((total: any, prod: any) => {
      const isPfandApplicable =
        prod?.details?.pfand !== undefined && prod?.details?.pfand !== null
          ? Number(prod?.details?.pfand) > 0
          : (prod?.details?.cent === 0.25 || prod?.details?.cent === "0.25" || (Number(prod?.details?.cent) > 0 && prod?.details?.cent !== 1 && prod?.details?.cent !== "1"));
      if (!isPfandApplicable) return total;
      const pfandVal = Number(
        prod?.details?.pfand !== undefined && prod?.details?.pfand !== null
          ? prod.details.pfand
          : 0.25
      );
      return total + pfandVal * (Number(prod?.details?.unitCount) || 0) * (Number(prod?.quantityApplied) || 0);
    }, 0);

    const lineItems = productDetails.map((prod: any) => {
      const isVapesGas = prod?.product?.categoryInfo?.categorySlug === "vapes-gas";
      return {
        product: { excludeFromCoupon: isVapesGas },
        name: prod?.product?.name,
        quantity: prod?.quantityApplied,
        unitName: "Karton",
        details: prod?.details,
        unitPrice: {
          netAmount: Number(prod?.price) || Number(getPriceForUserType(prod?.details, userType)) || 0,
          taxRatePercentage: billingCountry === "DE" ? Number(prod?.vat) || 0 : 0,
        },
        discountPercentage:
          !isVapesGas && parsedCouponInfo?.discountType === "per"
            ? Number(parsedCouponInfo?.discountValue) || 0
            : 0,
      };
    });

    const summary = getInvoiceSummary({
      lineItems,
      address: {
        billingAddress: {
          country: billingCountry,
        },
      },
      totalPrice: {
        shippingFee: Number(orderInfo?.shippingFee) || 0,
      },
      pfand: {
        totalAmount: pfandAmount,
      },
      coupon:
        parsedCouponInfo?.discountType === "amt"
          ? { couponDiscount: Number(parsedCouponInfo?.couponDiscount ?? parsedCouponInfo?.discountValue) || 0 }
          : parsedCouponInfo,
    });

    return {
      ...summary,
      orderLineItems: summary.visibleLineItems.map((lineItem: any, index: any) => ({
        ...lineItem,
        sourceItem: productDetails[index],
      })),
    };
  }, [orderInfo, userType]);

  const handleSubmit = async () => {
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        setVisible(false);
        setDisabledValue(true);
        setAddToCartModalVisible(true);
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const items = Array.isArray(orderInfo?.productDetails)
          ? orderInfo.productDetails
          : [];
        await Promise.all(
          items.map((prod: any) => {
            const formValues = {
              productId: prod?.product?.id,
              quantity: prod?.quantityApplied,
            };
            return dispatch(addToCart({ formValues, config })).unwrap();
          }),
        );
        //@ts-ignore
        await dispatch(getCartListing(config));
        setDisabledValue(false);
        setAddToCartModalVisible(false);
        closeOrderAgainPopup();
        toast.show(`${t("toast.ProductAddedInTheCart")}`, {
          type: "success",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
        navigation.navigate("Home");
      }
    } catch (error: any) {
      setDisabledValue(false);
      setAddToCartModalVisible(false);
      toast.show(`${error?.message || error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const handleYesButton = async (value: any) => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      if (value) {
        handleSubmit();
      } else if (!value) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        dispatch(clearCart(config))
          .unwrap()
          .then(() => {
            handleSubmit();
          })
          .catch((error) =>
            toast.show(`${error?.message}`, {
              type: "danger",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            }),
          );
      }
    }
  };

  const popupHandler = () => {
    setShowConfirmAlert(true);
    showDialog();
  };

  const getUnitPriceForUserType = (product: any) => {
    try {
      const prices = product?.price;
      return prices ? prices?.discount_unit_price || prices?.unit_price : null;
    } catch {
      return null;
    }
  };

  const getStatusLabel = (status: any) => {
    const statusOption = orderStatusOption.find((option) => option.value === status);
    return statusOption ? statusOption.label : "Unknown";
  };

  const renderAddressDetails = (addr: any) => {
    if (!addr || (!addr.streetAddress && !addr.firstName)) {
      return (
        <Text style={styles.subAddressDisplay}>
          {t("orderPage.Details.YourDeliveryLocation")}
        </Text>
      );
    }
    const countryLabel = EuropeanCountries.find((c) => c.value == addr.country)?.label || addr.country;
    return (
      <>
        {(addr.firstName || addr.lastName) && (
          <Text style={styles.addressDisplay}>
            {[addr.firstName, addr.lastName].filter(Boolean).join(" ")}
          </Text>
        )}
        {addr.companyName ? (
          <Text style={[styles.subAddressDisplay, { fontWeight: "600", color: "#334155" }]}>
            {addr.companyName}
          </Text>
        ) : null}
        {addr.streetAddress ? (
          <Text style={styles.subAddressDisplay}>{addr.streetAddress}</Text>
        ) : null}
        <Text style={styles.subAddressDisplay}>
          {[addr.town, countryLabel, addr.zipcode].filter(Boolean).join(", ")}
        </Text>
      </>
    );
  };

  const statusColors = getStatusStyles(item?.status);
  const itemCount = orderInfo?.productDetails?.length || 0;

  return (
    <View style={styles.screenRoot}>
      {loading ? (
        <Loading title={`${t("loading.OrderDetailIsFetching")}...`} />
      ) : orderInfo ? (
        <>
          <View style={styles.container}>
            <CollapsibleHeaderOverlay
              headerTranslateY={headerTranslateY}
              headerOpacity={headerOpacity}
              onLayout={onHeaderLayout}
            >
              <LinearGradient
                colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
                style={styles.headerGradient}
              >
                <View style={styles.searchContainer}>
                  <Search showArrow={true} showMenu={false} searchShow={false} />
                </View>
              </LinearGradient>
            </CollapsibleHeaderOverlay>

            <ScrollView
              showsVerticalScrollIndicator={false}
              ref={scrollViewRef}
              onScroll={onScroll}
              scrollEventThrottle={16}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  progressViewOffset={headerHeight}
                />
              }
              contentContainerStyle={[
                styles.scrollContent,
                { paddingTop: headerHeight + 4 },
              ]}
            >
              {/* Hero Order Banner */}
              <LinearGradient
                colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroCard}
              >
                <View style={styles.heroTopRow}>
                  <View style={styles.heroOrderIdBadge}>
                    <Text style={styles.heroOrderIdText}>
                      {t("orderPage.order")} {formatId(item?.id)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadgePill,
                      {
                        backgroundColor: statusColors.backgroundColor,
                        borderColor: statusColors.borderColor,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: statusColors.dotColor },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: statusColors.color },
                      ]}
                    >
                      {item?.status !== undefined && item?.status !== null
                        ? getStatusLabel(item?.status)
                        : "-"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.heroTitle}>
                  {t("orderPage.order")} Details
                </Text>
                <Text style={styles.heroSubtitle}>
                  {t("orderPage.Details.placedOn")}{" "}
                  {item?.createdAt
                    ? new Date(item?.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "-"}
                </Text>

                <View style={styles.heroStatsRow}>
                  <View style={styles.heroStatBlock}>
                    <Text style={styles.heroStatLabel}>Items</Text>
                    <Text style={styles.heroStatValue}>{itemCount}</Text>
                  </View>
                  <View style={[styles.heroStatBlock, { alignItems: "flex-end" }]}>
                    <Text style={styles.heroStatLabel}>
                      {t("orderPage.Details.total")}
                    </Text>
                    <Text style={styles.heroStatValue}>
                      € {formatEuropeNumbers(orderSummary?.grandTotalAmount)}
                    </Text>
                  </View>
                </View>
              </LinearGradient>

              {/* Ordered Items */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionHeaderLeft}>
                    <View style={styles.sectionIconBadge}>
                      <ItemsBagSvg />
                    </View>
                    <Text style={styles.sectionTitle}>Ordered Items</Text>
                  </View>
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>{itemCount}</Text>
                  </View>
                </View>

                {orderInfo?.productDetails.map((prod: any, index: any) => {
                  const unitPrice = getUnitPriceForUserType(prod.details);
                  const imagePath =
                    prod?.product?.images?.find((img: any) => img?.primaryImage)
                      ?.imagePath ||
                    prod?.product?.images?.[0]?.imagePath ||
                    "images/default-pro.jpg";
                  return (
                    <View style={styles.productRowCard} key={prod?.product?.id ?? index}>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        style={styles.subCard}
                        onPress={() => openModal(`${IMAGE_BASE_URL}/${imagePath}`)}
                      >
                        <FastImage
                          style={styles.additionStretch}
                          source={{ uri: `${IMAGE_BASE_URL}/${imagePath}` }}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>

                      <View style={styles.productDisplayContainer}>
                        <Text style={styles.productDisplayText} numberOfLines={2}>
                          {prod?.product?.name}
                        </Text>

                        {prod?.details?.unitCount && unitPrice !== null ? (
                          <Text style={styles.unitPriceMeta}>
                            {`${prod?.details?.unitCount} × ${unitPrice} €`}
                          </Text>
                        ) : null}

                        <View style={styles.priceDisplayContainer}>
                          <Text style={styles.priceDisplay}>
                            € {formatEuropeNumbers(prod?.totalAmount)}
                          </Text>
                          <View style={styles.qtyPill}>
                            <Text style={styles.qtyPillText}>
                              {t("orderPage.Details.Quantity")} {prod?.quantityApplied}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Price Summary */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionHeaderLeft}>
                    <View style={styles.sectionIconBadge}>
                      <ReceiptSvg />
                    </View>
                    <Text style={styles.sectionTitle}>Price Summary</Text>
                  </View>
                </View>

                <View style={styles.priceDetails}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>
                      {t("orderPage.Details.Subtotal")}:
                    </Text>
                    <Text style={styles.priceValue}>
                      € {formatEuropeNumbers(orderSummary?.subtotalBeforeDiscount)}
                    </Text>
                  </View>

                  {orderSummary?.totalDiscountAmount > 0 && (
                    <View style={styles.priceRow}>
                      <Text style={[styles.priceLabel, { color: "#15803D" }]}>
                        {t("orderPage.Details.Discount")}:
                      </Text>
                      <Text style={[styles.priceValue, { color: "#16A34A" }]}>
                        - € {formatEuropeNumbers(orderSummary?.totalDiscountAmount)}
                      </Text>
                    </View>
                  )}

                  {orderSummary?.totalTaxAmount > 0 && (
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>{t("common.tax")}:</Text>
                      <Text style={styles.priceValue}>
                        € {formatEuropeNumbers(orderSummary?.totalTaxAmount)}
                      </Text>
                    </View>
                  )}

                  {orderSummary?.pfandAmount > 0 && (
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>
                        zzgl. {t("common.productDetails.Cent")} (incl.{" "}
                        {Math.round(orderSummary?.pfandTaxRatePercentage || 19)}% VAT):
                      </Text>
                      <Text style={styles.priceValue}>
                        € {formatEuropeNumbers(orderSummary?.pfandAmount)}
                      </Text>
                    </View>
                  )}

                  {orderSummary?.kastenpfandAmount > 0 && (
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>
                        zzgl. {t("common.productDetails.Kastenpfand") || "Kastenpfand"}{" "}
                        (incl.{" "}
                        {Math.round(orderSummary?.kastenpfandTaxRatePercentage || 19)}% VAT):
                      </Text>
                      <Text style={styles.priceValue}>
                        € {formatEuropeNumbers(orderSummary?.kastenpfandAmount)}
                      </Text>
                    </View>
                  )}

                  {orderSummary?.shippingAmount > 0 && (
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>{t("common.shippingFee")}:</Text>
                      <Text style={styles.priceValue}>
                        € {formatEuropeNumbers(orderSummary?.shippingAmount)}
                      </Text>
                    </View>
                  )}

                  <View style={[styles.priceRow, { borderBottomWidth: 0 }]}>
                    <Text style={styles.priceLabel}>
                      {t("orderPage.Details.PaymentMethod")}:
                    </Text>
                    <View style={styles.paymentPill}>
                      <Text style={styles.paymentPillText}>COD</Text>
                    </View>
                  </View>

                  <View style={styles.priceRowTotal}>
                    <View style={styles.priceRowInnerTotal}>
                      <Text style={styles.totalLabelText}>
                        {t("orderPage.Details.total")}:
                      </Text>
                      <Text style={styles.totalValueText}>
                        € {formatEuropeNumbers(orderSummary?.grandTotalAmount)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Customer Comments */}
              {!!orderInfo?.customerComments && (
                <View style={styles.sectionCard}>
                  <View style={styles.sectionHeaderRow}>
                    <View style={styles.sectionHeaderLeft}>
                      <View style={styles.sectionIconBadge}>
                        <CommentSvg />
                      </View>
                      <Text style={styles.sectionTitle}>
                        {t("orderPage.yourComment")}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.commentBox}>
                    <Text style={styles.commentText}>{orderInfo.customerComments}</Text>
                  </View>
                </View>
              )}

              {/* Addresses */}
              <View style={styles.sectionCard}>
                <View style={[styles.addressesGrid, isWide && styles.addressesGridWide]}>
                  <View style={styles.addressBlock}>
                    <View style={styles.addressLabelRow}>
                      <View style={styles.deliveryLocationContainer}>
                        <ShippingIcon />
                      </View>
                      <Text style={styles.addressRoleTitle}>
                        {t("orderPage.Details.ShippingAddress")}
                      </Text>
                    </View>
                    {renderAddressDetails(addressInfo.shippingAddress)}
                  </View>

                  <View style={styles.addressBlock}>
                    <View style={styles.addressLabelRow}>
                      <View
                        style={[
                          styles.deliveryLocationContainer,
                          styles.billingLocationContainer,
                        ]}
                      >
                        <BillingIcon />
                      </View>
                      <Text style={styles.addressRoleTitle}>
                        {t("orderPage.Details.BillingAddress")}
                      </Text>
                    </View>
                    {renderAddressDetails(addressInfo?.billingAddress)}
                  </View>
                </View>
              </View>

              {orderInfo?.invoiceId ? (
                <View style={styles.actionsStack}>
                  <DownloadInvoiceButton
                    invoiceId={orderInfo?.invoiceId}
                    session={session}
                    lexUserId={orderInfo?.userDetails?.lexofficeuserId}
                    documentLexId={orderInfo?.invoiceDocumentId}
                    key={orderInfo?.invoiceDocumentId}
                  />
                </View>
              ) : null}
            </ScrollView>

            <View
              style={[
                styles.bottomActionBar,
                { paddingBottom: Math.max(insets.bottom, 14) },
              ]}
            >
              <View style={styles.bottomActionInner}>
                <PrimaryButton
                  onPress={popupHandler}
                  loadingText="Wait..."
                  style={styles.button}
                  width="100%"
                  disabled={disabledValue}
                >
                  <View style={styles.buttonInnerRow}>
                    <RepeatSvg />
                    <Text style={styles.orderAgainBtnText}>
                      {t("orderPage.Details.OrderAgain")}
                    </Text>
                  </View>
                </PrimaryButton>
              </View>
            </View>
          </View>

          {showConfirmAlert ? (
            <ConfirmDialogPopup
              visible={visible}
              title={t("popupmessage.OrderAgain")}
              message={t("popupmessage.ProductAgainOrderMsg")}
              confirmText={t("popupmessage.AppendToCart")}
              cancelText={t("popupmessage.ReplaceProductToCart")}
              onConfirm={() => handleYesButton(true)}
              onCancel={() => handleYesButton(false)}
              closeOrderAgainPopup={closeOrderAgainPopup}
            />
          ) : null}

          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <CrossIcon />
                </TouchableOpacity>
                {selectedImage && (
                  <Image
                    style={styles.fullImage}
                    source={{ uri: selectedImage }}
                  />
                )}
              </View>
            </View>
          </Modal>

          <Modal
            transparent={true}
            animationType="fade"
            visible={addToCartModalVisible}
            onRequestClose={() => setAddToCartModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContentAddToCart}>
                <FastImage
                  source={require("../../assets/images/AddingToCart.jpg")}
                  style={styles.image}
                  resizeMode="contain"
                />
                <Text style={styles.text}>{t("common.PleaseWaitAddingCart")}...</Text>
              </View>
            </View>
          </Modal>
        </>
      ) : (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View />
        </ScrollView>
      )}
    </View>
  );
};

export default OrderView;
