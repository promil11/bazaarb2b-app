import { IMAGE_BASE_URL } from "@envModule";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRoute } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Keyboard, Platform, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import FastImage from "react-native-fast-image";
import Swiper from "react-native-swiper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import Header from "../../components/AppHeader/Header.tsx";
import PriceLabel from "../../components/PriceLabel/PriceLabel";
import PrimaryButton from "../../components/PrimaryButton/PrimaryButton.tsx";
import Quantities from "../../components/Quantities/Quantities.tsx";
import { windowHeight, windowWidth } from "../../constants/common.constants.ts";
import { addToCart, getCartListing } from "../../redux/slices/cart/cartSlice";
import { createNotification, getAdminsAndAgents } from "../../redux/slices/notification/notificationSlice.tsx";
import { addNotifyMeEntry, deleteUserRequestedProduct, fetchNotifyEntryForProduct, getProductInfo, userRequestedProduct, } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import Svg, { Path } from "react-native-svg";
import styles from "./index.ts";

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

const ProductDetails = () => {
  const toast = useToast();
  const route = useRoute();
  const { t } = useTranslation();
  const [check, setCheck] = useState(false);
  const dispatch: AppDispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("en"); // Default language
  const [isAddedToCart, setIsAddedToCart] = useState(null);
  const [quantityError, setQuantityError] = useState(null);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [productDetails, setProductDetails] = useState<any | null>(null);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState({ current: 1, min: 1, max: 1, steps: 1, });
  const adminsList = useSelector((state: RootState) => state.notification?.adminsAndAgents);
  // Per-product selector: only re-renders when THIS product's notify-me entry changes
  const notifyMeEntry = useSelector(
    (state: RootState) =>
      (state.product?.userRequestedProductArray as any[])?.find((data: any) => data?.productId == item?.id) ?? null,
    (a, b) => a?.notificationId === b?.notificationId
  );

  const { item }: any = route.params;
  const skipNextCheckUpdateRef = React.useRef(false);
  const isTablet = windowWidth >= 600
  const config = { accessToken: session?.user?.accessToken };
  let role = session && session?.user?.roleName ? session?.user?.roleName?.toString()?.replace(/ /g, '_') : 'default'
  role = productDetails?.priceType == 0
    ? "default"
    : productDetails?.price?.[role]?.total_price ? role : 'default'

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const storedLanguage = await AsyncStorage.getItem("language");
        if (storedLanguage) {
          setLanguage(storedLanguage);
        }
      } catch (error) {

      }
    };
    fetchLanguage();
  }, []);

  useEffect(() => {
    // Fetch product details based on the product ID from the route
    if (item?.id) {
      dispatch(getProductInfo({ productId: item?.id }))
        .unwrap()
        .then((data) => {
          setProductDetails(data.data);
          setLoading(false);
        })
        .catch((error) => {

          setLoading(false);
        });
    }
  }, [item]);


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

  useEffect(() => {
    if (!skipNextCheckUpdateRef.current) {
      setCheck(!!notifyMeEntry);
    }
    skipNextCheckUpdateRef.current = false;
  }, [notifyMeEntry])

  //comment: this Useeffect is using for get admin and agent information
  useEffect(() => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      if (adminsList?.length > 0) {
        dispatch(getAdminsAndAgents({ config }));
      }
    }
  }, [adminsList?.length]);

  //comment: this Useeffect is using for set quantity and added item to cart with new quanities values
  useEffect(() => {
    if (!session?.user?.accessToken) return;
    const cartItem: any = cartItems?.length > 0 && cartItems?.find((data: any) => data?.product?.id == item.id);
    const newQuantity = {
      //@ts-ignore
      current: cartItem
        ? cartItem?.quantity
        : productDetails?.price?.[role]?.minimum_unit ??
        productDetails?.price?.default?.minimum_unit,
      max:
        productDetails?.price?.[role]?.maximum_unit ??
        productDetails?.price?.default?.maximum_unit,
      min:
        productDetails?.price?.[role]?.minimum_unit ??
        productDetails?.price?.default?.minimum_unit,
      steps:
        productDetails?.price?.[role]?.step ??
        productDetails?.price?.default?.step,
    };
    //@ts-ignore
    setIsAddedToCart(cartItem);
    setQuantity(newQuantity);
  }, [cartItems, productDetails]);

  //comment: This Funcionality is using handle items adding to cart and fetch updated cart Listing
  const addToCartHandler = async () => {
    if (session &&
      session?.user?.status === 'authenticated' &&
      session?.user?.accessToken) {
      setLoadingProductId(item?.id); // Set loading for this product

      const formValues = {
        productId: item?.id,
        quantity: quantity?.current
      }
      const res = await dispatch(
        addToCart({ formValues, config })
      ).unwrap()
        .then(res => {
          toast.show(`${t("toast.AddItemInCartSuccessfully")}!`, {
            type: 'success',
            placement: 'bottom',
            duration: 3000,
            animationType: 'zoom-in',
          });
          //@ts-ignore
          res.status === 1 && dispatch(getCartListing(config))
        })
        .catch(error => {
          toast.show(`${error}`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green"
          })
        }).finally(() => {
          setLoadingProductId(null); // Reset loading after process
        });
    }
  };

  //comment: This Functionality is using for check notify status (adding or delete)
  const handleCheckboxChange = () => {
    skipNextCheckUpdateRef.current = true;
    setCheck(!check)
    if (check && notifyMeEntry?.notificationId) {
      deleteNotifyMe(notifyMeEntry?.notificationId);
    } else {
      handleNotifyMe(productDetails);
    }
  };

  //comment: This Functionality is using for handle Notify me feature when user toggle notify button 
  const handleNotifyMe = async (product: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      let bodyData =
        adminsList?.length > 0
          ? adminsList?.map((list) => {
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
          //@ts-ignore
          res.status === 1 &&
            toast.show(`${t("toast.WillNotify")} "${product?.name}" ${t("toast.productWillAvailable")}.`, {
              type: "info",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
              successColor: "green"
            })
        })
        .catch(() => {
          skipNextCheckUpdateRef.current = false;
          setCheck(false);
        });
    }
  };

  //comment: This Functionality is using for delete Notify me feature when user toggle notify button
  const deleteNotifyMe = (notificationId: any) => {
    dispatch(deleteUserRequestedProduct({ notificationId }))
      .unwrap()
      .then(() => { })
      .catch(() => {
        // Revert the optimistic toggle on failure
        skipNextCheckUpdateRef.current = false;
        setCheck(true);
      });
  };

  const convertDateFormat = (dateString: any) => {
    if (!dateString) return "—";
    const isValid = dayjs(dateString, 'YYYY-MM-DD HH:mm:ss', true).isValid();
    if (!isValid) return dateString || "—";
    return dayjs(dateString).format('DD.MM.YYYY');
  };


  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <View style={styles.container}>
      <Header title={t("header.Product")} onScreenChange={() => navigation.navigate("ShoppingWithFilterDrawer")} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.imageCard}>
          {productDetails?.images && productDetails?.images.length > 1 ? (
            <View style={{ height: 200, width: '100%' }}>
              <Swiper
                autoplay={false}
                dotColor="#CBD5E1"
                activeDotColor="#223794"
                paginationStyle={{ bottom: -10 }}
              >
                {productDetails?.images.map((slide: any, index: number) => (
                  <FastImage
                    key={index}
                    source={{
                      uri: `${IMAGE_BASE_URL}/${slide?.imagePath || "images/default-pro.jpg"}`,
                    }}
                    style={styles.productImage}
                    resizeMode="contain"
                  />
                ))}
              </Swiper>
            </View>
          ) : (
            <FastImage
              source={{
                uri: `${IMAGE_BASE_URL}/${productDetails?.images?.find((image: any) => image?.primaryImage)?.imagePath || productDetails?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
              }}
              style={styles.productImage}
              resizeMode="contain"
            />
          )}

          {/* Expiry deductions */}
          {productDetails?.ExpiryRule && (
            <View style={{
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
            }}>
              <Text style={{
                color: '#fff',
                fontWeight: '700',
                fontSize: 12,
                fontFamily: 'SF Pro Text',
              }}>
                -{productDetails?.ExpiryRule?.deductionPercentage}%
              </Text>
            </View>
          )}

          {/* Sale Ribbon overlay */}
          {productDetails?.actualPrice > 0 && (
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

          {/* Halal icon overlay */}
          {productDetails?.halal && (
            <View style={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: 8,
              padding: 4,
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}>
              <FastImage
                source={require('../../assets/images/halal.png')}
                style={{ width: 30, height: 30 }}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
          )}
        </View>
        <Text style={styles.productName}>{productDetails?.name}</Text>
        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken ? (
          <View style={styles.priceContainer}>
            <View>
              {productDetails?.availability ? (
                <View style={styles.inStockBadge}>
                  <Text style={styles.inStockText}>
                    {t("common.productDetails.InStock")}
                  </Text>
                </View>
              ) : (
                <View style={styles.outOfStockBadge}>
                  <Text style={styles.outOfStockText}>
                    {t("common.productDetails.OutOfStock")}
                  </Text>
                </View>
              )}
            </View>
            <View>
              <Text style={styles.price}>
                <PriceLabel product={productDetails} session={session} label={true} />
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.loginContainer}>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("Login");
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
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              {t("common.productDetails.Category")}
            </Text>
            <Text style={styles.detailValue}>{productDetails?.categoryInfo?.name ? productDetails?.categoryInfo?.name : "Other category"}</Text>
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
            <Text style={styles.detailValue}>{productDetails?.EANNumber}</Text>
          </View>
          <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.detailLabel}>
              {t("common.productDetails.expiryDate")}
            </Text>
            <Text style={styles.detailValue}>{convertDateFormat(productDetails?.expiryDate)}</Text>
          </View>
        </View>

        {(!!productDetails?.shortDescription?.trim() || !!productDetails?.longDescription?.trim()) && (
          <View style={styles.headingContainer}>
            <Text style={styles.headingText}>
              {t("common.productDetails.AboutThisItem")}
            </Text>
          </View>
        )}

        {/* Short Description Row */}
        {productDetails?.shortDescription?.trim() && (
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>{language == "en"
              ? productDetails?.shortDescription
              : productDetails?.shortDescriptionDe}</Text>
          </View>
        )}

        {/* Long Description Row */}
        {productDetails?.longDescription?.trim() && (
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionText}>{language == "en"
              ? productDetails?.longDescription
              : productDetails?.longDescriptionDe}</Text>
          </View>
        )}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken ?
          <View style={[isKeyboardVisible ? {
            ...Platform.select({
              ios: {
                marginBottom: 100
              }
            })
          } : {}]}>
            {productDetails?.availability ? (
              <View>
                {isAddedToCart ? (
                  <View style={{ width: "100%", paddingHorizontal: 16, marginTop: 12 }}>
                    <Text style={styles.addedToCartText}>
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
                          <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{quantityError}</Text>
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
                    width: windowWidth - 32,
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
          : null}
      </ScrollView>
    </View >
  );
};

export default ProductDetails;
