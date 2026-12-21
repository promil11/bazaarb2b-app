import { IMAGE_BASE_URL } from '@envModule'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation } from '@react-navigation/core'

// Read language once at module level — avoids N AsyncStorage reads per list render
let _cachedLanguage = 'de';
AsyncStorage.getItem('language').then((val) => {
  if (val) {
    try { _cachedLanguage = JSON.parse(val); } catch { _cachedLanguage = val; }
  }
}).catch(() => { });
import { DrawerNavigationProp } from '@react-navigation/drawer'
import dayjs from 'dayjs'
import React, { useEffect, useState } from 'react'
import { useTranslation } from "react-i18next"
import { ActivityIndicator, Image, Modal, Platform, Pressable, ScrollView, Switch, Text, TouchableOpacity, useColorScheme, View } from 'react-native'
import * as Animatable from 'react-native-animatable'
import FastImage from 'react-native-fast-image'
import Swiper from 'react-native-swiper'
import { useToast } from 'react-native-toast-notifications'
import { useDispatch, useSelector } from 'react-redux'
import Svg, { Path } from "react-native-svg";
import styles from '.'
import CrossIcon from '../../../components/Icons/Cross/CrossIcon'
import PriceLabel from '../../../components/PriceLabel/PriceLabel'
import PrimaryButton from '../../../components/PrimaryButton/PrimaryButton'
import Quantities from '../../../components/Quantities/Quantities'
import WishlistAction from '../../../components/WishlistAction/WishlistAction'
import { windowHeight, windowWidth } from '../../../constants/common.constants'
import { addToCart, getCartListing } from '../../../redux/slices/cart/cartSlice'
import { createNotification, getAdminsAndAgents } from '../../../redux/slices/notification/notificationSlice'
import { addNotifyMeEntry, deleteUserRequestedProduct, fetchNotifyEntryForProduct, userRequestedProduct } from '../../../redux/slices/productSlice/productSlice'
import { AppDispatch, RootState } from '../../../redux/store'
import { COLOURS } from '../../../Util/Color'
import { formatEuropeNumbers } from '../../../Util/Utilities'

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

