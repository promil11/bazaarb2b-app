import { IMAGE_BASE_URL } from "@envModule";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, Modal, Platform, Pressable, ScrollView, Switch, Text, TouchableOpacity, useColorScheme, useWindowDimensions, View } from "react-native";
import * as Animatable from 'react-native-animatable';
import FastImage from 'react-native-fast-image';
import Swiper from "react-native-swiper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import Svg, { Path } from "react-native-svg";
import { windowHeight, windowWidth } from "../../constants/common.constants.ts";
import { addToCart, getCartListing } from "../../redux/slices/cart/cartSlice";
import { createNotification, getAdminsAndAgents, } from "../../redux/slices/notification/notificationSlice.tsx";
import { addNotifyMeEntry, deleteUserRequestedProduct, fetchNotifyEntryForProduct, userRequestedProduct, } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import { COLOURS } from "../../Util/Color.ts";
import { formatEuropeNumbers } from "../../Util/Utilities";
import BarcodeComponent from "../BarCodeComponent/BarCode.tsx";
import CrossIcon from "../Icons/Cross/CrossIcon.tsx";
import PriceLabel from "../PriceLabel/PriceLabel.tsx";
import PrimaryButton from "../PrimaryButton/PrimaryButton.tsx";
import Quantities from "../Quantities/Quantities.tsx";
import WishlistAction from "../WishlistAction/WishlistAction.tsx";
import styles from "./index.ts";
import { red } from "react-native-reanimated/lib/typescript/Colors";

