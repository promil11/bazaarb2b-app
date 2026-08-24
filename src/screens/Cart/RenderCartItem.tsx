import { IMAGE_BASE_URL } from "@envModule";
import { useNavigation } from "@react-navigation/native";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import * as Animatable from 'react-native-animatable';
import FastImage from "react-native-fast-image";
import Tooltip from "react-native-walkthrough-tooltip";
import { useDispatch, useSelector } from "react-redux";
import styles from ".";
import DeleteIcon from "../../components/Icons/Delete/DeleteIcon";
import InfoIcon from "../../components/Icons/Info/Info";
import MinusIcon from "../../components/Icons/Minus/MinusIcon";
import PlusIcon from "../../components/Icons/Plus/PlusIcon";
import { windowWidth } from "../../constants/common.constants";
import { addToCart, getCartListing, updateCartItemQuantity } from "../../redux/slices/cart/cartSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { formatEuropeNumbers } from "../../Util/Utilities";

const RenderCartItem = ({ item, index, handleConfirmDelete, setSelectedImage, setModalVisibleImage, lineAmount }: any) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const session: any = useSelector((state: RootState) => state?.auth?.session);
  const { address }: any = useSelector((state: RootState) => state?.address || {});
  const billingAddress = Array.isArray(address)
    ? address.find((key: any) => key?.addressType == 2 && key?.isDefault == 1)
    : null;
  const billingCountry = billingAddress?.country || "";
  const showVatColumns = billingCountry === "DE" || billingCountry === "GERMANY";
  const [tooltipVisible, setTooltipVisible] = useState(false);
  // Tracks whether a quantity API call is in-flight; prevents item.quantity sync from overriding local state
  const isPendingRef = useRef(false);

  const isTablet = windowWidth >= 600;

  let role = session?.user?.roleId ?? 0;
  role = item?.product?.priceType == 0 ? 0 : item?.product?.prices?.length > 1 ? role : 0;
  const productPrice = item?.product?.prices?.find((p: any) => p?.roleId == role);

  const [quantity, setQuantity] = useState<any>(() => ({
    current: item?.quantity ?? productPrice?.minimum_unit ?? 1,
    max: productPrice?.maximum_unit !== "" ? productPrice?.maximum_unit : 1000000,
    min: productPrice?.minimum_unit ?? 1,
    steps: productPrice?.step ?? 1,
  }));

  // Sync local quantity from Redux/props only when no update is in-flight
  useEffect(() => {
    if (!session?.user?.accessToken || isPendingRef.current) return;
    setQuantity((prev: any) => ({
      ...prev,
      current: item?.quantity ?? productPrice?.minimum_unit ?? 1,
    }));
  }, [item?.quantity]);

  // Stable debounce created once — values are passed as arguments so no recreation needed
  const debouncedUpdate = useRef(
    debounce(async (productId: number, newQuantity: number, token: string, dispatchFn: AppDispatch) => {
      try {
        await dispatchFn(
          addToCart({
            formValues: { productId, quantity: newQuantity },
            config: { accessToken: token },
          })
        );
      } catch {
        // On network/API failure resync from server
        dispatchFn(getCartListing({ accessToken: token } as any));
      } finally {
        isPendingRef.current = false;
      }
    }, 500)
  );

  useEffect(() => {
    const debounced = debouncedUpdate.current;
    return () => debounced.cancel();
  }, []);

  const addToCartHandler = useCallback(
    (type: "Increasing" | "Decreasing") => {
      if (!session?.user?.accessToken) return;
      setQuantity((prev: any) => {
        const adjustment = type === "Decreasing" ? -parseInt(prev.steps) : parseInt(prev.steps);
        const newQuantity = Math.max(
          Math.min(parseInt(prev.current) + adjustment, prev.max ? parseInt(prev.max) : 10000000),
          parseInt(prev.min)
        );
        if (newQuantity !== parseInt(prev.current)) {
          isPendingRef.current = true;
          // Optimistic Redux update so CartScreen totals update immediately
          dispatch(updateCartItemQuantity({ productId: item.product.id, quantity: newQuantity }));
          debouncedUpdate.current(item.product.id, newQuantity, session.user.accessToken, dispatch);
          return { ...prev, current: newQuantity };
        }
        return prev;
      });
    },
    [dispatch, item?.product?.id, session?.user?.accessToken]
  );

  const handleInputChange = (text: string) => {
    const inputQuantity = parseInt(text || "0", 10);
    if (isNaN(inputQuantity)) return;
    const validatedQuantity = Math.max(Math.min(inputQuantity, quantity.max), quantity.min);
    isPendingRef.current = true;
    dispatch(updateCartItemQuantity({ productId: item.product.id, quantity: validatedQuantity }));
    setQuantity((prev: any) => ({ ...prev, current: validatedQuantity }));
    debouncedUpdate.current(item.product.id, validatedQuantity, session?.user?.accessToken, dispatch);
  };

  const openModal = useCallback((imageUrl: any) => {
    setSelectedImage(imageUrl);
    setModalVisibleImage(true);
  }, [setSelectedImage, setModalVisibleImage]);

  const itemPrice = Number(productPrice?.discount_total_price || productPrice?.total_price) || 0;
  const isPfandApplicable = (item?.product?.pfand !== undefined && item?.product?.pfand !== null
    ? Number(item?.product?.pfand) > 0
    : item?.product?.cent === 0.25 ||
    item?.product?.cent === "0.25" ||
    (Number(item?.product?.cent) > 0 &&
      item?.product?.cent !== 1 &&
      item?.product?.cent !== "1"));
  const pfandRate = Number(item?.product?.pfand !== undefined && item?.product?.pfand !== null ? item.product.pfand : 0.25);
  const pfandTotal = item?.quantity * item?.product?.unitCount * pfandRate;

  const isKastenpfandApplicable =
    (item?.product?.isKastenpfandEnabled === true || item?.product?.isKastenpfandEnabled === 1) &&
    Number(item?.product?.kastenpfand || 0) > 0;
  const kastenpfandRate = Number(item?.product?.kastenpfand ?? 0);
  const kastenpfandTotal = item?.quantity * kastenpfandRate;

  return (
    <View style={[styles.card, styles.additionCard]}>
      <View style={{ width: "32%", paddingLeft: 12 }}>
        <Animatable.View
          animation="pulse"
          duration={2000}
          iterationCount={1}
          style={styles.subCard}
        >
          <TouchableOpacity style={styles.imageModal} onPress={() =>
            openModal(`${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`)
          }>
            <FastImage
              style={[styles.stretch, styles.additionStretch]}
              source={{
                uri: `${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
              }}
              resizeMode="contain"
            />
            {item?.actualPrice > 0 && (
              <View style={styles.ribbonWrapperList}>
                <Text style={styles.ribbonList}>ON SALE!</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animatable.View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: 12 }}>
        <View style={styles.rightCartHalf}>
          <View style={{ width: "100%", marginTop: 10 }}>
            <View style={styles.subRightCartHalf}>
              <Text style={styles.productDisplayText} numberOfLines={2}>
                {isTablet ? item?.product?.name?.length > 60
                  ? `${item?.product?.name.slice(0, 60)}...`
                  : item?.product?.name : item?.product?.name?.length > 33
                  ? `${item?.product?.name.slice(0, 30)}...`
                  : item?.product?.name}
              </Text>
              <TouchableOpacity onPress={() => handleConfirmDelete(item.id)} style={styles.btnOpacity}>
                <DeleteIcon />
              </TouchableOpacity>
            </View>

            {session?.user?.status === "authenticated" && session?.user?.accessToken && (
              <View style={[styles.itemDetailsRow, { marginTop: 4 }]}>
                <View style={{ flex: 1 }}>
                  {isPfandApplicable && (
                    <Text style={styles.pfandText} numberOfLines={1}>
                      Pfand - {item?.quantity}x{item?.product?.unitCount}x{pfandRate.toFixed(2)} = € {formatEuropeNumbers(pfandTotal)}
                    </Text>
                  )}
                  {isKastenpfandApplicable && (
                    <Text style={styles.pfandText} numberOfLines={1}>
                      Kastenpfand - {item?.quantity}x{kastenpfandRate.toFixed(2)} = € {formatEuropeNumbers(kastenpfandTotal)}
                    </Text>
                  )}
                  <Text style={styles.basePriceText} numberOfLines={1}>
                    {formatEuropeNumbers(itemPrice)} x {quantity.current} = € {formatEuropeNumbers(item?.quantity * itemPrice)}
                  </Text>
                </View>

                <View style={item?.product?.availability ? styles.stockBadgeSuccess : styles.stockBadgeDanger}>
                  <Text style={item?.product?.availability ? styles.stockBadgeSuccessText : styles.stockBadgeDangerText}>
                    {item?.product?.availability ? t("common.productDetails.InStock") : t("common.productDetails.OutOfStock")}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {session?.user?.status === "authenticated" && session?.user?.accessToken ? (
            <View style={{ width: "100%", marginBottom: 10 }}>
              <View style={styles.bottomRow}>
                <View style={styles.containerQuantity}>
                  <TouchableOpacity
                    style={styles.buttonQuantity}
                    disabled={parseInt(item?.quantity) === parseInt(productPrice?.minimum_unit)}
                    onPress={() => addToCartHandler("Decreasing")}
                  >
                    <MinusIcon />
                  </TouchableOpacity>
                  <Text style={styles.inputQuantity}>
                    {quantity.current}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonQuantity}
                    disabled={
                      parseInt(item?.quantity) === parseInt(productPrice?.maximum_unit) ||
                      parseInt(item?.quantity) + parseInt(productPrice?.step) > parseInt(productPrice?.maximum_unit)
                    }
                    onPress={() => addToCartHandler("Increasing")}
                  >
                    <PlusIcon />
                  </TouchableOpacity>
                </View>

                <Text style={styles.priceDisplay}>
                  € {formatEuropeNumbers(quantity.current * itemPrice)}
                </Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={() =>
              //@ts-ignore
              navigation.navigate("Login")
            }>
              <Text style={{ color: "red", fontSize: 13 }}>{t("common.LoginToSeePrice")}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default React.memo(RenderCartItem);
