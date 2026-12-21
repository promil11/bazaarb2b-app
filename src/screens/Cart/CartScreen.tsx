import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationProp, ParamListBase, useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Image, Keyboard, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "react-native-gesture-handler";
import { Button } from "react-native-paper";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { COLOURS } from "../../Util/Color";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { formatEuropeNumbers, validateShippingAddress } from "../../Util/Utilities";
import { useScrollViewScrollToTopOnFocus } from "../../Util/Utilities.tsx";
import AddressForm from "../../components/AddressForm/AddressForm.tsx";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import CouponApplingForm from "../../components/CouponApplingForm/CouponApplingForm";
import CrossIcon from "../../components/Icons/Cross/CrossIcon.tsx";
import EmptyCartIcon from "../../components/Icons/EmptyCart/EmptyCart.tsx";
import GreenTickIcon from "../../components/Icons/GreenTick/GreenTick.tsx";
import OrderConfirmationIcon from "../../components/Icons/OrderConfirmation/OrderConfirmation.tsx";
import PrimaryButton from "../../components/PrimaryButton/PrimaryButton";
import { usePullToRefresh } from "../../components/PullToRefresh/usePullToRefresh";
import { windowWidth } from "../../constants/common.constants";
import { getAddressListing } from "../../redux/slices/address/addressSlice";
import { clearCart, getCartListing, removeFromCart } from "../../redux/slices/cart/cartSlice";
import { resetCouponInfo } from "../../redux/slices/coupon/couponSlice";
import { createOrder, getShippingRules, } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";
import AddressBoxs from "./AddressBox/AddressBoxs.tsx";
import RenderCartItem from "./RenderCartItem";
import styles from "./index";
import { getInvoiceSummary } from "../../services/invoiceCalculations.tsx";

