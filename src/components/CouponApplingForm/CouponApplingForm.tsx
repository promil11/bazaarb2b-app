"use client";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Button } from "react-native-paper";
import Svg, { Path } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import styles from ".";
import { resetCoupon, resetCouponInfo, verifyCoupon, } from "../../redux/slices/coupon/couponSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { convertToBerlinTime } from "../../Util/Utilities";
import CrossIcon from "../Icons/Cross/CrossIcon";

const CouponApplingForm = (props: any) => {
  const { productList, userId, removeCoupon = false, existingCoupon } = props;
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { t } = useTranslation();
  const toast = useToast();
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const dispatch: AppDispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [couponMsg, setCouponMsg] = useState<any>({ type: null, message: null, });
  const [selectedProduct, setSelectedProduct] = useState(
    productList && productList?.length > 0 ? productList : cartItems
  );
  const [buttonLoading, setButtonLoading] = useState(false)

  const [currentLanguage, setCurrentLanguage] = useState("de")
  const couponInfo: any = useSelector((state: RootState) => state.coupon.couponInfo);
  const setFieldValueRef = React.useRef<any>(null);
  const [couponField, setCouponField] = useState(
    couponInfo?.name || existingCoupon?.name || ""
  );
  useEffect(() => {
    setCouponField(couponInfo?.name ? couponInfo?.name : "")
    setSelectedProduct(
      productList && productList?.length > 0 ? productList : cartItems
    );
  }, [productList, cartItems]);

  // Sync field when existingCoupon loads asynchronously (e.g. order data arrives late)
  useEffect(() => {
    if (existingCoupon?.name) {
      setCouponField(existingCoupon.name);
      setFieldValueRef.current?.("couponCode", existingCoupon.name);
    }
  }, [existingCoupon?.name]);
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

  useEffect(() => {
    setCouponField("")
  }, [resetCoupon, resetCouponInfo])

  useEffect(() => {
    if (removeCoupon && !existingCoupon) {
      setCouponField("")
      //@ts-ignore
      dispatch(resetCouponInfo())
    }
  }, [])

  useEffect(() => {
    if (couponMsg?.type === "error") {
      toast.show(couponMsg?.message === "Coupon is invalid" && currentLanguage == "de" ? "Coupon ist ungültig" : couponMsg?.message === "This coupon is no longer valid. Please try another offer." && currentLanguage == "de" ? "Dieser Coupon ist nicht mehr gültig. Bitte versuchen Sie ein anderes Angebot." : `${couponMsg?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    } else if (couponMsg?.type === "success") {
      toast.show(couponMsg?.message === "Coupon applied successfully" && currentLanguage == "de" ? "Coupon erfolgreich angewendet" : `${couponMsg?.message}`, {
        type: 'success',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, [couponMsg]);

  const handleSubmit = async (formValues: any) => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      try {
        setButtonLoading(true)
        if (!formValues?.couponCode && formValues?.couponCode?.length == 0) {
          toast.show(`${t("toast.CouponFieldMustCode")}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
          return
        }
        const config = {
          accessToken: session?.user?.accessToken,
        };
        dispatch(
          verifyCoupon({
            couponCode: formValues?.couponCode,
            userId: userId,
            config,
          })
        )
          .unwrap()
          .then((res: any) => {
            setLoading(false);
            setButtonLoading(false)
            if (selectedProduct && selectedProduct?.length > 0) {
              const totalAmount = selectedProduct.reduce(
                (acc: any, item: any) => {
                  const categorySlug =
                    item?.categorySlug ||
                    item?.product?.categoryInfo?.categorySlug ||
                    "";
                  if (categorySlug === "vapes-gas") return acc;
                  const productPrice = item?.product?.prices?.find((item: any) => item?.roleId == (item?.product?.priceType == 0 ? 0 : item?.product?.prices?.length > 1
                    ? session?.user?.roleId || 0
                    : 0))
                  return (
                    acc +
                    (item?.price ||
                      productPrice?.discount_total_price ||
                      productPrice?.total_price) *
                    item.quantity
                  );
                },
                0
              );
              if (totalAmount <= res?.data?.validAfterAmt) {
                setCouponMsg(currentLanguage == "en" ? {
                  type: "error",
                  message: "Coupon is not valid for this amount",
                } : {
                  type: "error",
                  message: "Der Coupon ist für diesen Betrag nicht gültig"
                });
                //@ts-ignore
                dispatch(resetCouponInfo());
                return;
              }
              if (
                convertToBerlinTime(res?.data?.couponStartDate) >
                convertToBerlinTime(null)
              ) {
                setCouponMsg(currentLanguage == "en" ? {
                  type: "error",
                  message: "Coupon is not valid.",
                } : {
                  type: "error",
                  message: "Der Coupon ist nicht gültig.",
                });
                //@ts-ignore
                dispatch(resetCouponInfo());
                return;
              }
              if (
                convertToBerlinTime(res?.data?.couponEndData) <
                convertToBerlinTime(null)
              ) {
                setCouponMsg(currentLanguage == "en" ? {
                  type: "error",
                  message: "Coupon has expired.",
                } : {
                  type: "error",
                  message: "Coupon ist abgelaufen.",
                });
                //@ts-ignore
                dispatch(resetCouponInfo());
                return;
              }
              if (res?.status == 1) {
                setCouponMsg({ type: "success", message: res?.message });
              } else {
                setCouponMsg({ type: "error", message: res?.message });
                //@ts-ignore
                dispatch(resetCouponInfo());
              }
            } else {
              setCouponMsg(currentLanguage == "en" ? { type: "error", message: "Add product first!" } : { ype: "error", message: "Produkt zuerst hinzufügen!" });
              //@ts-ignore
              dispatch(resetCouponInfo());
              setButtonLoading(false)
              return;
            }
          })
          .catch((error) => {
            setCouponMsg({ type: "error", message: error?.message }),
              //@ts-ignore
              dispatch(resetCouponInfo());
          });
      } catch (error) {
        setLoading(false);
        setButtonLoading(false)
      } finally {
        setButtonLoading(false)
      }
    }
  };

  const handleChangeValue = (value: any, setFieldValue: any) => {
    setFieldValue("couponCode", value)
  }
  const validationSchema = Yup.object().shape({});
  return (
    <>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <Formik
          initialValues={{ couponCode: couponInfo?.name || existingCoupon?.name || couponField }}
          validationSchema={validationSchema}
          onSubmit={(values, { setSubmitting }) => {
            setSubmitting(false);
            handleSubmit(values);
          }}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => {
            setFieldValueRef.current = setFieldValue;
            return (
              <View style={styles.container}>
                <View style={styles.headerRow}>
                  <View style={styles.headerIcon}>
                    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      <Path d="M7 7h.01" />
                    </Svg>
                  </View>
                  <Text style={styles.sectionTitle}>{t("common.Coupon")}</Text>
                </View>

                <View style={styles.inputContainer}>
                  <View style={styles.inputBox}>
                    <TextInput
                      style={styles.input}
                      placeholder={`${t("common.enterCoupon")}`}
                      onChangeText={(value) => {
                        setCouponField(value)
                        handleChangeValue(value, setFieldValue)
                      }}
                      placeholderTextColor="#94A3B8"
                      onBlur={handleBlur("couponCode")}
                      value={values.couponCode}
                      editable={
                        !(props?.order?.userDetails?.userRoleDet?.[0]?.isAdmin == 4)
                      }
                    />
                    {couponField ? (
                      <TouchableOpacity
                        style={styles.clearBtn}
                        onPress={() => {
                          //@ts-ignore
                          dispatch(resetCouponInfo())
                          //@ts-ignore
                          dispatch(resetCoupon())
                          setCouponField("")
                          setFieldValue("couponCode", "")
                          props.onRemoveCoupon?.()
                        }}
                      >
                        <CrossIcon />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                  <Button
                    mode="contained"
                    onPress={() => handleSubmit()}
                    style={styles.applyButton}
                    contentStyle={{ height: 44 }}
                    loading={buttonLoading}
                    disabled={buttonLoading}
                    textColor="#fff"
                  >
                    <Text style={styles.applyButtonText}>{t("common.apply")}</Text>
                  </Button>
                </View>
              </View>
            )
          }}
        </Formik>
      )}
    </>
  );
};

export default CouponApplingForm;
