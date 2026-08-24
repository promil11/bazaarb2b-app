import { IMAGE_BASE_URL } from "@envModule";
import { useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, Modal, RefreshControl, Text, TouchableOpacity, View, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FastImage from "react-native-fast-image";
import { ScrollView } from "react-native-gesture-handler";
import LinearGradient from "react-native-linear-gradient";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import styles from ".";
import ConfirmDialogPopup from "../../components/ConfirmDialogPopup/ConfirmDialogPopup";
import BillingIcon from "../../components/Icons/Billing/BillingIcon";
import CrossIcon from "../../components/Icons/Cross/CrossIcon";
import ShippingIcon from "../../components/Icons/Shipping/Shipping";
import PrimaryButton from "../../components/PrimaryButton/PrimaryButton";
import Search from "../../components/SearchBar/Search";
import { orderStatusOption, windowWidth, } from "../../constants/common.constants";
import { addToCart, clearCart, getCartListing, } from "../../redux/slices/cart/cartSlice";
import { getOrderInfo, resetOrder } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";
import Loading from "../../components/Loading/Loading";
import { COLOURS } from "../../Util/Color";
import { formatEuropeNumbers, formatId, useScrollViewScrollToTopOnFocus, } from "../../Util/Utilities";
import DownloadInvoiceButton from "./_component/downloadInvoiceButton.jsx";
import { getInvoiceSummary } from "../../services/invoiceCalculations.tsx";

const OrderView = ({ route }: any) => {
  // const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [totalVat, setTotalVat] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [couponInfo, setCouponInfo] = useState<any>([]);
  const [addressInfo, setAddressInfo] = useState<any>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // State to store the image URL
  const [disabledValue, setDisabledValue] = useState(false)
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [addToCartModalVisible, setAddToCartModalVisible] = useState(false)
  const [pFand, setpFand] = useState(0);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { netConnection } = useSelector((state: RootState) => state?.auth);
  const { orderInfo }: any = useSelector((state: RootState) => state.order);
  const { item } = route.params;
  const orderId = item?.id;
  const isTablet = windowWidth >= 600
  const userType = session?.user?.roleName;
  const showDialog = () => setVisible(true);
  const handleCancel = () => setVisible(false);
  const scrollViewRef = useScrollViewScrollToTopOnFocus();
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  const reStartOrderView = () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
      && orderId) {
      dispatch(resetOrder(""));
      setLoading(true);
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getOrderInfo({ orderId, config }))
        .unwrap()
        .then((res) => { })
        .catch((error) => { setLoading(false) });
    } else {
    }
  }


  useEffect(() => {
    netConnection && reStartOrderView();
  }, [netConnection]);

  const openModal = (imageUrl: any) => {
    setSelectedImage(imageUrl); // Set the image URL
    setModalVisible(true); // Show the modal
  };

  const closeOrderAgainPopup = () => {
    setVisible(false)
  }
  //comment: This UseEffect is using for calculating VAT in order
  useEffect(() => {
    let totalVat = 0;
    const calculatedVat = orderInfo?.productDetails?.reduce(
      (acc: any, item: any) => {
        const isPfandApplicable =
          item.details?.pfand !== undefined && item.details?.pfand !== null
            ? Number(item.details.pfand) > 0
            : (item.details?.cent === 0.25 || item.details?.cent === "0.25" || (Number(item.details?.cent) > 0 && item.details?.cent !== 1 && item.details?.cent !== "1"));
        if (isPfandApplicable) {
          const pfandVal = Number(
            item.details?.pfand !== undefined && item.details?.pfand !== null
              ? item.details.pfand
              : 0.25
          );
          totalVat =
            totalVat + item?.details?.unitCount * pfandVal * item?.quantityApplied;
        }
        const vatPercentage = item?.vat || 0;
        const priceForUserType =
          parseFloat(getPriceForUserType(item?.details, userType)) || 0;

        const itemVat =
          (vatPercentage / 100) * priceForUserType * item?.quantityApplied;
        return acc + itemVat;
      },
      0
    );
    let addressDetailsForThisOrder: any = {};
    if (orderInfo) {
      addressDetailsForThisOrder = JSON.parse(
        orderInfo?.addressDetails,
      )?.billingAddress;
    }
    setpFand(totalVat);
    setTotalVat(addressDetailsForThisOrder?.country == "DE" ? calculatedVat : 0,);
  }, [orderInfo?.productDetails?.length, orderInfo]);

  //comment: This UseEffect is using for get Order Information by dispatch getOrderInfo API
  useEffect(() => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
      && orderId) {
      dispatch(resetOrder(""));
      setLoading(true);
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getOrderInfo({ orderId, config }))
        .unwrap()
        .then((res) => { })
        .catch((error) => { setLoading(false) });
    } else {
    }
  }, [session?.user?.status, orderId]);

  //comment: This UseEffect is using for setCouponInfo, setAddressInfo, setSubTotal values to state container
  useEffect(() => {
    if (orderInfo) {
      setCouponInfo(JSON.parse(orderInfo?.couponInfo));

      setAddressInfo({
        //@ts-ignore
        shippingAddress:
          JSON.parse(orderInfo?.addressDetails)?.shippingAddress ||
          JSON.parse(orderInfo?.addressDetails),
        billingAddress:
          JSON.parse(orderInfo?.addressDetails)?.billingAddress ||
          JSON.parse(orderInfo?.addressDetails),
      });
      const subtotal = orderInfo?.productDetails.reduce(
        (total: any, key: any) => {
          const priceForUserType = parseFloat(
            getPriceForUserType(key.details, userType)
          );
          return (
            total +
            (priceForUserType ? priceForUserType * key?.quantityApplied : 0)
          );
        },
        0
      );
      setSubTotal(subtotal);

    }
  }, [orderInfo]);

  useEffect(() => {
    orderInfo && setLoading(false);
  }, [orderInfo])

  //comment: This Functionality is using for refresh the Screen cause get order info API again calling 
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (session && session.user.status === "authenticated" && session.user.accessToken && orderId) {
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
        successColor: "green"
      })
    } finally {
      setRefreshing(false);
    }
  };

  //comment: This Functionality is using for price according to user Type 
  const getPriceForUserType = (product: any, userType: any) => {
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

    const pfandAmount = productDetails.reduce((total: any, item: any) => {
      const isPfandApplicable =
        item?.details?.pfand !== undefined && item?.details?.pfand !== null
          ? Number(item?.details?.pfand) > 0
          : (item?.details?.cent === 0.25 || item?.details?.cent === "0.25" || (Number(item?.details?.cent) > 0 && item?.details?.cent !== 1 && item?.details?.cent !== "1"));
      if (!isPfandApplicable) return total;
      const pfandVal = Number(
        item?.details?.pfand !== undefined && item?.details?.pfand !== null
          ? item.details.pfand
          : 0.25
      );
      return total + pfandVal * (Number(item?.details?.unitCount) || 0) * (Number(item?.quantityApplied) || 0);
    }, 0);

    const lineItems = productDetails.map((item: any) => {
      const isVapesGas = item?.product?.categoryInfo?.categorySlug === "vapes-gas";
      return {
        product: { excludeFromCoupon: isVapesGas },
        name: item?.product?.name,
        quantity: item?.quantityApplied,
        unitName: "Karton",
        details: item?.details,
        unitPrice: {
          netAmount: Number(item?.price) || Number(getPriceForUserType(item?.details, userType)) || 0,
          taxRatePercentage: billingCountry === "DE" ? Number(item?.vat) || 0 : 0,
        },
        discountPercentage:
          !isVapesGas && parsedCouponInfo?.discountType === "per"
            ? Number(parsedCouponInfo?.discountValue) || 0
            : 0,
      }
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


  //comment: handle function for submit values filled in input field 
  const handleSubmit = async () => {
    try {
      setDisabledValue(true)
      setAddToCartModalVisible(true)
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        let response = false;
        orderInfo?.productDetails.map((key: any, i: any) => {
          const formValues = {
            productId: key?.product?.id,
            quantity: key?.quantityApplied,
          };
          const config = {
            accessToken: session?.user?.accessToken,
          };
          dispatch(addToCart({ formValues, config }))
            .unwrap()
            .then((res) => {
              response = true;
              const config = {
                accessToken: session?.user?.accessToken,
              };
              //@ts-ignore
              dispatch(getCartListing(config)).then((res: any) => {
                setDisabledValue(false)
                setAddToCartModalVisible(false)
                navigation.navigate("Home");
              }).catch((error: any) => {
                setDisabledValue(false)
                setAddToCartModalVisible(false)
                toast.show(`${error}`, {
                  type: "danger",
                  placement: "bottom",
                  duration: 2000,
                  animationType: "zoom-in",
                  successColor: "green"
                })
              })
              handleCancel();

            })
            .catch((error) => {
              setDisabledValue(false)
              setAddToCartModalVisible(false)
              toast.show(`${error?.message}`, {
                type: "danger",
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
                successColor: "green"
              })
            }
            );
        });
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      })
    }
  };

  //comment: handle function for confirmation wheather to order again by replacing the cart or appendingin cart 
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
          .then((res) => {
            handleSubmit();
          })
          .catch((error) =>
            toast.show(`${error?.message}`, {
              type: "danger",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
              successColor: "green"
            })
          );
      }
    }
  };

  //comment: handle function for popup Order Again Modal 
  const popupHandler = (type: any) => {
    setShowConfirmAlert(true);
    showDialog();
  };

  //comment: handle function for calculating Discount
  const calculateDiscount = (
    invoiceTotal: any,
    discountType: any,
    discountValue: any
  ) => {
    if (discountType === "per") {
      const discountAmount = (invoiceTotal * discountValue) / 100;
      return discountAmount;
    } else if (discountType === "amt") {
      return discountValue;
    } else {
      return 0;
    }
  };

  const getUnitPriceForUserType = (product: any, userType: any) => {
    try {
      let userTypeKey = userType
        ? userType?.toString()?.replace(/ /g, "_")
        : "default";
      const prices = product?.price;
      return prices ? (prices?.discount_unit_price || prices?.unit_price) : null;
    } catch (error) {
      return null;
    }
  };


  //comment: handle function for get status Label  
  const getStatusLabel = (status: any) => {
    const statusOption = orderStatusOption.find(
      (option) => option.value === status
    );
    return statusOption ? statusOption.label : "Unknown";
  };

  return (
    // <View style={{ flex: 1, backgroundColor: '#FFFFFF', paddingBottom: insets.bottom }}>
    //   {loading ? (
    //     <View style={[styles.containerLoading, { paddingTop: insets.top }]}>
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      {loading ? (
        <Loading title={`${t("loading.OrderDetailIsFetching")}...`} />
      ) : orderInfo ? (
        <>
          <View style={styles.container}>
            <LinearGradient
              colors={["#F1ECFF", "#FFFFFF"]}
              style={[styles.headerGradient]}
            >
              <View
                style={styles.searchContainer}
              >
                <Search
                  showArrow={true}
                  showMenu={false}
                  searchShow={false}
                />
              </View>
            </LinearGradient>
            <View
              style={styles.contentContainer}
            >
              <Text
                style={styles.orderTextHeader}
              >
                {t("orderPage.order")} Details
              </Text>
              <View style={styles.orderSubHeader}>
                <Text
                  style={styles.orderDetail}
                >
                  {t("orderPage.order")} {formatId(item?.id)}{" "}
                  {t("orderPage.Details.placedOn")}{" "}
                  {item?.createdAt ? (
                    new Date(item?.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  ) : (
                    <>-</>
                  )}{" "}
                  {t("orderPage.Details.currently")}{" "}
                  {item?.status !== undefined && item?.status !== null ? (
                    <>{getStatusLabel(item?.status)}</>
                  ) : (
                    <>-</>
                  )}
                </Text>
              </View>
              <View style={[styles.orderTitle]}>
                <Text style={{ color: "#555555", paddingHorizontal: 10, fontSize: isTablet ? 18 : 14 }}>
                  {t("orderPage.orderId")} - {formatId(item?.id)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  ref={scrollViewRef}
                >
                  {orderInfo?.productDetails.map((item: any, index: any) => {
                    return (
                      <View style={[styles.card, styles.additionCard]} key={index}>
                        <View style={{ width: "30%" }}>
                          <TouchableOpacity
                            style={styles.subCard}
                            onPress={() =>
                              openModal(`${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`)
                            }
                          >
                            <FastImage
                              style={styles.additionStretch}
                              source={{
                                uri: `${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
                              }}
                              resizeMode="contain"
                            />
                          </TouchableOpacity>
                        </View>

                        <View
                          style={styles.productDisplayContainer}
                        >
                          <View>
                            <Text
                              style={styles.productDisplayText}
                              numberOfLines={2}
                            >
                              {isTablet ? item?.product?.name?.length > 60
                                ? `${item?.product?.name}`.slice(0, 60) + "..."
                                : `${item?.product?.name}` : item?.product?.name?.length > 30
                                ? `${item?.product?.name}`.slice(0, 30) + "..."
                                : `${item?.product?.name}`}
                            </Text>
                          </View>

                          <View>
                            <Text style={{ color: "#64748B", fontSize: 12, fontFamily: "SF Pro Text", marginTop: 2 }}>
                              {`(${item?.details?.unitCount} x ${getUnitPriceForUserType(item.details, userType)} €)`}
                            </Text>
                          </View>

                          <View
                            style={styles.priceDisplayContainer}
                          >
                            <View>
                              <Text style={styles.priceDisplay}>
                                € {formatEuropeNumbers(item?.totalAmount)}
                              </Text>
                            </View>
                            <View style={{ backgroundColor: "#F1F5F9", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8 }}>
                              <Text style={{ color: "#475569", fontWeight: "700", fontSize: 12, fontFamily: "SF Pro Text" }}>
                                {t("orderPage.Details.Quantity")} {item?.quantityApplied}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    );
                  })}

                  <View style={[styles.orderTitle]}>
                    <View style={styles.priceDetails}>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>
                          {t("orderPage.Details.Subtotal")}:
                        </Text>
                        <Text style={styles.priceValue}>
                          € {formatEuropeNumbers(orderSummary?.subtotalBeforeDiscount)}
                        </Text>
                      </View>
                      {orderSummary?.totalDiscountAmount == 0 ? (
                        ""
                      ) : (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>{t("orderPage.Details.Discount")}:</Text>
                          <Text style={styles.priceValue}>
                            -{" "}
                            {formatEuropeNumbers(
                              orderSummary?.totalDiscountAmount)}{" "}
                            €
                          </Text>
                        </View>
                      )}
                      {orderSummary?.totalTaxAmount > 0 && <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>{t("common.tax")}:</Text>
                        <Text style={styles.priceValue}>
                          € {orderSummary?.totalTaxAmount ? formatEuropeNumbers(orderSummary?.totalTaxAmount) : 0}{" "}
                        </Text>
                      </View>}
                      {orderSummary?.pfandAmount > 0 ? (<View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>zzgl. {t("common.productDetails.Cent")} (incl. {Math.round(orderSummary?.pfandTaxRatePercentage || 19)}% VAT):</Text>
                        <Text style={styles.priceValue}>
                          € {formatEuropeNumbers(orderSummary?.pfandAmount)}
                        </Text>
                      </View>) : null}
                      {orderSummary?.kastenpfandAmount > 0 ? (<View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>zzgl. {t("common.productDetails.Kastenpfand") || "Kastenpfand"} (incl. {Math.round(orderSummary?.kastenpfandTaxRatePercentage || 19)}% VAT):</Text>
                        <Text style={styles.priceValue}>
                          € {formatEuropeNumbers(orderSummary?.kastenpfandAmount)}
                        </Text>
                      </View>) : null}
                      {orderSummary?.shippingAmount > 0 && <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>{t("common.shippingFee")}:</Text>
                        <Text style={styles.priceValue}>
                          {orderSummary?.shippingAmount ? formatEuropeNumbers(orderSummary?.shippingAmount) : 0}{" "}€
                        </Text>
                      </View>}
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>
                          {t("orderPage.Details.PaymentMethod")}:
                        </Text>
                        <Text style={styles.priceValue}>COD</Text>
                      </View>

                      <View style={styles.priceRowTotal}>
                        <View
                          style={styles.priceRowInnerTotal}
                        >
                          <Text style={[styles.priceLabel, { fontSize: 16, fontWeight: "800", color: "#223794" }]}>
                            {t("orderPage.Details.total")}:
                          </Text>
                          <Text style={[styles.priceValue, { fontSize: 16, fontWeight: "800", color: "#223794" }]}>
                            € {formatEuropeNumbers(orderSummary?.grandTotalAmount)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {orderInfo?.customerComments && (
                    <View style={{ paddingTop: 20 }}>
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: '400',
                          paddingBottom: 12,
                          marginBottom: 12,
                          borderBottomWidth: 1,
                          borderBottomColor: '#D1D5DB',
                          textTransform: 'uppercase',
                          color: "#2b2a2aff"
                        }}
                      >
                        {t("orderPage.yourComment")}
                      </Text>

                      <Text style={{ color: "#2b2a2aff" }}>{orderInfo?.customerComments ? orderInfo?.customerComments : "Hello this is testing comments"}</Text>
                      <Text
                        style={{
                          borderBottomWidth: 1,
                          borderBottomColor: '#D1D5DB',
                          marginBottom: 10
                        }}
                      >
                      </Text>

                    </View>
                  )}


                  <View
                    style={[
                      styles.orderTitle,
                      { marginTop: 15, paddingHorizontal: 10 },
                    ]}
                  >
                    <View style={{ paddingVertical: 10 }}>
                      <View>
                        <Text
                          style={styles.shippingAddressContainer}
                        >
                          {t("orderPage.Details.ShippingAddress")}
                        </Text>
                        <TouchableOpacity>
                          <View style={styles.addressAlign}>
                            <View style={styles.subAddressAlign}>
                              <View style={styles.deliveryLocationContainer}>
                                <ShippingIcon />
                              </View>
                              {addressInfo.shippingAddress ? (
                                <>
                                  <View>
                                    <Text style={styles.addressDisplay}>
                                      {`${addressInfo.shippingAddress.streetAddress}`}
                                    </Text>
                                    <Text style={styles.subAddressDisplay}>
                                      {`${addressInfo?.shippingAddress?.zipcode}, ${addressInfo.shippingAddress?.firstName}`}
                                    </Text>
                                  </View>
                                </>
                              ) : (
                                <Text>
                                  {t("orderPage.Details.YourDeliveryLocation")}
                                </Text>
                              )}
                            </View>
                          </View>
                        </TouchableOpacity>
                      </View>
                      <View>
                        <Text
                          style={styles.billingAddressContainer}
                        >
                          {t("orderPage.Details.BillingAddress")}
                        </Text>
                        <TouchableOpacity>
                          <View style={styles.addressAlign}>
                            <View style={styles.subAddressAlign}>
                              <View style={styles.deliveryLocationContainer}>
                                <BillingIcon />
                              </View>
                              {addressInfo?.billingAddress ? (
                                <>
                                  <View>
                                    <Text style={styles.addressDisplay}>
                                      {`${addressInfo?.billingAddress?.streetAddress}`}
                                    </Text>
                                    <Text style={styles.subAddressDisplay}>
                                      {`${addressInfo?.billingAddress?.zipcode}, ${addressInfo?.billingAddress?.firstName}`}
                                    </Text>
                                  </View>
                                </>
                              ) : (
                                <Text>
                                  {t("orderPage.Details.YourDeliveryLocation")}
                                </Text>
                              )}
                            </View>
                          </View>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  <View>
                    {orderInfo?.invoiceId && (
                      <DownloadInvoiceButton
                        invoiceId={orderInfo?.invoiceId}
                        session={session}
                        lexUserId={orderInfo?.userDetails?.lexofficeuserId}
                        documentLexId={orderInfo?.invoiceDocumentId}
                        key={orderInfo?.invoiceDocumentId}
                      />
                    )}
                  </View>

                  <View>
                    <PrimaryButton
                      onPress={popupHandler}
                      loadingText="Wait..."
                      style={styles.button}
                      width={windowWidth * 0.92}
                      disabled={disabledValue}
                    >
                      <Text style={{ fontSize: isTablet ? 16 : 14, color: "#fff" }}>{t("orderPage.Details.OrderAgain")}</Text>
                    </PrimaryButton>
                  </View>

                </ScrollView>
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

          {/* Modal */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                {/* Close Button */}
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <CrossIcon />
                </TouchableOpacity>

                {/* Full-Screen Image */}
                {selectedImage && (
                  <Image
                    style={styles.fullImage}
                    source={{ uri: selectedImage }}
                  />
                )}
              </View>
            </View>
          </Modal>

          {/* AddingToCart modal */}
          <Modal
            transparent={true}
            animationType="fade"
            visible={addToCartModalVisible}
            onRequestClose={() => setAddToCartModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContentAddToCart}>
                {/* Image */}
                <FastImage
                  source={require("../../assets/images/AddingToCart.jpg")} // Replace with your image URL or local asset
                  style={styles.image}
                  resizeMode="contain"
                />
                {/* Text */}
                <Text style={styles.text}>{t("common.PleaseWaitAddingCart")}...</Text>
              </View>
            </View>
          </Modal>
        </>
      ) : (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        >
          <View />
        </ScrollView>
      )}
    </View>
  );
};

export default OrderView;