const BellOutline = ({ color }: { color: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </Svg>
);

const BellFilled = ({ color }: { color: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
  </Svg>
);


const ProductItem = React.memo(({ item, session, viewType, removeWishlist = false, cardWidth, currentRouteName }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const colorScheme = useColorScheme(); // Detects 'light' or 'dark'
  const [check, setCheck] = useState(false);
  const dispatch: AppDispatch = useDispatch();
  const [language, setLanguage] = useState("de");
  const [isLoading, setIsLoading] = useState(true);
  const [isAddedToCart, setIsAddedToCart] = useState(null);
  const [quantityError, setQuantityError] = useState(null);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  // Selective selector: only re-renders when THIS product's cart entry changes
  const cartItem: any = useSelector((state: RootState) =>
    state.cart.cartItems?.find((data: any) => data?.product?.id === item?.id) ?? null
  );
  const [productDetailVisible, setProductDetailVisible] = useState(false)
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState({ current: 1, min: 1, max: 1, steps: 1, });
  const adminsList = useSelector((state: RootState) => state.notification?.adminsAndAgents);
  // Per-product selector: only re-renders this component when THIS product's notify-me entry changes
  const notifyMeEntry = useSelector(
    (state: RootState) =>
      (state.product?.userRequestedProductArray as any[])?.find((data: any) => data?.productId == item?.id) ?? null,
    (a, b) => a?.notificationId === b?.notificationId
  );
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)
  // Prevents the notifyMeEntry useEffect from overriding the optimistic toggle state
  // for exactly one change cycle after the user taps the toggle.
  const skipNextCheckUpdateRef = React.useRef(false);
  const config = { accessToken: session?.user?.accessToken };

  const handleLoadStart = React.useCallback(() => setIsLoading(true), []);
  const handleLoad = React.useCallback(() => setIsLoading(false), []);
  const handleError = React.useCallback(() => setIsLoading(false), []);

  // Define colors based on the theme
  const trackColor = {
    false: colorScheme === 'dark' ? '#555' : '#767577',
    true: colorScheme === 'dark' ? '#ccc' : 'rgb(var(--primary-rgb))',
  };

  const thumbColor = check
    ? colorScheme === 'dark'
      ? COLOURS.blue
      : 'rgb(var(--primary-rgb))'
    : colorScheme === 'dark'
      ? '#ccc'
      : '#f4f3f4';

  const originalDate = new Date(item?.expiryDate);
  const formattedExpiryDate = new Date(originalDate)
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit", // This ensures the month is a two-digit number
      year: "numeric",
    })
    .replace(/\//g, ".");

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const storedLanguage = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (storedLanguage) {
          try {
            setLanguage(JSON.parse(storedLanguage));
          } catch (parseError) {
            setLanguage(storedLanguage); // Store as a plain string
          }
        }
      } catch (error) {

      }
    };
    fetchLanguage();
  }, []);

  useEffect(() => {
    if (!skipNextCheckUpdateRef.current) {
      setCheck(!!notifyMeEntry);
    }
    skipNextCheckUpdateRef.current = false;
  }, [notifyMeEntry])


  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined" || !productDetailVisible) {
      return;
    }
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [productDetailVisible]);

  useEffect(() => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      if (!adminsList?.length) {
        dispatch(getAdminsAndAgents({ config }));
      }
    }
  }, [adminsList?.length]);
  let role =
    session && session?.user?.roleId ? session?.user?.roleId : 0;

  role = item?.priceType == 0 ? 0 : item?.prices?.length > 1 ? role : 0;

  let productPrice;

  if (item?.priceType === 0) {
    productPrice = item?.prices?.find((item: any) => item?.roleId == 0);
  } else {
    productPrice =
      item?.prices?.find((item: any) => item?.roleId == role) ||
      item?.prices?.find((item: any) => item?.roleId == 0);
  }
  useEffect(() => {
    if (!session?.user?.accessToken) return;
    const newQuantity = {
      current: cartItem
        ? cartItem?.quantity
        : productPrice?.minimum_unit ?? item?.price?.default?.minimum_unit,
      max:
        productPrice?.maximum_unit != ""
          ? productPrice?.maximum_unit ?? item?.price?.default?.maximum_unit
          : "",
      min: productPrice?.minimum_unit ?? item?.price?.default?.minimum_unit,
      steps: productPrice?.step ?? item?.price?.default?.step,
    };
    //@ts-ignore
    setIsAddedToCart(cartItem);
    setQuantity(newQuantity);
  }, [session, cartItem]);


  const addToCartHandler = async () => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      setLoadingProductId(item?.id); // Set loading for this product
      const formValues = {
        productId: item?.id,
        quantity: quantity?.current,
      };
      dispatch(addToCart({ formValues, config }))
        .unwrap()
        .then(async (res: any) => {
          //@ts-ignore
          res.status === 1 && dispatch(getCartListing(config));
        })
        .catch((error: any) => {
          // setLoading(false)
          toast.show(`${error?.message}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }).finally(() => {
          setLoadingProductId(null); // Reset loading after process
        });
    }
  };

  const handleCheckboxChange = () => {
    skipNextCheckUpdateRef.current = true;
    setCheck(!check)
    if (check && notifyMeEntry?.notificationId) {
      deleteNotifyMe(notifyMeEntry?.notificationId);
    } else {
      handleNotifyMe(item);
    }
  };


  const handleNotifyMe = async (product: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      let bodyData =
        adminsList?.length > 0
          ? adminsList?.map((list: any) => {
            return {
              notificationFor: list,
              messageType: 6,
              productId: product?.id,
              additionalInfo: {},
            };
          })
          : [
            {
              notificationFor: 1,
              messageType: 6,
              productId: product?.id,
              additionalInfo: {},
            },
          ];
      const notificationValues = { bodyData, multiple: true, platform: "mobile" };
      const config = { accessToken: session?.user?.accessToken };
      dispatch(createNotification({ notificationValues, config }))
        .unwrap()
        .then((res: any) => {
          const createdList = Array.isArray(res?.data) ? res?.data : (res?.data ? [res?.data] : []);
          // Try to match by productId first; if API omits productId, use any available id
          // (all notifications in this batch are for the same product)
          const notifId = createdList.find((n: any) => n?.productId == product?.id)?.id
            ?? createdList.find((n: any) => n?.id)?.id;
          if (notifId) {
            dispatch(addNotifyMeEntry({ productId: product?.id, notificationId: notifId }));
          } else {
            // Targeted fallback: fetch only this product's entry — never replace the whole array
            const config = { accessToken: session?.user?.accessToken };
            dispatch(fetchNotifyEntryForProduct({ config, productId: product?.id }));
          }
          res.status === 1 &&
            toast.show(`${t("toast.WillNotify")} ${product?.name} ${t("toast.productWillAvailable")}.`, {
              type: 'info',
              placement: "bottom",
              duration: 5000,
              animationType: "zoom-in",
            });
        })
        .catch(() => {
          // Revert optimistic toggle on failure
          skipNextCheckUpdateRef.current = false;
          setCheck(false);
        });
    }
  };
  const deleteNotifyMe = (notificationId: any) => {
    if (session && session?.user?.status == "authenticated" && session?.user?.accessToken) {
      dispatch(deleteUserRequestedProduct({ notificationId }))
        .unwrap()
        .then(() => { })
        .catch(() => {
          // Revert the optimistic toggle on failure
          skipNextCheckUpdateRef.current = false;
          setCheck(true);
        });
    }
  };
  const { width: liveWidth, height: liveHeight } = useWindowDimensions();
  const isTablet = liveWidth >= 600;
  const baseDynamicHeight = liveHeight <= 640 ? liveHeight / 3 - 120 : isTablet ? liveHeight / 4 - 120 : liveHeight / 3 - 160;
  const dynamicHeight = isTablet ? Math.min(155, Math.max(120, baseDynamicHeight)) : Math.min(115, Math.max(96, baseDynamicHeight));
  const resolvedGridWidth = cardWidth ?? (isTablet ? liveWidth / 3 - 24 : liveWidth / 2 - 24);

  const convertDateFormat = (dateString: any) => {
    // Validate the input format using dayjs
    const isValid = dayjs(dateString, 'YYYY-MM-DD HH:mm:ss', true).isValid();

    if (!isValid) {
      throw new Error('Invalid date format. Expected format: YYYY-MM-DD HH:mm:ss');
    }

    // Convert to 'DD.MM.YYYY' format
    return dayjs(dateString).format('DD.MM.YYYY');
  };

  const showPfandChip =
    item?.cent !== 1 &&
    item?.cent !== "1" &&
    (item?.pfand !== undefined && item?.pfand !== null
      ? Number(item?.pfand) > 0
      : item?.cent === 0 ||
        item?.cent === "0" ||
        item?.cent === 0.25 ||
        item?.cent === "0.25" ||
        Number(item?.cent) > 0);
  const showKastenpfandChip =
    (item?.isKastenpfandEnabled === true || item?.isKastenpfandEnabled === 1) &&
    Number(item?.kastenpfand || 0) > 0;

  const renderMetaPills = () => {
    if (!showPfandChip && !showKastenpfandChip && !item?.expiryDate) {
      return <View style={styles.metaPillsSlot} />;
    }
    return (
      <View style={styles.metaPillsSlot}>
        <View style={styles.metaPillsRow}>
          {showPfandChip && (
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText} numberOfLines={1}>
                +{formatEuropeNumbers(
                  Number(
                    item?.pfand !== undefined && item?.pfand !== null ? item.pfand : 0.25,
                  ).toFixed(2),
                )} € {t("common.productDetails.Cent")}
              </Text>
            </View>
          )}
          {showKastenpfandChip && (
            <View style={styles.metaChip}>
              <Text style={styles.metaChipText} numberOfLines={1}>
                +{formatEuropeNumbers(Number(item.kastenpfand).toFixed(2))} € {t("common.productDetails.Kastenpfand") || "Kastenpfand"}
              </Text>
            </View>
          )}
          {item?.expiryDate ? (
            <View style={styles.metaChipMhd}>
              <Text style={styles.metaChipMhdText} numberOfLines={1}>
                MHD {formattedExpiryDate}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  };
  return (
    <>
      {viewType === "grid" ? (
        <View
          key={item.id}
          style={[
            styles.card,
            {
              width: resolvedGridWidth,
              minHeight: comeFromAdminPanel ? (isTablet ? 310 : 270) : (isTablet ? 378 : 344),
            },
          ]}
        >
          <View style={styles.gridImageWrapper}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setProductDetailVisible(true)}
              style={[styles.gridImageStage, { height: dynamicHeight + 18 }]}
            >
              <ActivityIndicator size="small" color={COLOURS.blue} style={styles.loader} animating={isLoading} />
              <FastImage
                style={{
                  width: '100%',
                  height: dynamicHeight,
                  opacity: isLoading ? 0 : 1,
                }}
                source={{
                  uri: `${IMAGE_BASE_URL}/${item?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
                  cache: FastImage.cacheControl.immutable,
                }}
                onLoadStart={handleLoadStart}
                onLoad={handleLoad}
                onError={handleError}
                resizeMode="contain"
              />

              {/* Top-left promotional & expiry discount badges */}
              {(item?.actualPrice > 0 || item?.ExpiryRule) && (
                <View style={styles.badgeStackTopLeft} pointerEvents="none">
                  {item?.actualPrice > 0 && (
                    <View style={styles.saleBadge}>
                      <Text style={styles.saleBadgeText}>Sale</Text>
                    </View>
                  )}
                  {item?.ExpiryRule && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountBadgeText}>
                        -{item?.ExpiryRule?.deductionPercentage}%
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Bottom-left stock status chip */}
              <View
                style={[
                  styles.stockBadgeOverlay,
                  item?.availability ? styles.stockBadgeIn : styles.stockBadgeOut,
                ]}
                pointerEvents="none"
              >
                <View
                  style={[
                    styles.stockDot,
                    { backgroundColor: item?.availability ? "#16A34A" : "#EF4444" },
                  ]}
                />
                <Text
                  style={[
                    styles.stockBadgeText,
                    { color: item?.availability ? "#15803D" : "#DC2626" },
                  ]}
                >
                  {item?.availability ? t("common.productDetails.InStock") : t("common.productDetails.OutOfStock")}
                </Text>
              </View>

              {/* Bottom-right Halal badge */}
              {item?.halal ? (
                <View style={[styles.bottomRightIconContainer, { bottom: 6, right: 6 }]}>
                  <FastImage
                    source={require('../../assets/images/halal.png')}
                    style={{ width: 26, height: 26 }}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </View>
              ) : null}
            </TouchableOpacity>

            {/* Floating top-right Wishlist heart pill */}
            {session &&
              session?.user?.status === "authenticated" &&
              session?.user?.accessToken &&
              (session?.user?.role == 0 || currentRouteName === "WishListScreen") &&
              !removeWishlist && (
              <View style={styles.wishlistFloatingPill}>
                <WishlistAction product={item} currentRouteName={currentRouteName} removeWishlist={removeWishlist} size={18} />
              </View>
            )}
          </View>

          <View style={styles.gridBody}>
            {session &&
              session?.user?.status === "authenticated" &&
              session?.user?.accessToken ? (
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                <View>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => setProductDetailVisible(true)}
                    style={styles.gridTitleSlot}
                  >
                    <Text style={styles.subtitle} numberOfLines={2}>
                      {item?.name}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.gridPriceBlock}>
                    <PriceLabel product={item} session={session} grid={true} />
                  </View>

                  {renderMetaPills()}
                </View>

                <View
                  style={[
                    styles.gridFooterSlot,
                    comeFromAdminPanel && { display: 'none', height: 0, paddingTop: 0, borderTopWidth: 0 },
                  ]}
                >
                  {!comeFromAdminPanel && item?.availability ? (
                    <View style={{ width: "100%" }}>
                      {isAddedToCart ? (
                        <View style={{ minHeight: 75, justifyContent: "center" }}>
                          <Text style={styles.addedToCartText}>
                            {t("common.addedToCardUpdateQty")}
                          </Text>
                        </View>
                      ) : (
                        <View style={{ width: "100%", gap: 7 }}>
                          <Quantities
                            quantity={quantity}
                            setQuantity={setQuantity}
                            size={28}
                            setQuantityError={setQuantityError}
                            width="100%"
                          />
                          {quantityError ? (
                            <View style={styles.errorContainer}>
                              <Text style={styles.errorText}>
                                {quantityError}
                              </Text>
                            </View>
                          ) : (
                            <PrimaryButton
                              onPress={addToCartHandler}
                              loadingText="Wait..."
                              style={styles.button}
                              disabled={!!quantityError || loadingProductId === item?.id}
                              width="100%"
                            >
                              {loadingProductId === item?.id ? (
                                <View style={styles.loadingContainer}>
                                  <ActivityIndicator size="small" color="#fff" />
                                  <Text style={styles.addingToCartText}>{t("popupmessage.AddingToCart")}</Text>
                                </View>
                              ) : (
                                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                    <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                    <Path d="M3 6h18" />
                                    <Path d="M16 10a4 4 0 0 1-8 0" />
                                  </Svg>
                                  <Text style={{ fontSize: isTablet ? 14 : 12.5, fontWeight: "700", color: "#FFFFFF" }}>{t("common.addCard")}</Text>
                                </View>
                              )}
                            </PrimaryButton>
                          )}
                        </View>
                      )}
                    </View>
                  ) : !comeFromAdminPanel ? (
                    <View style={{ width: "100%", gap: 7 }}>
                      <View style={styles.outOfStockNotePill}>
                        <Text style={styles.outOfStockNoteText} numberOfLines={1}>
                          {t("common.productDetails.OutOfStock")}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={handleCheckboxChange}
                        style={[
                          styles.notifyMeButton,
                          {
                            backgroundColor: check ? "#ECFDF5" : "#EEF2FF",
                            borderColor: check ? "#16A34A" : "#C7D2FE",
                          },
                        ]}
                      >
                        {check ? (
                          <>
                            <BellFilled color="#16A34A" />
                            <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "700", color: "#15803D", marginLeft: 6 }}>
                              {t("common.Notified")}
                            </Text>
                          </>
                        ) : (
                          <>
                            <BellOutline color="#223794" />
                            <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "700", color: "#223794", marginLeft: 6 }}>
                              {t("common.NotifyMe")}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : (
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => setProductDetailVisible(true)}
                  style={styles.gridTitleSlot}
                >
                  <Text style={styles.subtitle} numberOfLines={2}>
                    {item?.name}
                  </Text>
                </TouchableOpacity>
                <View style={{ marginTop: 12 }}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("Login")}
                    style={styles.loginPriceBtn}
                  >
                    <Text style={styles.loginPriceBtnText}>{t("common.LoginToSeePrice")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      ) : (
        <View
          key={item.id}
          style={[
            styles.card,
            styles.additionalCard,
            cardWidth ? { width: cardWidth } : null,
          ]}
        >
          <View style={styles.ListOuterContainer}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setProductDetailVisible(true)}
              style={styles.listImageStage}
            >
              <ActivityIndicator size="small" color={COLOURS.blue} style={styles.loader} animating={isLoading} />
              <FastImage
                style={[
                  styles.stretch,
                  {
                    width: "100%",
                    height: "100%",
                    opacity: isLoading ? 0 : 1,
                  },
                ]}
                source={{
                  uri: `${IMAGE_BASE_URL}/${item?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
                  cache: FastImage.cacheControl.immutable,
                }}
                onLoadStart={handleLoadStart}
                onLoad={handleLoad}
                onError={handleError}
                resizeMode="contain"
              />
              {item?.actualPrice > 0 && (
                <View style={[styles.saleBadge, styles.listSaleBadgePos]} pointerEvents="none">
                  <Text style={styles.saleBadgeText}>Sale</Text>
                </View>
              )}
              {item?.ExpiryRule && (
                <View
                  style={[
                    styles.discountBadge,
                    item?.actualPrice > 0 ? styles.listDiscountBadgePos : styles.listSaleBadgePos,
                  ]}
                  pointerEvents="none"
                >
                  <Text style={styles.discountBadgeText}>
                    -{item?.ExpiryRule?.deductionPercentage}%
                  </Text>
                </View>
              )}
              {item?.halal ? (
                <View style={[styles.bottomRightIconContainerList, { bottom: 4, right: 4 }]}>
                  <FastImage
                    source={require('../../assets/images/halal.png')}
                    style={{ width: 22, height: 22 }}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </View>
              ) : null}
            </TouchableOpacity>

            <View style={styles.listRightColumn}>
              <View style={styles.listTitleRow}>
                <TouchableOpacity style={{ flex: 1, paddingRight: 8 }} activeOpacity={0.75} onPress={() => setProductDetailVisible(true)}>
                  <Text style={styles.listTextInnerContainer} numberOfLines={2}>
                    {item?.name}
                  </Text>
                </TouchableOpacity>
                {(session?.user?.role == 0 || currentRouteName === "WishListScreen") && !removeWishlist && (
                  <View style={styles.wishlistInlinePill}>
                    <WishlistAction product={item} currentRouteName={currentRouteName} removeWishlist={removeWishlist} size={18} />
                  </View>
                )}
              </View>

              {session &&
                session?.user?.status === "authenticated" &&
                session?.user?.accessToken ? (
                <View style={styles.stockContainer}>
                  <View style={styles.stockInnerContainer}>
                    <View style={{ flex: 1 }}>
                      <PriceLabel product={item} session={session} />
                    </View>
                    <View
                      style={[
                        styles.stockBadgeInline,
                        item?.availability ? styles.stockBadgeIn : styles.stockBadgeOut,
                      ]}
                    >
                      <View
                        style={[
                          styles.stockDot,
                          { backgroundColor: item?.availability ? "#16A34A" : "#EF4444" },
                        ]}
                      />
                      <Text
                        style={[
                          styles.stockBadgeText,
                          { color: item?.availability ? "#15803D" : "#DC2626" },
                        ]}
                      >
                        {item?.availability ? t("common.productDetails.InStock") : t("common.productDetails.OutOfStock")}
                      </Text>
                    </View>
                  </View>

                  {renderMetaPills()}

                  {!comeFromAdminPanel && item?.availability ? (
                    <View style={[styles.Listcontainer, comeFromAdminPanel && { display: 'none', height: 0, marginVertical: 0 }]}>
                      {isAddedToCart ? (
                        <Text style={[styles.addedToCartTextList, { flex: 1, marginTop: 0 }]}>
                          {t("common.addedToCardUpdateQty")}
                        </Text>
                      ) : (
                        <>
                          <View style={{ flex: 1 }}>
                            <Quantities
                              quantity={quantity}
                              setQuantity={setQuantity}
                              size={20}
                              setQuantityError={setQuantityError}
                              width="100%"
                              btnSize={14}
                            />
                          </View>
                          {!!quantityError ? (
                            <View style={styles.errorContainerList}>
                              <Text style={styles.errorTextList}>
                                {quantityError}
                              </Text>
                            </View>
                          ) : (
                            <PrimaryButton
                              onPress={addToCartHandler}
                              loadingText="Wait..."
                              style={[styles.button, { paddingHorizontal: 12, minWidth: 96 }]}
                              disabled={!!quantityError || loadingProductId === item?.id}
                              width={isTablet ? 132 : 108}
                            >
                              {loadingProductId === item?.id ? (
                                <View style={styles.listLoadingContainer}>
                                  <ActivityIndicator size="small" color="#fff" />
                                  <Text style={styles.addingPopup}>{t("popupmessage.Adding")}</Text>
                                </View>
                              ) : (
                                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                    <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                    <Path d="M3 6h18" />
                                    <Path d="M16 10a4 4 0 0 1-8 0" />
                                  </Svg>
                                  <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "700", color: "#FFFFFF" }}>{t("common.addCardShort")}</Text>
                                </View>
                              )}
                            </PrimaryButton>
                          )}
                        </>
                      )}
                    </View>
                  ) : !comeFromAdminPanel ? (
                    <TouchableOpacity
                      onPress={handleCheckboxChange}
                      style={[
                        styles.notifyMeButton,
                        {
                          marginTop: 8,
                          height: 34,
                          width: undefined,
                          paddingHorizontal: 14,
                          alignSelf: "flex-start",
                          backgroundColor: check ? "#ECFDF5" : "#EEF2FF",
                          borderColor: check ? "#16A34A" : "#C7D2FE",
                        },
                      ]}
                    >
                      {check ? (
                        <>
                          <BellFilled color="#16A34A" />
                          <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "700", color: "#15803D", marginLeft: 5 }}>
                            {t("common.Notified")}
                          </Text>
                        </>
                      ) : (
                        <>
                          <BellOutline color="#223794" />
                          <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "700", color: "#223794", marginLeft: 5 }}>
                            {t("common.NotifyMe")}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : (
                <View style={styles.ListLoginToSee}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("Login")}
                    style={[styles.loginPriceBtn, { alignSelf: "flex-start", paddingHorizontal: 14 }]}
                  >
                    <Text style={styles.loginPriceBtnText}>{t("common.LoginToSeePrice")}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      )}

      <Modal visible={productDetailVisible} transparent={true} animationType="slide" onRequestClose={() => setProductDetailVisible(false)}>
        <View
          style={[
            styles.modalOverlay,
            Platform.OS === "web" ? ({ overscrollBehavior: "contain" } as any) : null,
          ]}
        >
          <View
            style={[
              styles.modalContainer,
              {
                height: Math.round(liveHeight * 0.88),
                maxHeight: Math.round(liveHeight * 0.9),
              },
            ]}
          >
            <View style={styles.modalDragHandle} />
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalHeaderLeft}>
                {(item?.brand?.name || item?.categoryInfo?.name) ? (
                  <View style={styles.modalCategoryPill}>
                    <Text style={styles.modalCategoryPillText} numberOfLines={1}>
                      {item?.brand?.name || item?.categoryInfo?.name}
                    </Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.modalHeaderActions}>
                {session &&
                  session?.user?.status === "authenticated" &&
                  !comeFromAdminPanel &&
                  session?.user?.accessToken &&
                  (session?.user?.role == 0 || currentRouteName === "WishListScreen") &&
                  !removeWishlist && (
                    <View style={styles.modalWishlistPill}>
                      <WishlistAction product={item} currentRouteName={currentRouteName} removeWishlist={removeWishlist} size={18} />
                    </View>
                  )}
                <Pressable
                  onPress={() => setProductDetailVisible(false)}
                  style={({ pressed }) => [
                    styles.modalCloseButton,
                    pressed ? styles.pressedStyle : null,
                  ]}
                >
                  <View style={styles.modalCloseScale}>
                    <CrossIcon />
                  </View>
                </Pressable>
              </View>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalScrollContent}
              style={[
                styles.modalScrollView,
                Platform.OS === "web"
                  ? ({
                      minHeight: 0,
                      overflowY: "auto",
                      overscrollBehavior: "contain",
                      WebkitOverflowScrolling: "touch",
                      touchAction: "pan-y",
                    } as any)
                  : null,
              ]}
              showsVerticalScrollIndicator={Platform.OS === "web"}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.imageCard}>
                <View style={styles.modalGalleryStage}>
                  <Swiper
                    height={210}
                    autoplay={false}
                    showsHorizontalScrollIndicator={false}
                    showsVerticalScrollIndicator={false}
                    {...(Platform.OS === "web"
                      ? ({ scrollViewStyle: { overflowY: "hidden", touchAction: "pan-x pan-y" } } as any)
                      : {})}
                    dotColor="#CBD5E1"
                    activeDotColor="#223794"
                    paginationStyle={{ bottom: -6 }}
                  >
                    {(item?.images?.length ? item.images : [{ imagePath: "images/default-pro.jpg" }]).map((slide: any, index: number) => {
                      const imageUrl = `${IMAGE_BASE_URL}/${slide?.imagePath || "images/default-pro.jpg"}`;
                      return (
                        <View key={index} style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
                          <Image
                            source={{ uri: imageUrl }}
                            style={styles.productImage}
                            resizeMode="contain"
                          />
                        </View>
                      );
                    })}
                  </Swiper>
                </View>

                {(item?.actualPrice > 0 || item?.ExpiryRule) && (
                  <View style={styles.badgeStackTopLeft} pointerEvents="none">
                    {item?.actualPrice > 0 && (
                      <View style={styles.saleBadge}>
                        <Text style={styles.saleBadgeText}>Sale</Text>
                      </View>
                    )}
                    {item?.ExpiryRule && (
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountBadgeText}>
                          -{item?.ExpiryRule?.deductionPercentage}%
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {item?.halal ? (
                  <View style={styles.modalHalalBadge}>
                    <FastImage
                      source={require('../../assets/images/halal.png')}
                      style={{ width: 28, height: 28 }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                ) : null}
              </View>

              <View style={styles.detailSummaryCard}>
                <Text style={styles.productName}>{item?.name}</Text>

                {session &&
                  session?.user?.status === "authenticated" &&
                  session?.user?.accessToken ? (
                  <View style={styles.priceContainerDetail}>
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <PriceLabel product={item} session={session} label={true} />
                    </View>
                    <View
                      style={[
                        styles.modalStockBadge,
                        item?.availability ? styles.inStockBadge : styles.outOfStockBadge,
                      ]}
                    >
                      <View
                        style={[
                          styles.stockDot,
                          { backgroundColor: item?.availability ? "#16A34A" : "#EF4444" },
                        ]}
                      />
                      <Text style={item?.availability ? styles.inStock : styles.outOfStock}>
                        {item?.availability
                          ? t("common.productDetails.InStock")
                          : t("common.productDetails.OutOfStock")}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.loginContainer}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        navigation.navigate("Login");
                        setProductDetailVisible(false);
                      }}
                      style={styles.modalLoginPriceButton}
                    >
                      <Text style={styles.modalLoginPriceText}>
                        {t("common.LoginToSeePrice")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={styles.detailsCard}>
                {showPfandChip ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      zzgl. {t("common.productDetails.Cent")}
                    </Text>
                    <Text style={styles.detailValue}>
                      {formatEuropeNumbers(
                        Number(
                          item?.pfand !== undefined && item?.pfand !== null
                            ? item.pfand
                            : 0.25,
                        ).toFixed(4),
                      )} €
                    </Text>
                  </View>
                ) : null}
                {showKastenpfandChip ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      zzgl. {t("common.productDetails.Kastenpfand") || "Kastenpfand"}
                    </Text>
                    <Text style={styles.detailValue}>
                      {formatEuropeNumbers(Number(item.kastenpfand).toFixed(4))} €
                    </Text>
                  </View>
                ) : null}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.Category")}
                  </Text>
                  <Text style={styles.detailValue}>
                    {item?.categoryInfo?.name ? item.categoryInfo.name : "Other category"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.Brand")}
                  </Text>
                  <Text style={styles.detailValue}>
                    {item?.brand?.name ? item.brand.name : "Other brand"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.EANNumber")}
                  </Text>
                  <Text style={styles.detailValue}>{item?.EANNumber}</Text>
                </View>

                {item?.expiryDate ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t("common.productDetails.expiryDate")}
                    </Text>
                    <Text style={styles.detailValue}>
                      {dayjs(item.expiryDate).isValid()
                        ? dayjs(item.expiryDate).format("DD.MM.YYYY")
                        : formattedExpiryDate}
                    </Text>
                  </View>
                ) : null}

                {item?.EANNumber ? (
                  <View style={styles.modalBarcodeBox}>
                    <BarcodeComponent
                      value={item?.EANNumber}
                      height={56}
                      displayValue={true}
                    />
                  </View>
                ) : null}
              </View>

              {(Boolean(item?.shortDescription?.trim()) || Boolean(item?.longDescription?.trim())) && (
                <View style={styles.headingContainer}>
                  <Text style={styles.headingText}>
                    {t("common.productDetails.AboutThisItem")}
                  </Text>
                </View>
              )}

              {Boolean(item?.shortDescription?.trim()) && (
                <View style={styles.shortDescriptionContainer}>
                  <Text style={styles.shortDescriptionText}>
                    {language == "en" ? item?.shortDescription : item?.shortDescriptionDe}
                  </Text>
                </View>
              )}

              {Boolean(item?.longDescription?.trim()) && (
                <View style={styles.longDescriptionContainer}>
                  <Text style={styles.longDescriptionText}>
                    {language == "en" ? item?.longDescription : item?.longDescriptionDe}
                  </Text>
                </View>
              )}
            </ScrollView>

            {session &&
              session?.user?.status === "authenticated" &&
              !comeFromAdminPanel &&
              session?.user?.accessToken ? (
              <View style={styles.modalFooterBar}>
                {item?.availability ? (
                  isAddedToCart ? (
                    <Text style={styles.addedToCartTextModal}>
                      {t("common.addedToCardUpdateQty")}
                    </Text>
                  ) : (
                    <View style={styles.actionRow}>
                      <View style={styles.quantityWrapper}>
                        <Quantities
                          quantity={quantity}
                          setQuantity={setQuantity}
                          size={34}
                          setQuantityError={setQuantityError}
                          width="100%"
                        />
                      </View>
                      <View style={styles.buttonWrapper}>
                        {quantityError ? (
                          <View style={styles.errorContainerDetail}>
                            <Text style={styles.errorTextDetail}>{quantityError}</Text>
                          </View>
                        ) : (
                          <PrimaryButton
                            onPress={addToCartHandler}
                            loadingText="Wait..."
                            style={styles.addToCartButton}
                            disabled={!!quantityError || loadingProductId === item?.id}
                            width="100%"
                            height={48}
                            justifyContent={"center"}
                          >
                            {loadingProductId === item?.id ? (
                              <View style={styles.addToCartContainer}>
                                <ActivityIndicator size="small" color="#fff" />
                                <Text style={styles.addToCartText}>{t("popupmessage.AddingToCart")}</Text>
                              </View>
                            ) : (
                              <Text style={styles.modalAddToCartText}>{t("common.addCard")}</Text>
                            )}
                          </PrimaryButton>
                        )}
                      </View>
                    </View>
                  )
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleCheckboxChange}
                    style={[
                      styles.modalNotifyButton,
                      check && styles.modalNotifyButtonActive,
                    ]}
                  >
                    {check ? (
                      <>
                        <BellFilled color="#16A34A" />
                        <Text style={[styles.modalNotifyButtonText, { color: "#16A34A" }]}>
                          {t("common.Notified")}
                        </Text>
                      </>
                    ) : (
                      <>
                        <BellOutline color="#223794" />
                        <Text style={[styles.modalNotifyButtonText, { color: "#223794" }]}>
                          {t("common.NotifyMe")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </>
  );
});

export default ProductItem;