const WishListProduct = ({ item, session, currentRouteName }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const colorScheme = useColorScheme(); // Detects 'light' or 'dark'
  const [check, setCheck] = useState(false);
  const dispatch: AppDispatch = useDispatch();
  const [language] = useState(_cachedLanguage);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddedToCart, setIsAddedToCart] = useState(null);
  const [quantityError, setQuantityError] = useState(null);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { cartItems } = useSelector((state: RootState) => state.cart);
  const [productDetailVisible, setProductDetailVisible] = useState(false)
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState({ current: 1, min: 1, max: 1, steps: 1, });
  const adminsList = useSelector((state: RootState) => state.notification?.adminsAndAgents);
  // Per-product selector: only re-renders when THIS product's notify-me entry changes
  const notifyMeEntry = useSelector(
    (state: RootState) =>
      (state.product?.userRequestedProductArray as any[])?.find((data: any) => data?.productId == item?.id) ?? null,
    (a, b) => a?.notificationId === b?.notificationId
  );
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)

  const skipNextCheckUpdateRef = React.useRef(false);
  const config = { accessToken: session?.user?.accessToken };

  const handleLoadStart = React.useCallback(() => setIsLoading(true), []);
  const handleLoad = React.useCallback(() => setIsLoading(false), []);
  const handleError = React.useCallback(() => setIsLoading(false), []);

  let viewType = 'grid';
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
    if (!skipNextCheckUpdateRef.current) {
      setCheck(!!notifyMeEntry);
    }
    skipNextCheckUpdateRef.current = false;
  }, [notifyMeEntry])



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

    const cartItem: any =
      cartItems?.length > 0 &&
      cartItems?.find((data: any) => data?.product?.id === item?.id);
    const newQuantity = {
      current: cartItem
        ? cartItem?.quantity
        : productPrice?.minimum_unit ??
        item?.price?.default?.minimum_unit,
      max: productPrice?.maximum_unit != "" ?
        productPrice?.maximum_unit ?? item?.price?.default?.maximum_unit : "",
      min:
        productPrice?.minimum_unit ?? item?.price?.default?.minimum_unit,
      steps: productPrice?.step ?? item?.price?.default?.step,
    };

    //@ts-ignore
    setIsAddedToCart(cartItem);
    setQuantity(newQuantity);
  }, [session, cartItems]);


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
      // Fetch admins on demand (only when user taps Notify Me) instead of on every card mount
      if (!adminsList?.length) {
        //@ts-ignore
        await dispatch(getAdminsAndAgents({ config }));
      }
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
          const notifId = createdList.find((n: any) => n?.productId == product?.id)?.id
            ?? createdList.find((n: any) => n?.id)?.id;
          if (notifId) {
            dispatch(addNotifyMeEntry({ productId: product?.id, notificationId: notifId }));
          } else {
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
  const isTablet = windowWidth >= 600
  const baseDynamicHeight = windowHeight <= 640 ? windowHeight / 3 - 120 : isTablet ? windowHeight / 4 - 120 : windowHeight / 3 - 160;
  const dynamicHeight = isTablet ? Math.min(170, baseDynamicHeight) : Math.min(110, baseDynamicHeight);

  const convertDateFormat = (dateString: any) => {
    if (!dateString) return '—';
    const isValid = dayjs(dateString, 'YYYY-MM-DD HH:mm:ss', true).isValid();
    if (!isValid) return '—';
    // Convert to 'DD.MM.YYYY' format
    return dayjs(dateString).format('DD.MM.YYYY');
  };

  return (
    <>
      <View
        key={item.id}
        style={[
          styles.card,
          isTablet ? { width: windowWidth / 3 - 24, minHeight: 485 } : { width: windowWidth / 2 - 24, minHeight: Platform.OS === 'android' ? 380 : 420 },
        ]}
      >
        {item?.ExpiryRule && (
          <View
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: '#223794',
              paddingVertical: 4,
              paddingHorizontal: 8,
              borderRadius: 8,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: 2,
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontWeight: '700',
                fontSize: 12,
                textAlign: 'center',
                fontFamily: 'SF Pro Text',
              }}
            >
              -{item?.ExpiryRule?.deductionPercentage}%
            </Text>
          </View>
        )}
        {item?.actualPrice > 0 && (
          <View style={styles.ribbonWrapperList} pointerEvents="none">
            <Text style={styles.ribbonList}>On Sale!</Text>
          </View>
        )}
        <View style={{ position: "relative", overflow: "hidden", width: "100%" }}>
          <View style={{ width: "100%", position: "relative" }}>
            <Animatable.View
              animation="pulse"
              duration={2000}
              iterationCount={1}
              style={{ width: "100%", alignItems: "center" }}
            >
              <TouchableOpacity
                onPress={() => {
                  setProductDetailVisible(true)
                }}
                style={{
                  backgroundColor: "#F8FAFC",
                  borderRadius: 12,
                  marginTop: 8,
                  padding: 8,
                  alignItems: "center",
                  justifyContent: "center",
                  height: dynamicHeight + 16,
                  borderWidth: 1,
                  borderColor: "#F1F5F9",
                  width: "90%",
                }}
              >
                <ActivityIndicator size="small" color={COLOURS.blue} style={styles.loader} animating={isLoading} />
                <FastImage
                  style={[
                    {
                      width: '100%',
                      height: dynamicHeight,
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

                {/* Small PNG at bottom right */}
                <View style={[styles.bottomRightIconContainer, { bottom: 4, right: 4, display: item?.halal ? 'flex' : 'none' }]}>
                  <FastImage
                    source={require('../../../assets/images/halal.png')}
                    style={styles.bottomRightIcon}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </View>

              </TouchableOpacity>
            </Animatable.View>
          </View>
        </View>

        <View style={{ width: "100%", paddingBottom: 8, flex: 1, justifyContent: "space-between" }}>
          {session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken ? (
            <View style={{ flex: 1, justifyContent: 'space-between' }}>
              <View>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 0, marginTop: 8, height: 48 }}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.subtitle} numberOfLines={2}>
                      {item?.name}
                    </Text>
                  </View>
                  <View style={{ marginTop: 2 }}>
                    <WishlistAction product={item} currentRouteName={currentRouteName} />
                  </View>
                </View>

                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 6, marginVertical: 4, height: 68 }}>
                  <View style={{ flex: 1 }}>
                    <PriceLabel product={item} session={session} grid={true} />
                  </View>
                  <View>
                    {item?.availability ? (
                      <View style={{ backgroundColor: "#F0FDF4", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ color: "#16A34A", fontSize: 12, fontWeight: "700", fontFamily: "SF Pro Text" }}>
                          {t("common.productDetails.InStock")}
                        </Text>
                      </View>
                    ) : (
                      <View style={{ backgroundColor: "#FEF2F2", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ color: "#EF4444", fontSize: 12, fontWeight: "700", fontFamily: "SF Pro Text" }}>
                          {t("common.productDetails.OutOfStock")}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={{ paddingHorizontal: 6, marginVertical: 4, gap: 4, height: 38, justifyContent: 'center' }}>
                  {(item?.cent !== 1 && item?.cent !== "1" && (
                    item?.pfand !== undefined && item?.pfand !== null
                      ? Number(item?.pfand) > 0
                      : item?.cent === 0 ||
                      item?.cent === "0" ||
                      item?.cent === 0.25 ||
                      item?.cent === "0.25" ||
                      (Number(item?.cent) > 0)
                  )) ? (
                    <Text style={{ color: "#64748B", fontSize: 12, fontWeight: "500", fontFamily: "SF Pro Text" }}>
                      zzgl. {t("common.productDetails.Cent")} : {formatEuropeNumbers(
                        Number(
                          item?.pfand !== undefined &&
                            item?.pfand !== null
                            ? item.pfand
                            : 0.25,
                        ).toFixed(4),
                      )} €
                    </Text>
                  ) : null}

                  {item?.expiryDate ? (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Text style={{ color: "#64748B", fontSize: 12, fontWeight: "500", fontFamily: "SF Pro Text" }}>
                        MHD:{" "}
                      </Text>
                      <Text style={{ color: "#059669", fontSize: 12, fontWeight: "700", fontFamily: "SF Pro Text" }}>
                        {formattedExpiryDate}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={{ width: "100%", paddingHorizontal: 6, paddingBottom: 12, marginTop: 8, height: 96, justifyContent: item?.availability ? 'flex-end' : 'center' }}>
                {!comeFromAdminPanel && item?.availability ? (
                  <View style={{ width: "100%" }}>
                    {isAddedToCart ? (
                      <View style={{ minHeight: 48, justifyContent: "center" }}>
                        <Text style={styles.addedToCartText}>
                          {t("common.addedToCardUpdateQty")}
                        </Text>
                      </View>
                    ) : (
                      <View style={{ width: "100%" }}>
                        <Quantities
                          quantity={quantity}
                          setQuantity={setQuantity}
                          size={32}
                          setQuantityError={setQuantityError}
                          width="100%"
                        />
                        {quantityError ? (
                          <View style={[styles.errorContainer, { marginTop: 8 }]}>
                            <Text style={styles.errorText}>
                              {quantityError}
                            </Text>
                          </View>
                        ) : (
                          <View style={{ marginTop: 8 }}>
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
                                <Text style={{ fontSize: isTablet ? 15 : 12, fontWeight: "700", color: "#FFFFFF" }}>{t("common.addCard")}</Text>
                              )}
                            </PrimaryButton>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                ) : !comeFromAdminPanel ? (
                  <TouchableOpacity
                    onPress={handleCheckboxChange}
                    style={{
                      flexDirection: "row",
                      justifyContent: "center",
                      alignItems: "center",
                      height: 38,
                      borderRadius: 10,
                      borderWidth: 1,
                      width: "100%",
                      backgroundColor: check ? "rgba(22, 163, 74, 0.08)" : "transparent",
                      borderColor: check ? "#16A34A" : "#223794",
                    }}
                  >
                    {check ? (
                      <>
                        <BellFilled color="#16A34A" />
                        <Text style={{ fontSize: isTablet ? 15 : 12, fontWeight: "700", color: "#16A34A", marginLeft: 6 }}>
                          {t("common.Notified")}
                        </Text>
                      </>
                    ) : (
                      <>
                        <BellOutline color="#223794" />
                        <Text style={{ fontSize: isTablet ? 15 : 12, fontWeight: "700", color: "#223794", marginLeft: 6 }}>
                          {t("common.NotifyMe")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : <View></View>}
              </View>
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: 'space-between' }}>
              <View style={{ paddingHorizontal: 12, marginTop: 8 }}>
                <Text style={styles.subtitle} numberOfLines={2}>
                  {item?.name}
                </Text>
              </View>
              <View style={{ paddingHorizontal: 12, paddingBottom: 12, marginTop: 12 }}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate("Login");
                  }}
                  style={{
                    backgroundColor: "rgba(239, 68, 68, 0.08)",
                    paddingVertical: 10,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "rgba(239, 68, 68, 0.15)",
                    alignItems: "center"
                  }}
                >
                  <Text style={[styles.loginToSeePriceText, { paddingHorizontal: 0, width: "auto", color: "#EF4444", fontWeight: "700", fontSize: 13 }]}>{t("common.LoginToSeePrice")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>

      <Modal visible={productDetailVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Pressable onPress={() => setProductDetailVisible(false)}
              style={({ pressed }) => [
                styles.cartIcon,
                pressed ? styles.pressedStyle : null,
              ]}><CrossIcon /></Pressable>
            <ScrollView contentContainerStyle={{ paddingBottom: 40, marginHorizontal: "auto", width: windowWidth - 30 }} showsVerticalScrollIndicator={false}>
              <View style={styles.imageCard}>
                <View style={{ height: 200, width: '100%' }}>
                  <Swiper
                    height={200}
                    autoplay={false}
                    dotColor="#CBD5E1"
                    activeDotColor="#223794"
                    paginationStyle={{ bottom: -10 }}
                  >
                    {item?.images.map((slide: any, index: number) => {
                      const imageUrl = `${IMAGE_BASE_URL}/${slide?.imagePath || "images/default-pro.jpg"}`;
                      return (
                        <View key={index} style={{ width: '100%', height: '100%' }}>
                          <Image
                            source={{
                              uri: imageUrl,
                            }}
                            style={styles.productImage}
                            resizeMode="contain"
                          />
                        </View>
                      );
                    })}
                  </Swiper>
                </View>
                {item?.actualPrice > 0 && (
                  <View style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    backgroundColor: '#EF4444',
                    paddingVertical: 4,
                    paddingHorizontal: 8,
                    borderRadius: 6,
                    zIndex: 10,
                  }}>
                    <Text style={{
                      color: '#fff',
                      fontWeight: '700',
                      fontSize: 11,
                      fontFamily: 'SF Pro Text',
                      textTransform: 'uppercase'
                    }}>
                      Sale
                    </Text>
                  </View>
                )}
                {item?.ExpiryRule && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      backgroundColor: '#223794',
                      paddingVertical: 4,
                      paddingHorizontal: 8,
                      borderRadius: 8,
                      justifyContent: 'center',
                      alignItems: 'center',
                      zIndex: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: '#fff',
                        fontWeight: '700',
                        fontSize: 12,
                        textAlign: 'center',
                        fontFamily: 'SF Pro Text',
                      }}
                    >
                      -{item?.ExpiryRule?.deductionPercentage}%
                    </Text>
                  </View>
                )}
                {item?.halal && (
                  <View style={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 8,
                    padding: 4,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                    zIndex: 10,
                  }}>
                    <FastImage
                      source={require('../../../assets/images/halal.png')}
                      style={{ width: 30, height: 30 }}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                )}
              </View>
              <Text style={styles.productName}>{item?.name}</Text>
              {session &&
                session?.user?.status === "authenticated" &&
                session?.user?.accessToken ? (
                <View style={styles.priceContainerDetail}>
                  <View>
                    {item?.availability ? (
                      <View style={styles.inStockBadge}>
                        <Text style={styles.inStock}>
                          {t("common.productDetails.InStock")}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.outOfStockBadge}>
                        <Text style={styles.outOfStock}>
                          {t("common.productDetails.OutOfStock")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View>
                    <Text style={[styles.price]}>
                      <PriceLabel product={item} session={session} label={true} />
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.loginContainer}>
                  <TouchableOpacity
                    onPress={() => {
                      navigation.navigate("Login");
                      setProductDetailVisible(false)
                    }}
                    style={{
                      backgroundColor: "rgba(239, 68, 68, 0.08)",
                      paddingVertical: 12,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: "rgba(239, 68, 68, 0.15)",
                      alignItems: "center",
                      width: "100%"
                    }}
                  >
                    <Text style={{ color: "#EF4444", fontSize: 14, fontWeight: "700", fontFamily: "SF Pro Text" }}>{t("common.LoginToSeePrice")}</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.detailsCard}>
                {(item?.cent !== 1 && item?.cent !== "1" && (
                  item?.pfand !== undefined && item?.pfand !== null
                    ? Number(item?.pfand) > 0
                    : item?.cent === 0 ||
                    item?.cent === "0" ||
                    item?.cent === 0.25 ||
                    item?.cent === "0.25" ||
                    (Number(item?.cent) > 0)
                )) ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      zzgl. {t("common.productDetails.Cent")} :
                    </Text>
                    <Text style={styles.detailValue}>
                      {formatEuropeNumbers(
                        Number(
                          item?.pfand !== undefined &&
                            item?.pfand !== null
                            ? item.pfand
                            : 0.25,
                        ).toFixed(4),
                      )} €
                    </Text>
                  </View>
                ) : null}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.Category")}
                  </Text>
                  <Text style={styles.detailValue}>{item?.categoryInfo?.name ? item?.categoryInfo?.name : "Other category"}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.Brand")}
                  </Text>
                  <Text style={styles.detailValue}>{item?.brand?.name ? item?.brand?.name : "Other brand"}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.EANNumber")}
                  </Text>
                  <Text style={styles.detailValue}>{item?.EANNumber}</Text>
                </View>

                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.detailLabel}>
                    {t("common.productDetails.expiryDate")}
                  </Text>
                  <Text style={styles.detailValue}>{convertDateFormat(item?.expiryDate)}</Text>
                </View>
              </View>

              {(!!item?.shortDescription?.trim() || !!item?.longDescription?.trim()) && (
                <View style={styles.headingContainer}>
                  <Text style={styles.headingText}>
                    {t("common.productDetails.AboutThisItem")}
                  </Text>
                </View>
              )}

              {/* Short Description Row */}
              {item?.shortDescription?.trim() && (
                <View style={styles.shortDescriptionContainer}>
                  <Text style={styles.shortDescriptionText}>{language == "en"
                    ? item?.shortDescription
                    : item?.shortDescriptionDe}</Text>
                </View>
              )}

              {/* Long Description Row */}
              {item?.longDescription?.trim() && (
                <View style={styles.longDescriptionContainer}>
                  <Text style={styles.longDescriptionText}>{language == "en"
                    ? item?.longDescription
                    : item?.longDescriptionDe}</Text>
                </View>
              )}

              {session &&
                session?.user?.status === "authenticated" && !comeFromAdminPanel &&
                session?.user?.accessToken ? (
                <View>
                  {item?.availability ? (
                    <View>
                      {isAddedToCart ? (
                        <View style={{ width: "100%", paddingHorizontal: 16, marginTop: 12 }}>
                          <Text style={styles.addedToCartTextModal}>
                            {t("common.addedToCardUpdateQty")}
                          </Text>
                        </View>
                      ) : (
                        <>
                          <View style={styles.actionRow}>
                            <View style={styles.quantityWrapper}>
                              <Quantities
                                quantity={quantity}
                                setQuantity={setQuantity}
                                size={32}
                                setQuantityError={setQuantityError}
                                width="100%"
                              />
                            </View>
                            <View style={styles.buttonWrapper}>
                              {!!quantityError ? (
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
                                    <Text style={{ fontSize: isTablet ? 16 : 14, fontWeight: "700", color: "#FFFFFF" }}>{t("common.addCard")}</Text>
                                  )}
                                </PrimaryButton>
                              )}
                            </View>
                          </View>
                        </>
                      )}
                    </View>
                  ) : (
                    <View style={{ marginHorizontal: 16, marginTop: 20 }}>
                      <TouchableOpacity
                        onPress={handleCheckboxChange}
                        style={{
                          flexDirection: "row",
                          justifyContent: "center",
                          alignItems: "center",
                          height: 48,
                          borderRadius: 10,
                          borderWidth: 1,
                          width: windowWidth - 62,
                          backgroundColor: check ? "rgba(22, 163, 74, 0.08)" : "transparent",
                          borderColor: check ? "#16A34A" : "#223794",
                        }}
                      >
                        {check ? (
                          <>
                            <BellFilled color="#16A34A" />
                            <Text style={{ fontSize: isTablet ? 16 : 14, fontWeight: "700", color: "#16A34A", marginLeft: 6 }}>
                              {t("common.Notified")}
                            </Text>
                          </>
                        ) : (
                          <>
                            <BellOutline color="#223794" />
                            <Text style={{ fontSize: isTablet ? 16 : 14, fontWeight: "700", color: "#223794", marginLeft: 6 }}>
                              {t("common.NotifyMe")}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );

}

export default React.memo(WishListProduct)