const CartScreen = () => {
  // const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const isWideLayout = width >= 880;
  const dispatch: AppDispatch = useDispatch();
  const [totalVat, setTotalVat] = useState(0);
  const [deletedId, setDeletedId] = useState(null)
  const [showModal, setShowModal] = useState(false);
  const [shippingFee, setShippingFee] = useState(0);
  const [yourComment, setYourComment] = useState('');
  const [currentForm, setCurrentForm] = useState(1); // 1 for shipping, 2 for billing
  const [goWithFlow, setGoWithFlow] = useState(false)
  const [visibleThank, setVisibleThank] = useState(false)
  const [filterCartItem, setFilterCartItem] = useState([])
  const [buttonLoading, setButtonLoading] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const [addressModalFirst, setAddressModalFirst] = useState(false)
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [showConformationModal, setShowConformationModal] = useState(false);
  // const [couponDiscountAmount, setCouponDiscountAmount] = useState<any>(0);
  const shippingRules: any = useSelector((state: RootState) => state.order.shippingRules);
  const couponInfo: any = useSelector((state: RootState) => state.coupon.couponInfo);
  const { cartItems, loading } = useSelector((state: any) => state.cart);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { address }: any = useSelector((state: RootState) => state?.address);
  const [pFand, setpFand] = useState(0)
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const scrollViewRefForScrolling = useScrollViewScrollToTopOnFocus();
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(60);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  useEffect(() => {
    resetHeader();
  }, [filterCartItem.length, resetHeader]);
  const [modalVisibleImage, setModalVisibleImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // State to store the image URL
  const totalAmount = useMemo(() => {
    if (!cartItems || cartItems.length === 0) return 0;
    return cartItems.reduce(
      (acc: any, item: any) => {
        const roleId = item?.product?.priceType == 0
          ? 0
          : item?.product?.prices?.length > 1
            ? session?.user?.roleId || 0
            : 0;
        const price = item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == roleId);
        return acc + (price?.discount_total_price || price?.total_price || 0) * item.quantity;
      },
      0,
    );
  }, [cartItems, session?.user?.roleId]);
  const config = { accessToken: session?.user?.accessToken };

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLanguage = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLanguage) {
          try {
            setCurrentLanguage(JSON.parse(currentLanguage));
          } catch (parseError) {
            setCurrentLanguage(currentLanguage); // Store as a plain string
          }
        }
      } catch (error) {

      }
    }
    fetchLanguage()
  }, [])
  const handleConfirmDelete = useCallback((itemId: any) => {
    setDeleteModalVisible(true);
    setDeletedId(itemId);
  }, []);



  // comment: useEffect is using for set state of cartItems into filterCartItem container
  useEffect(() => {
    setFilterCartItem(cartItems)
  }, [cartItems])

  // comment: useEffect is using for calculating calculating the VAT
  useEffect(() => {
    let totalPfand = 0;
    const calculatedVat = filterCartItem.reduce((acc: any, item: any) => {
      let role =
        session && session?.user?.roleId ? session?.user?.roleId : 0;

      role = item?.product?.priceType == 0 ? 0 : item?.product?.prices?.length > 1 ? role : 0;
      const productPrice = item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == role);
      if (item?.product?.cent) {
        totalPfand =
          totalPfand + (0.2975 * item?.quantity * item?.product?.unitCount);
      }
      if (item.product && item.product.categoryInfo && item.product.prices) {
        const vatPercentage = item.product.categoryInfo.vat !== undefined
          ? item.product.categoryInfo.vat
          : 0;
        const totalPrice = parseFloat(
          productPrice?.discount_total_price ||
          productPrice?.total_price
        ) || 0;
        const itemVat = (vatPercentage / 100) * totalPrice * item.quantity;
        return acc + itemVat;
      }
      return acc;
    }, 0);

    const addressValue = (address?.find((key: any) => key?.addressType == 2 && key?.isDefault == 1))
    setpFand(totalPfand);
    setTotalVat(addressValue?.country == "DE" ? calculatedVat : 0);
  }, [filterCartItem]);

  // comment: useEffect is using for set Coupon Discount Amount
  // useEffect(() => {
  //   if (couponInfo) {
  //     setCouponDiscountAmount(
  //       totalAmount > couponInfo?.validAfterAmt &&
  //         !isNaN(couponInfo?.discountValue)
  //         ? couponInfo?.discountType === "per"
  //           ? (totalAmount * Number(couponInfo?.discountValue)) / 100
  //           : couponInfo?.discountValue
  //         : 0
  //     );
  //   }
  // }, [couponInfo, totalAmount]);

  // comment: useEffect is using for divide down the shipping and billing address from address redux State
  useEffect(() => {
    try {
      const shipping: any[] = [];
      const billing: any[] = [];
      //@ts-ignore
      address?.forEach((address: any) => {
        if (address?.addressType === 1) {
          shipping.push(address);
        } else {
          billing.push(address);
        }
      });
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, [address]);

  // comment: useEffect is using for calling getShippingRules, getAddressListing, getCartListing reducer functions
  useEffect(() => {
    try {
      const fetchAddresses = () => {
        if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
          dispatch(getShippingRules({ config, roleId: session?.user?.roleId }));
          dispatch(getAddressListing({ config }));
          //@ts-ignore
          dispatch(getCartListing(config)).unwrap().then((res) => {
          });
        }
      };
      fetchAddresses();
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      });
    }
  }, [dispatch, session, currentForm]);

  const refreshCart = useCallback(async () => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const authConfig = { accessToken: session?.user?.accessToken };
      await Promise.allSettled([
        dispatch(getShippingRules({ config: authConfig, roleId: session?.user?.roleId })),
        dispatch(getAddressListing({ config: authConfig })),
        //@ts-ignore
        dispatch(getCartListing(authConfig)),
      ]);
    }
  }, [dispatch, session]);

  const {
    refreshControl,
    webContainerProps,
    composeOnScroll,
    pullIndicator,
  } = usePullToRefresh({
    onRefresh: refreshCart,
    progressViewOffset: headerHeight,
  });

  const getCartProductPrice = (item: any) =>
    item?.product?.prices?.find(
      (data: any) =>
        data?.roleId ==
        (item?.product?.priceType == 0
          ? 0
          : item?.product?.prices?.length > 1
            ? session?.user?.roleId || 0
            : 0),
    );

  const checkoutSummary = useMemo(() => {
    const billingAddress = Array.isArray(address)
      ? address.find((key) => key?.addressType == 2 && key?.isDefault == 1)
      : null;
    const billingCountry = billingAddress?.country || "";
    const pfandAmount = cartItems.reduce((total: any, item: any) => {
      const isPfandApplicable =
        item?.product?.pfand !== undefined && item?.product?.pfand !== null
          ? Number(item?.product?.pfand) > 0
          : (item?.product?.cent === 0.25 || item?.product?.cent === "0.25" || (Number(item?.product?.cent) > 0 && item?.product?.cent !== 1 && item?.product?.cent !== "1"));
      if (!isPfandApplicable) return total;
      const pfandPerUnit = Number(
        item?.product?.pfand !== undefined && item?.product?.pfand !== null
          ? item.product.pfand
          : 0.25
      );
      return (
        total +
        pfandPerUnit *
        (Number(item?.quantity) || 0) *
        (Number(item?.product?.unitCount) || 0)
      );
    }, 0);

    const pfandVatRate = cartItems.reduce((rate: any, item: any) => {
      const isPfandApplicable =
        item?.product?.pfand !== undefined && item?.product?.pfand !== null
          ? Number(item?.product?.pfand) > 0
          : (item?.product?.cent === 0.25 || item?.product?.cent === "0.25" || (Number(item?.product?.cent) > 0 && item?.product?.cent !== 1 && item?.product?.cent !== "1"));
      if (isPfandApplicable)
        return item?.product?.vatOnPfand !== undefined &&
          item?.product?.vatOnPfand !== null
          ? Number(item?.product?.vatOnPfand)
          : 19;
      return rate;
    }, 19);

    const kastenpfandAmount = cartItems.reduce((total: any, item: any) => {
      const isKastenpfandApplicable =
        (item?.product?.isKastenpfandEnabled === true || item?.product?.isKastenpfandEnabled === 1) &&
        Number(item?.product?.kastenpfand || 0) > 0;
      if (!isKastenpfandApplicable) return total;
      return (
        total +
        Number(item?.product?.kastenpfand) * (Number(item?.quantity) || 0)
      );
    }, 0);

    const kastenpfandVatRate = cartItems.reduce((rate: any, item: any) => {
      const isKastenpfandApplicable =
        (item?.product?.isKastenpfandEnabled === true || item?.product?.isKastenpfandEnabled === 1) &&
        Number(item?.product?.kastenpfand || 0) > 0;
      if (isKastenpfandApplicable) return Number(item?.product?.vatOnKastenpfand) ?? 19;
      return rate;
    }, 19);

    const lineItems = cartItems.map((item: any) => {
      const productPrice = getCartProductPrice(item);
      const isVapesGas = item?.product?.categoryInfo?.categorySlug === "vapes-gas";

      return {
        product: { ...item?.product, excludeFromCoupon: isVapesGas },
        quantity: item?.quantity,
        unitName: "Karton",
        unitPrice: {
          netAmount:
            Number(
              productPrice?.discount_total_price || productPrice?.total_price,
            ) || 0,
          taxRatePercentage:
            billingCountry === "DE"
              ? Number(item?.product?.categoryInfo?.vat) || 0
              : 0,
        },
        discountPercentage:
          !isVapesGas && couponInfo?.discountType === "per"
            ? Number(couponInfo?.discountValue) || 0
            : 0,
      };
    });

    return getInvoiceSummary({
      lineItems,
      address: { billingAddress: { country: billingCountry } },
      totalPrice: { shippingFee: Number(shippingFee) || 0 },
      pfand: { totalAmount: pfandAmount, taxRatePercentage: pfandVatRate },
      kastenpfand: { totalAmount: kastenpfandAmount, taxRatePercentage: kastenpfandVatRate },
      coupon: couponInfo,
    });
  }, [
    address,
    cartItems,
    couponInfo,
    shippingFee,
    session?.user?.roleId,
  ]);

  // comment: useEffect is using for set shipping fee for added cart items
  useEffect(() => {
    // const applingAmount = totalAmount;
    const applingAmount = checkoutSummary?.subtotalNetAfterDiscount || 0;
    const overlappingRule =
      shippingRules?.ruleset?.rules?.length > 0 &&
      shippingRules?.ruleset?.rules.find(
        (rule: any) => rule.min <= applingAmount && rule.max >= applingAmount,
      );
    setShippingFee(overlappingRule?.cost || 0);
  }, [checkoutSummary, shippingRules]);

  // comment: useEffect is using for handle Remove Cart Items
  const handleRemoveCartItem = async (cartId: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const updatedCartItems = filterCartItem.filter((item: any) => item.id !== cartId);
      setFilterCartItem(updatedCartItems)
      dispatch(removeFromCart({ cartId, config }))
        .unwrap()
        .then((res) => {
          if (res.status === 1) {
            setDeleteModalVisible(false); // Close the modal after confirming deletion
            //@ts-ignore
            dispatch(getCartListing(config)).then((res) => {
            });
          }
        })
        .catch((error) => {
          setFilterCartItem(filterCartItem)
        }
        )
    }
  };

  const showThankYouPopup = () => {
    setVisibleThank(true)
  }

  // comment: Function to handle next steps after submitting each form
  const handleNextStep = () => {
    if (currentForm === 1) {
      // If shipping form is filled, close modal first
      setAddressModalFirst(false);
      setTimeout(() => {
        setCurrentForm(2);
        setAddressModalFirst(true);
      }, 100);
    } else if (currentForm === 2) {
      // If billing form is filled, close modal and show thank you popup
      setTimeout(() => {
        setAddressModalFirst(false);
        setCurrentForm(1);
        showThankYouPopup();
      }, 100);
    }
  };


  // Function to handle modal close
  const closeModal = () => {
    setAddressModalFirst(false);
    setCurrentForm(1);
  };

  useEffect(() => {
    setTotalVat(checkoutSummary?.totalTaxAmount || 0);
    setpFand(checkoutSummary?.pfandAmount || 0);
    // setCouponDiscountAmount(checkoutSummary?.totalDiscountAmount || 0);
  }, [checkoutSummary, setTotalVat, setpFand]);

  //comment: handle function for submit values filled in input field 

  const handleSubmit = async (removeOutOfStock: any) => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      try {
        let cardItemList = [];
        const anyProductsNotAvailable = filterCartItem?.some(
          (item: any) => !item?.product?.availability
        );
        if (anyProductsNotAvailable && !removeOutOfStock) {
          setShowConformationModal(true);
          return false;
        }
        if (removeOutOfStock) {
          cardItemList = filterCartItem?.filter(
            (item: any) => item?.product?.availability == 1
          );
        } else {
          cardItemList = filterCartItem;
        }

        if (cardItemList.length === 0) {
          navigation.navigate("ShoppingWithFilterDrawer");

          // Clear the cart and handle errors if any
          //@ts-ignore
          dispatch(clearCart(config))
            .then(() => {
            })
            .catch((error) => {

            });

          // Return to stop further execution
          return;
        }

        const errorsofBillingAddress =
          validateShippingAddress(
            Array.isArray(address)
            && address.find((item) => item.addressType === 2 && item?.isDefault == 1)
          ).length > 0;
        const errorsofShippingAddress =
          validateShippingAddress(
            Array.isArray(address)
            && address.find((item) => item.addressType === 1 && item?.isDefault == 1)
          ).length > 0;
        if (errorsofBillingAddress && errorsofShippingAddress) {
          setGoWithFlow(true)
        }
        if (errorsofShippingAddress) {
          setCurrentForm(1)
          setAddressModalFirst(true)
          toast.show(`${t("toast.ShippingAddressIsRequiredToPlaceThisOrder")}.`, {
            type: 'sucess',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
          return;
        } else if (errorsofBillingAddress) {
          setCurrentForm(2)
          setAddressModalFirst(true)

          toast.show(`${t("toast.BillingAddressIsRequiredToPlaceThisOrder")}.`, {
            type: 'sucess',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
          return;
        }
        if (Array.isArray(address) && address.length < 2) {
        } else {
          setButtonLoading(true);
          let addressForOrder = {
            shippingAddress: Array.isArray(address) && address.find(
              (item) => item.addressType === 1 && item?.isDefault == 1
            ),
            billingAddress: Array.isArray(address) && address.find(
              (item) => item.addressType === 2 && item?.isDefault == 1
            ),
          };
          const couponEligibleAmount = cardItemList?.reduce((acc, item: any) => {
            if (item?.product?.categoryInfo?.categorySlug === "vapes-gas") return acc;
            const priceEntry = item?.product?.prices?.find(
              (data: any) =>
                data?.roleId ==
                (item?.product?.priceType == 0
                  ? 0
                  : item?.product?.prices?.length > 1
                    ? session?.user?.roleId || 0
                    : 0),
            );
            return acc + (Number(priceEntry?.discount_total_price || priceEntry?.total_price) || 0) * item.quantity;
          }, 0) || 0;
          const couponDiscountAmount =
            couponEligibleAmount > couponInfo?.validAfterAmt &&
              !isNaN(couponInfo?.discountValue)
              ? couponInfo?.discountType === "per"
                ? (couponEligibleAmount * Number(couponInfo?.discountValue)) / 100
                : couponInfo?.discountValue
              : 0;

          const formValues = {
            status: 0,
            customerComments: yourComment,
            invoiceTotal: Number((checkoutSummary?.grandTotalAmount || 0).toFixed(2)),
            products: cardItemList?.map((item: any) => ({
              productId: item?.product?.id,
              quantityApplied: item?.quantity,
              pfand: item?.product?.pfand || 0,
              vatOnPfand:
                addressForOrder?.billingAddress?.country == "DE"
                  ? item?.product?.vatOnPfand ?? 19
                  : 0,
              kastenpfand: Number(item?.product?.kastenpfand ?? 0),
              vatOnKastenpfand:
                addressForOrder?.billingAddress?.country == "DE"
                  ? item?.product?.vatOnKastenpfand ?? 19
                  : 0,
              totalAmount: item?.quantity *
                (item?.product?.prices?.find(
                  (innerItem: any) =>
                    innerItem?.roleId ==
                    (item?.product?.priceType == 0
                      ? 0
                      : item?.product?.prices?.length > 1
                        ? session?.user?.roleId || 0
                        : 0),
                )?.discount_total_price ||
                  item?.product?.prices?.find(
                    (innerItem: any) =>
                      innerItem?.roleId ==
                      (item?.product?.priceType == 0
                        ? 0
                        : item?.product?.prices?.length > 1
                          ? session?.user?.roleId || 0
                          : 0),
                  )?.total_price),
              price: item?.product?.prices?.find(
                (innerItem: any) =>
                  innerItem?.roleId ==
                  (item?.product?.priceType == 0
                    ? 0
                    : item?.product?.prices?.length > 1
                      ? session?.user?.roleId || 0
                      : 0),
              )?.discount_total_price ||
                item?.product?.prices?.find(
                  (innerItem: any) =>
                    innerItem?.roleId ==
                    (item?.product?.priceType == 0
                      ? 0
                      : item?.product?.prices?.length > 1
                        ? session?.user?.roleId || 0
                        : 0),
                )?.total_price,
              vat: addressForOrder?.billingAddress?.country == "DE"
                ? item?.product?.categoryInfo?.vat
                : 0,
              details: JSON.stringify({
                price: item?.product?.prices?.find(
                  (innerItem: any) =>
                    innerItem?.roleId ==
                    (item?.product?.priceType == 0
                      ? 0
                      : item?.product?.prices?.length > 1
                        ? session?.user?.roleId || 0
                        : 0),
                ),
                unitCount: item?.product?.unitCount,
                cent: (item?.product?.pfand !== undefined && item?.product?.pfand !== null
                  ? Number(item?.product?.pfand) > 0
                  : (item?.product?.cent === 0.25 || item?.product?.cent === '0.25' || (Number(item?.product?.cent) > 0 && item?.product?.cent !== 1 && item?.product?.cent !== '1'))) ? 0 : 1,
                pfand: Number(item?.product?.pfand ?? 0.25),
                vatOnPfand:
                  addressForOrder?.billingAddress?.country == "DE"
                    ? item?.product?.vatOnPfand ?? 19
                    : 0,
                isKastenpfandEnabled:
                  item?.product?.isKastenpfandEnabled === true ||
                  item?.product?.isKastenpfandEnabled === 1,
                kastenpfand: Number(item?.product?.kastenpfand ?? 0),
                vatOnKastenpfand:
                  addressForOrder?.billingAddress?.country == "DE"
                    ? item?.product?.vatOnKastenpfand ?? 19
                    : 0,
              }),
            })),
            invoiceId: "",
            couponInfo: removeOutOfStock
              ? null
              : couponInfo
                ? { ...couponInfo, couponDiscount: couponDiscountAmount }
                : "",
            addressDetails: addressForOrder,
            productsTotalAmount:
              cardItemList?.length > 0
                ? cardItemList.reduce(
                  (total, item: any) =>
                    total +
                    item?.quantity *
                    (item?.product?.prices?.find(
                      (innerItem: any) =>
                        innerItem?.roleId ==
                        (item?.product?.priceType == 0
                          ? 0
                          : item?.product?.prices?.length > 1
                            ? session?.user?.roleId || 0
                            : 0),
                    )?.discount_total_price ||
                      item?.product?.prices?.find(
                        (innerItem: any) =>
                          innerItem?.roleId ==
                          (item?.product?.priceType == 0
                            ? 0
                            : item?.product?.prices?.length > 1
                              ? session?.user?.roleId || 0
                              : 0),
                      )?.total_price),
                  0,
                )
                : 0,
            messageType: 9,
            sendNotification: true,
            shippingFee: shippingFee,
          };

          dispatch(createOrder({ formValues, config }))
            .unwrap()
            .then((res: any) => {
              if (res?.message === "Order placed successfully" && currentLanguage == "de")
                setButtonLoading(false);
              toast.show(res?.message === "Order placed successfully" && currentLanguage == "de" ? "Auftrag erfolgreich erteilt" : `${res?.message}`, {
                type: "info",
                placement: "bottom",
                duration: 3500,
                animationType: "zoom-in",
                successColor: "green"
              });
              if (res.status === 1) {
                setShowModal(true);
                //@ts-ignore
                dispatch(clearCart(config))
                  .unwrap()
                  .then((res) => {
                    //@ts-ignore
                    dispatch(getCartListing(config))
                      .unwrap()
                      .then((res) => {
                        //@ts-ignore
                        dispatch(resetCouponInfo());
                      });
                  })
                  .catch((error) => {
                    toast.show(`${error?.message}`, {
                      type: "danger",
                      placement: "bottom",
                      duration: 3500,
                      animationType: "zoom-in",
                      successColor: "green"
                    });
                  })
                  .catch(() => { });
              }
            })
            .catch(() => { });
        }
      } catch (error) {
        setButtonLoading(false);
      } finally {
        setButtonLoading(false);
      }
    }
  };

  const orderButtonStyle = !loading
    ? stylesButton.enabledOrderButton
    : stylesButton.disabledOrderButton;

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });

    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    // Cleanup subscriptions
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Auto-remove coupon when the eligible cart total drops below the minimum required amount
  useEffect(() => {
    if (!couponInfo?.validAfterAmt) return;
    const roleId = session?.user?.roleId;
    const couponEligibleAmount = cartItems.reduce((sum: any, item: any) => {
      if (item?.product?.categoryInfo?.categorySlug === "vapes-gas") return sum;
      const priceKey =
        item?.product?.priceType == 0
          ? 0
          : item?.product?.prices?.length > 1
            ? roleId || 0
            : 0;
      const productPrice = item?.product?.prices?.find((p: any) => p?.roleId == priceKey);
      const price = Number(productPrice?.discount_total_price || productPrice?.total_price) || 0;
      return sum + price * (Number(item?.quantity) || 0);
    }, 0);
    if (couponEligibleAmount < Number(couponInfo.validAfterAmt)) {
      //@ts-ignore
      dispatch(resetCouponInfo());
      // toast.show("Coupon removed: cart total dropped below the minimum required amount.", {
      //   type: 'danger',
      //   placement: "bottom",
      //   duration: 2000,
      //   animationType: "zoom-in",
      // });
    }
  }, [cartItems, couponInfo?.validAfterAmt, dispatch, session?.user?.roleId]);


  return (
    // (<View style={{ flex: 1, backgroundColor: '#fff', paddingBottom: insets.bottom }}>
    (<View style={{ flex: 1, backgroundColor: '#F8FAFC', overflow: 'hidden' }}>
      {filterCartItem.length > 0 ? (
        <View style={{ flex: 1, overflow: 'hidden' }} {...webContainerProps}>
          {pullIndicator}
          <CollapsibleHeaderOverlay
            headerTranslateY={headerTranslateY}
            headerOpacity={headerOpacity}
            onLayout={onHeaderLayout}
          >
            <Header title={t("header.MyCart")} />
          </CollapsibleHeaderOverlay>
          <ScrollView
            style={styles.container}
            ref={scrollViewRefForScrolling}
            showsVerticalScrollIndicator={false}
            onScroll={composeOnScroll(onScroll)}
            scrollEventThrottle={16}
            refreshControl={refreshControl}
            contentContainerStyle={{ paddingTop: headerHeight }}
          >
            <View style={[styles.contentContainer, isKeyboardVisible ? {
              ...Platform.select({
                ios: {
                  marginBottom: 300
                }
              })
            } : {}]}>
              <View style={[styles.checkoutGrid, isWideLayout && styles.checkoutGridWide]}>
                <View style={isWideLayout ? styles.leftCol : styles.fullCol}>
                  <View style={styles.itemsSection}>
                    {filterCartItem.map((item: any, index: number) => (
                      <RenderCartItem
                        key={item?.id}
                        item={item}
                        index={index}
                        lineAmount={checkoutSummary?.visibleLineItems?.[index]?.lineNetAmount}
                        setSelectedImage={setSelectedImage}
                        setModalVisibleImage={setModalVisibleImage}
                        handleConfirmDelete={handleConfirmDelete}
                      />
                    ))}
                  </View>

                  <View style={styles.addMoreCard}>
                    <View style={styles.addMoreLeft}>
                      <View style={styles.addMoreIconBadge}>
                        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                          <Path d="M3 6h18" />
                          <Path d="M12 11v6M9 14h6" />
                        </Svg>
                      </View>
                      <Text style={styles.separatorText} numberOfLines={2}>{t("common.MissedSomething")}?</Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => navigation.navigate("ShoppingWithFilterDrawer")}
                      style={styles.addMoreButton}
                    >
                      <Text style={styles.addMoreButtonText}>
                        + {t("common.AddMore")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {address?.length > 0 && (
                    <View style={styles.mainAddressContainer}>
                      <AddressBoxs />
                    </View>
                  )}
                </View>

                <View style={isWideLayout ? styles.rightCol : styles.fullCol}>
                  <View style={styles.couponContainer}>
                    <CouponApplingForm dictonary={"en"} userId={0} />
                  </View>

                  <View style={styles.commentContainer}>
                    <Text style={styles.sectionTitle}>{t("common.yourComment")}</Text>
                    <TextInput
                      style={styles.commentInput}
                      placeholder={t("common.writeMessage")}
                      onChangeText={(text) => {
                        setYourComment(text);
                      }}
                      placeholderTextColor="#94A3B8"
                      multiline
                    />
                  </View>

                  <View style={styles.summaryCard}>
                    <View style={styles.summaryHeaderRow}>
                      <View style={styles.summaryHeaderIcon}>
                        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <Path d="M14 2v6h6" />
                          <Path d="M16 13H8M16 17H8" />
                        </Svg>
                      </View>
                      <Text style={styles.summaryHeaderTitle}>{t("orderPage.Details.Subtotal")}</Text>
                    </View>

                    <View style={styles.priceDetails}>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>
                          {t("orderPage.Details.Subtotal")}:
                        </Text>
                        <Text style={styles.priceValue}>
                          € {formatEuropeNumbers(totalAmount)}
                        </Text>
                      </View>
                      {checkoutSummary?.pfandNetAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>
                            zzgl. {t("common.productDetails.Cent")}:
                          </Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.pfandNetAmount)}
                          </Text>
                        </View>
                      )}
                      {checkoutSummary?.pfandTaxAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>
                            {t("common.tax") === "Mwst." ? "MwSt. auf Pfand" : "VAT on Pfand"} ({formatEuropeNumbers(checkoutSummary?.pfandTaxRatePercentage)}%):
                          </Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.pfandTaxAmount)}
                          </Text>
                        </View>
                      )}
                      {checkoutSummary?.kastenpfandNetAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>
                            zzgl. {t("common.productDetails.Kastenpfand") || "Kastenpfand"}:
                          </Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.kastenpfandNetAmount)}
                          </Text>
                        </View>
                      )}
                      {checkoutSummary?.kastenpfandTaxAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>
                            {t("common.tax") === "Mwst." ? "MwSt. auf Kastenpfand" : "VAT on Kastenpfand"} ({formatEuropeNumbers(checkoutSummary?.kastenpfandTaxRatePercentage)}%):
                          </Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.kastenpfandTaxAmount)}
                          </Text>
                        </View>
                      )}

                      {checkoutSummary?.totalTaxAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>{t("common.tax")}:</Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.totalTaxAmount || 0)}
                          </Text>
                        </View>
                      )}

                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>
                          {t("common.totalQuantity")}:
                        </Text>
                        <Text style={styles.priceValue}>
                          {filterCartItem
                            .reduce((acc: any, item: any) => acc + item.quantity, 0)
                            .toLocaleString()}
                        </Text>
                      </View>
                      {checkoutSummary?.shippingAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>
                            {t("common.shippingFee")}:
                          </Text>
                          <Text style={styles.priceValue}>
                            € {formatEuropeNumbers(checkoutSummary?.shippingAmount)}
                          </Text>
                        </View>
                      )}
                      {couponInfo && checkoutSummary?.totalDiscountAmount > 0 && (
                        <View style={styles.priceRow}>
                          <Text style={[styles.priceLabel, { color: "#15803D", fontWeight: "600" }]}>
                            {t("common.couponDiscount")}{couponInfo?.name ? ` (${couponInfo.name})` : ""}:
                          </Text>
                          <Text style={[styles.priceValue, { color: "#16A34A", fontWeight: "700" }]}>
                            - € {formatEuropeNumbers(checkoutSummary?.totalDiscountAmount)}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.totalPriceRow}>
                      <Text style={styles.totalPriceLabel}>
                        {t("common.grandTotal")}
                      </Text>
                      <Text style={styles.totalPriceValue}>
                        € {formatEuropeNumbers(checkoutSummary?.grandTotalAmount)}
                      </Text>
                    </View>
                  </View>

                  {isWideLayout && (
                    <Button
                      mode="contained"
                      onPress={() => handleSubmit(false)}
                      style={styles.orderButton}
                      contentStyle={{ height: 52 }}
                      loading={buttonLoading}
                      disabled={buttonLoading}
                      textColor="#fff"
                    >
                      <Text style={styles.orderButtonText}>{t("common.requestToOrder")}</Text>
                    </Button>
                  )}
                </View>
              </View>
            </View>
          </ScrollView>

          {!isWideLayout && (
            <View style={styles.stickyCheckoutBar}>
              <View style={styles.stickyTotalBlock}>
                <Text style={styles.stickyTotalCaption}>{t("common.grandTotal")}</Text>
                <Text style={styles.stickyTotalValue}>
                  € {formatEuropeNumbers(checkoutSummary?.grandTotalAmount)}
                </Text>
              </View>
              <Button
                mode="contained"
                onPress={() => handleSubmit(false)}
                style={styles.stickyOrderButton}
                contentStyle={{ height: 48 }}
                loading={buttonLoading}
                disabled={buttonLoading}
                textColor="#fff"
              >
                <Text style={styles.orderButtonText}>{t("common.requestToOrder")}</Text>
              </Button>
            </View>
          )}
        </View>
      ) : !showModal ? (
        <View style={{ flex: 1 }} {...webContainerProps}>
          {pullIndicator}
          <Header title={t("header.MyCart")} />
          <ScrollView
            showsVerticalScrollIndicator={false}
            onScroll={composeOnScroll(onScroll)}
            scrollEventThrottle={16}
            refreshControl={refreshControl}
            contentContainerStyle={[styles.emptyCartContainer, { flexGrow: 1 }]}
          >
            <View style={styles.emptyCartCard}>
              <View style={styles.emptyCartIconCircle}>
                <EmptyCartIcon />
              </View>
              <Text style={styles.emptyCartMessage}>
                {t("common.noProductInCart")}.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.continueShoppingButton}
                onPress={() => navigation.navigate("ShoppingWithFilterDrawer")}
              >
                <Text style={styles.continueShoppingButtonText}>
                  {t("common.continueShopping")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      ) : (
        <></>
      )}

      {/* comment: this is the modal of final order confirmation thankyou */}
      <Modal visible={showModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successHeroRing}>
              <OrderConfirmationIcon size={isTablet ? 186 : 158} />
              <View style={styles.successCheckBadge}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M5 13l4 4L19 7"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </View>
            <Text style={styles.successTitle}>
              {t("thankyouModal.ThankYou")}!
            </Text>
            <View style={styles.successMessageBox}>
              <Text style={styles.successDescription}>
                {t("popupmessage.OrderConfirmationMsg")}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                setShowModal(false);
                setButtonLoading(false);
                navigation.navigate("Home");
              }}
              style={styles.successBtnWrap}
            >
              <LinearGradient
                colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.successButton}
              >
                <Text style={styles.successButtonText}>
                  {t("common.backToHome")}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setShowModal(false);
                setButtonLoading(false);
                navigation.navigate("Orders", { random: Math.random() });
              }}
              style={styles.successSecondaryButton}
            >
              <Text style={styles.successSecondaryButtonText}>
                {t("common.backToOrders")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* comment: this is the modal of Products Out Of Stock warning message */}
      <Modal
        transparent={true}
        animationType="fade"
        visible={showConformationModal}
        onRequestClose={() => setShowConformationModal(false)}
      >
        <View style={styles.modalContainerWarning}>
          <View style={styles.modalView}>
            {filterCartItem?.length > 0 && (
              <View style={{ width: "100%", alignItems: "center" }}>
                <View style={styles.warningIconCircle}>
                  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                      stroke="#DC2626"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
                {filterCartItem.every(
                  (item: any) => item?.product?.availability === 0
                ) ? (
                  <>
                    <Text style={styles.productOutOfStockText}>
                      {t("popupmessage.ProductsOutOfStocMsg")}
                    </Text>
                    <View style={styles.buttonContainer}>
                      <TouchableOpacity
                        activeOpacity={0.88}
                        onPress={() => setShowConformationModal(false)}
                        style={styles.modalPrimaryBtnWrap}
                      >
                        <LinearGradient
                          colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.yesBtn}
                        >
                          <Text style={styles.yesBtnText}>
                            {t("common.okay").toUpperCase()}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.productOutOfStockText}>
                      {t("popupmessage.ProductsOutOfStocMsg")}
                    </Text>
                    <View style={styles.list}>
                      {filterCartItem
                        .filter((item: any) => item?.product?.availability == 0)
                        .map((item: any, index: number, arr: any[]) => (
                          <View
                            key={item.id}
                            style={[
                              styles.outOfStockItemRow,
                              index < arr.length - 1 && styles.outOfStockItemDivider,
                            ]}
                          >
                            <View style={styles.outOfStockIndexBadge}>
                              <Text style={styles.outOfStockIndexText}>
                                {index + 1}
                              </Text>
                            </View>
                            <Text style={styles.outOfStockItemName} numberOfLines={2}>
                              {item?.product?.name}
                            </Text>
                          </View>
                        ))}
                    </View>
                    <View style={styles.warningNoticeBox}>
                      <Svg
                        width={18}
                        height={18}
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{ marginTop: 1 }}
                      >
                        <Circle cx={12} cy={12} r={9.5} stroke="#DC2626" strokeWidth={1.8} />
                        <Path
                          d="M12 8v4m0 3.5h.01"
                          stroke="#DC2626"
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                      </Svg>
                      <Text style={styles.warningNoticeText}>
                        {t("popupmessage.ProcessOrderWithoutProducts")}
                      </Text>
                    </View>
                    <View style={styles.buttonContainer}>
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={() => setShowConformationModal(false)}
                        style={styles.noBtn}
                      >
                        <Text style={styles.noBtnText}>{t("popupmessage.No")}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.88}
                        onPress={() => {
                          setShowConformationModal(false);
                          handleSubmit(true);
                        }}
                        style={styles.modalPrimaryBtnWrap}
                      >
                        <LinearGradient
                          colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.yesBtn}
                        >
                          <Text style={styles.yesBtnText}>{t("popupmessage.Yes")}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* comment: this is the modal of address Form */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addressModalFirst}
        onRequestClose={closeModal}
      >
        {currentForm === 1 ? (
          <AddressForm
            setModalVisible={setAddressModalFirst}
            t={t}
            COLOURS={COLOURS}
            CheckoutForm={true}
            formAddress={{ addressType: 1 }} // Shipping address
            isDefaultSet={true}
            onSubmitForm={handleSubmit} // Submit action to move to billing form
            saveShippingAddress={true}
            newAddress={true}
            goWithFlow={goWithFlow}
            handleNextStep={handleNextStep}
          />
        ) : (
          <AddressForm
            setModalVisible={setAddressModalFirst}
            t={t}
            COLOURS={COLOURS}
            CheckoutForm={true}
            formAddress={{ addressType: 2 }} // Billing address
            isDefaultSet={true}
            onSubmitForm={handleSubmit} // Submit action to close modal
            saveBillingAddress={true}
            newAddress={true}
            goWithFlow={goWithFlow}
            handleNextStep={handleNextStep}
          />
        )}
      </Modal>
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisibleImage}
        onRequestClose={() => setModalVisibleImage(false)}
      >
        <View style={styles.modalContainerImage}>
          <View style={styles.modalContent}>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisibleImage(false)}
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

      {/* comment: this is the modal of thanku msg when shipping and billing address saved successfully */}
      <Modal
        transparent={true}
        animationType="slide"
        visible={visibleThank}
        onRequestClose={() => setVisibleThank(false)}
      >
        <View style={styles.modalWrapperThank}>
          <View style={styles.overlayThank} />

          <View style={styles.modalContainerThank}>
            <View style={styles.thankTickHalo}>
              <GreenTickIcon />
            </View>

            <Text style={styles.titleText}>{t("thankyouModal.ThankYou")}!</Text>
            <Text style={styles.subText}>{t("thankyouModal.YourAddressesNowHaveBeenSaved")}.</Text>

            <View style={styles.tipBox}>
              <Text style={styles.tipText}>{t("thankyouModal.TipAddMoreAddresses")}.</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                setVisibleThank(false);
                setGoWithFlow(false);
              }}
              style={styles.successBtnWrap}
            >
              <LinearGradient
                colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.backButton}
              >
                <Text style={styles.buttonLabel}>
                  {t("thankyouModal.GOBACKTOCART")}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>


      <Modal
        transparent
        visible={isDeleteModalVisible}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalOverlayDelete}
          onPress={() => setDeleteModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => { }}
            style={styles.modalContainerDelete}
          >
            <View style={styles.deleteSheetHandle} />

            <View style={styles.deleteIconCircle}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
                  stroke="#DC2626"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>

            <Text style={styles.modalText}>
              {t("popupmessage.DeleteItemConfirmation")}?
            </Text>

            {(() => {
              const targetItem: any = filterCartItem?.find((i: any) => i?.id === deletedId);
              if (!targetItem?.product?.name) return null;
              return (
                <View style={styles.deleteItemPreview}>
                  <Text style={styles.deleteItemPreviewText} numberOfLines={2}>
                    {targetItem.product.name}
                  </Text>
                </View>
              );
            })()}

            <View style={styles.buttonRow}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setDeleteModalVisible(false)}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>{t("popupmessage.close")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => handleRemoveCartItem(deletedId)}
                style={[styles.modalButton, styles.confirmButton]}
              >
                <Text style={styles.confirmButtonText}>{t("popupmessage.Yes")}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

    </View>)
  );
};



const stylesButton = StyleSheet.create({
  enabledOrderButton: {
    backgroundColor: COLOURS.blue, // Active color
  },
  disabledOrderButton: {
    backgroundColor: 'grey', // Disabled color
  },
});

export default CartScreen;
