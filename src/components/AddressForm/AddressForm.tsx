import CheckBox from '@react-native-community/checkbox';
import { useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Formik } from 'formik';
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, SafeAreaView, ScrollView, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from "yup";
import styles from '.';
import { useScrollViewScrollToTopOnFocus } from '../../Util/Utilities';
import { EuropeanCountries, windowWidth } from '../../constants/common.constants';
import { addAddress, getAddressListing, updateAddress } from '../../redux/slices/address/addressSlice';
import { getCartListing } from '../../redux/slices/cart/cartSlice';
import { getShippingRules } from '../../redux/slices/order/orderSlice';
import { AppDispatch, RootState } from '../../redux/store';
import BillingIcon from '../Icons/Billing/BillingIcon';
import CrossIcon from '../Icons/Cross/CrossIcon';
import ShippingIcon from '../Icons/Shipping/Shipping';
import ToggleSwitch from '../ToggleSwitch/ToggleSwitch';

const AddressForm = ({ t, COLOURS, formAddress, setModalVisible, handleNextStep, goWithFlow, setShowAddressListModal, newAddress }: any) => {
  const toast = useToast();
  const scheme = useColorScheme();
  const dispatch: AppDispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const [addressType, setAddressType] = useState({})
  const [sameAsShipping, setSameAsShipping] = useState(false)
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const scrollViewRefForScrolling = useScrollViewScrollToTopOnFocus();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const address = useSelector((state: RootState) => state?.address.address);

  const isDarkMode = scheme === 'dark';
  const isTablet = windowWidth >= 600

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    });

    return unsubscribe;
  }, [navigation]);

  const validationSchema = Yup.object().shape({
    companyName: Yup.string()
      .trim()
      .matches(/^[^'"]*$/, "Special characters (like ' or \") are not allowed")
      .required(t("validation.Required")),
    firstName: Yup.string()
      .min(3, t("validation.mustBeGreaterThan", { field: t("fields.firstName"), value: 3 }))
      .matches(/^[\s\S]*$/, t("validation.invalidCharacters", { field: t("fields.firstName") }))
      .required(t("validation.Required")),
    lastName: Yup.string()
      .matches(/^[\s\S]*$/, t("validation.invalidCharacters", { field: t("fields.lastName") }))
      .required(t("validation.Required")),
    country: Yup.string().required(t("validation.Required")),
    town: Yup.string()
      .matches(/^[\s\S]*$/, t("validation.invalidCharacters", { field: t("fields.town") }))
      .required(t("validation.Required")),
    zipcode: Yup.string()
      .required(t("validation.Required"))
      .matches(/^[0-9]+$/, t("validation.mustBeNumber", { field: t("fields.zipcode") }))
      .min(3, t("validation.mustBeGreaterThan", { field: t("fields.zipcode"), value: 3 }))
      .max(10, t("validation.mustBeLowerThan", { field: t("fields.zipcode"), value: 10 })),
    streetAddress: Yup.string()
      .min(3, t("validation.mustBeGreaterThan", { field: t("fields.streetAddress"), value: 3 }))
      .matches(/^[\s\S]*$/, t("validation.invalidCharacters", { field: t("fields.streetAddress") }))
      .required(t("validation.Required")),
  });


  let defaultInitialValues = {
    firstName:
      formAddress && formAddress?.firstName
        ? formAddress.firstName
        : "",
    lastName:
      formAddress && formAddress?.lastName ? formAddress.lastName : "",
    companyName:
      formAddress && formAddress?.companyName
        ? formAddress.companyName
        : "",
    country:
      formAddress && formAddress?.country ? formAddress.country : "",
    streetAddress:
      formAddress && formAddress?.streetAddress
        ? formAddress.streetAddress
        : "",
    streetAddressDetails:
      formAddress && formAddress?.streetAddressDetails
        ? formAddress?.streetAddressDetails
        : "",
    zipcode:
      formAddress && formAddress?.zipcode ? formAddress.zipcode : "",
    town: formAddress && formAddress?.town ? formAddress.town : "",
    addressType:
      formAddress && formAddress?.addressType
        ? formAddress?.addressType
        : 1,
    isDefault:
      formAddress && formAddress?.isDefault ? formAddress?.isDefault : 0,
  };

  const [initialValues, setInitialValues] = useState(defaultInitialValues);

  let isSameAsBilling: any = address?.filter((val: any, index: any) => val.addressType == 2)
  let isSameAsShipping: any = address?.filter((val: any, index: any) => val.addressType == 1)


  useEffect(() => {
    if (formAddress) {
      const defaultAddress = address && address.find(
        (addressItem: any) =>
          addressItem.addressType !== formAddress?.addressType &&
          addressItem.isDefault == 1
      );
      //@ts-ignore
      if (defaultAddress && defaultAddress?.firstName !== '' && sameAsShipping) {
        defaultInitialValues = {
          firstName: defaultAddress?.firstName || "",
          lastName: defaultAddress?.lastName || "",
          companyName: defaultAddress?.companyName || "",
          country: defaultAddress?.country || "",
          streetAddress: defaultAddress?.streetAddress || "",
          streetAddressDetails: defaultAddress?.streetAddressDetails || "",
          zipcode: defaultAddress?.zipcode || "",
          town: defaultAddress?.town || "",
          addressType: defaultAddress?.addressType || 1,
          isDefault: defaultAddress?.isDefault || 0,
        };
        setInitialValues(defaultInitialValues);
      } else {
        defaultInitialValues = {
          firstName: formAddress?.firstName || "",
          lastName: formAddress?.lastName || "",
          companyName: formAddress?.companyName || "",
          country: formAddress?.country || "",
          streetAddress: formAddress?.streetAddress || "",
          streetAddressDetails: formAddress?.streetAddressDetails || "",
          zipcode: formAddress?.zipcode || "",
          town: formAddress?.town || "",
          addressType: formAddress?.addressType || 1,
          isDefault: formAddress?.isDefault || 0,
        };
        setInitialValues(defaultInitialValues);
      }
    }
  }, [formAddress, sameAsShipping, address]);

  const handleSameASSubmit = async (formValues: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      try {
        const config = {
          accessToken: session?.user?.accessToken,
        };

        const updatedFormValues = {
          ...formValues,
          addressType: addressType, // Example logic for toggling
        };
        let newAddData = sameAsShipping && updatedFormValues ? updatedFormValues : formValues
        dispatch(
          newAddData?.id
            ? updateAddress({ addressId: newAddData?.id, formValues: newAddData, config })
            : addAddress({ formValues: newAddData, config })
        ).unwrap()
          .then((res: any) => {
            if (res?.status == 1) {
              if (goWithFlow) {
                handleNextStep()
              } else {
                setLoading(false);
                if (res.status === 1) {
                  dispatch(getAddressListing({ config }))
                    .unwrap()
                    .then((res: any) => {
                      setModalVisible(false);
                      setLoading(false);

                    })
                    .catch((error) => setLoading(false));
                }
              }
            }
          });
      } catch (error) {
        //@ts-ignore
        toast.show(`${error?.message}`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        });
      }
    }
  };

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

  const handleSubmit = async (formValues: any) => {
    try {
      if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
        setLoading(true);
        try {
          const config = {
            accessToken: session?.user?.accessToken,
          };
          dispatch(
            formAddress?.id
              ? updateAddress({ addressId: formAddress?.id, formValues, config })
              : addAddress({ formValues, config })
          )
            .unwrap()
            .then((res: any) => {
              if (res?.status == 1) {
                if (goWithFlow) {
                  handleNextStep()
                } else {

                  setLoading(false);
                  if (res.status === 1) {
                    dispatch(getAddressListing({ config }))
                      .unwrap()
                      .then((res: any) => {
                        setModalVisible(false);
                        setLoading(false);
                        dispatch(getShippingRules({ config, roleId: session?.user?.roleId }));
                        dispatch(getAddressListing({ config }));
                        //@ts-ignore
                        dispatch(getCartListing(config)).unwrap().then((res) => {
                        });
                      })
                      .catch((error) => setLoading(false));
                  }
                }
              }
            })
            .catch((error: any) => setLoading(false));
          setModalVisible(false);
        } catch (error) {
          //@ts-ignore
          toast.show(`${error?.message}`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green"
          });
          setLoading(false);
          setModalVisible(false);
        }
      }
    }

    finally {
      typeof setShowAddressListModal === 'function' && setShowAddressListModal(true)
    }
  };

  const checkboxTintColors = {
    true: COLOURS.blue, // Checked state
    false: isDarkMode ? "#555555" : "#555555" // Unchecked state (white in dark mode, black in light mode)
  };

  return (

    <SafeAreaView style={styles.modalContainer}>
      <View style={styles.modalView}>
        <Pressable style={({ pressed }) => [
          styles.button, { position: "absolute", right: 10, padding: 10, marginBottom: 10, zIndex: 1000, marginTop: 10 },
          pressed ? styles.pressedStyle : null,
        ]} onPress={() => { setModalVisible(false); typeof setShowAddressListModal === 'function' && setShowAddressListModal(true) }}><CrossIcon />
        </Pressable>

        <ScrollView showsVerticalScrollIndicator={false} ref={scrollViewRefForScrolling}>
          {/* <ScrollView showsVerticalScrollIndicator={false} ref={scrollViewRef}> */}
          <View style={{
            backgroundColor: "rgba(34, 55, 148, 0.05)",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 14,
            marginTop: 20,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center"
          }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(34, 55, 148, 0.1)",
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12
            }}>
              {formAddress.addressType === 1 ? <ShippingIcon /> : <BillingIcon />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{
                color: "#1E293B",
                fontWeight: "800",
                fontSize: 16,
                fontFamily: "SF Pro Text"
              }}>
                {formAddress.addressType === 1 
                  ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                  : t("adminMenu.userSection.createUserForm.BillingAddress")}
              </Text>
              <Text style={{
                color: "#64748B",
                fontSize: 12,
                marginTop: 2,
                fontFamily: "SF Pro Text"
              }}>
                {t("common.addressSavedMsg")}
              </Text>
            </View>
          </View>
          {((formAddress.addressType === 1 && isSameAsShipping?.length == 0 && isSameAsBilling?.length > 0) || (formAddress.addressType === 2 && isSameAsBilling?.length == 0 && isSameAsShipping?.length > 0)) &&
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              borderWidth: 1,
              borderColor: "#E2E8F0",
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
            }}>
              <CheckBox
                value={sameAsShipping}
                onValueChange={() => {
                  setSameAsShipping((prev) => !prev)

                  //@ts-ignore
                  const defaultAddress = address.find(
                    (addressItem: any) =>
                      addressItem.addressType !== formAddress?.addressType &&
                      addressItem.isDefault == 1
                  );
                  //@ts-ignore
                  const remainingAddresses = address.filter(
                    (addressItem: any) => addressItem.addressType !== formAddress?.addressType
                  );

                  const addressToDisplay = defaultAddress || remainingAddresses[0];
                  //@ts-ignore
                  const { id, ...rest } = addressToDisplay;

                  const formValues = {
                    ...rest,
                    addressType: formAddress?.addressType,
                  };
                  //@ts-ignore
                  handleSameASSubmit(formValues);

                  setInitialValues(formValues);
                  typeof setShowAddressListModal === 'function' && setShowAddressListModal(true)
                }}
                tintColors={checkboxTintColors}
                style={{
                  ...Platform.select({
                    android: {
                      borderColor: checkboxTintColors.false, borderWidth: 1
                    }
                  })
                }}
              />
              <Text style={{ fontWeight: "600", fontSize: 14, marginLeft: 8, color: "#1E293B", fontFamily: "SF Pro Text" }}>
                {formAddress.addressType === 1 ? `${t("adminMenu.userSection.createUserForm.SameAsBillingAddress")} ?` : `${t("adminMenu.userSection.createUserForm.SameAsShippingAddress")} ?`}
              </Text>
            </View>}
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {

              sameAsShipping ? await handleSameASSubmit(values) :
                await handleSubmit(values);
              resetForm();
              setSubmitting(false);
              resetForm();
            }}
            enableReinitialize
          >
            {({
              handleBlur,
              values,
              errors,
              touched,
              setFieldValue,
              handleSubmit,
              isSubmitting
            }) => (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.CompanyName")}</Text>
                  <TextInput
                    mode="outlined"
                    label={""}
                    onChangeText={(text) =>
                      setFieldValue("companyName", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("companyName")}
                    value={values.companyName}
                    style={styles.input}
                    placeholder={t("landingPage.contactPage.addressForm.EnterCompanyName")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                    outlineColor={touched.companyName && !!errors.companyName ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.companyName && !!errors.companyName ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    error={touched.companyName && !!errors.companyName}
                  />

                  {touched.companyName && errors.companyName && (
                    <HelperText
                      type="error"
                      visible={touched.companyName && !!errors.companyName}
                      style={{ color: "red" }}
                    >
                      {touched.companyName &&
                        typeof errors.companyName === "string" &&
                        errors.companyName}
                    </HelperText>
                  )}

                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.FirstName")}</Text>
                  <TextInput
                    label={""}
                    mode="outlined"
                    style={styles.input}
                    outlineColor={touched.firstName && !!errors.firstName ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.firstName && !!errors.firstName ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    onChangeText={(text) =>
                      setFieldValue("firstName", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("firstName")}
                    value={values.firstName}
                    error={touched.firstName && !!errors.firstName}
                    placeholder={t("landingPage.contactPage.addressForm.EnterName")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                  />
                  {touched.firstName && errors.firstName && (
                    <HelperText
                      type="error"
                      visible={touched.firstName && !!errors.firstName}
                      style={{ color: "red" }}
                    >
                      {touched.firstName &&
                        typeof errors.firstName === "string" &&
                        errors.firstName}
                    </HelperText>
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.LastName")}</Text>

                  <TextInput
                    mode="outlined"
                    label={""}
                    style={styles.input}
                    outlineColor={touched.lastName && !!errors.lastName ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.lastName && !!errors.lastName ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    onChangeText={(text) =>
                      setFieldValue("lastName", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("lastName")}
                    value={values.lastName}
                    error={touched.lastName && !!errors.lastName}
                    placeholder={t("landingPage.contactPage.addressForm.EnterName")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                  />
                  {touched.lastName && !!errors.lastName && (
                    <HelperText
                      type="error"
                      visible={touched.lastName && !!errors.lastName}
                      style={{ color: "red" }}
                    >
                      {touched.lastName &&
                        typeof errors.lastName === "string" &&
                        errors.lastName}
                    </HelperText>
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.StreetAddress")}</Text>

                  <TextInput
                    mode="outlined"
                    label={""}
                    style={styles.input}
                    outlineColor={touched.streetAddress && !!errors.streetAddress ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.streetAddress && !!errors.streetAddress ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    onChangeText={(text) =>
                      setFieldValue("streetAddress", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("streetAddress")}
                    value={values.streetAddress}
                    placeholder={t("landingPage.contactPage.addressForm.EnterAddress")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                    error={touched.streetAddress && !!errors.streetAddress}
                  />
                  {touched.streetAddress && !!errors.streetAddress && (
                    <HelperText
                      type="error"
                      visible={
                        touched.streetAddress && !!errors.streetAddress
                      }
                      style={{ color: "red" }}
                    >
                      {touched.streetAddress &&
                        typeof errors.streetAddress === "string" &&
                        errors.streetAddress}
                    </HelperText>
                  )}
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.PostalCode")}</Text>

                  <TextInput
                    mode="outlined"
                    label={""}
                    style={styles.input}
                    outlineColor={touched.zipcode && !!errors.zipcode ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.zipcode && !!errors.zipcode ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    onChangeText={(text) =>
                      setFieldValue("zipcode", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("zipcode")}
                    value={values.zipcode}
                    placeholder={t("landingPage.contactPage.addressForm.EnterPostcode")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                    error={touched.zipcode && !!errors.zipcode}
                    keyboardType="numeric"
                  />
                  {touched.zipcode && !!errors.zipcode && (
                    <HelperText
                      type="error"
                      visible={touched.zipcode && !!errors.zipcode}
                      style={{ color: "red" }}
                    >
                      {touched.zipcode &&
                        typeof errors.zipcode === "string" &&
                        errors.zipcode}
                    </HelperText>
                  )}
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.TownCity")}</Text>

                  <TextInput
                    mode="outlined"
                    label={""}
                    style={styles.input}
                    outlineColor={touched.town && !!errors.town ? "#EF4444" : "#E2E8F0"}
                    activeOutlineColor={touched.town && !!errors.town ? "#EF4444" : "#223794"}
                    theme={{ colors: { background: '#FFFFFF', text: '#1E293B' }, roundness: 10 }}
                    onChangeText={(text) =>
                      setFieldValue("town", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("town")}
                    value={values.town}
                    placeholder={t("landingPage.contactPage.addressForm.EnterTown")}
                    placeholderTextColor={"#94A3B8"}
                    textColor='#1E293B'
                    error={touched.town && !!errors.town}
                  />
                  {touched.town && !!errors.town && (
                    <HelperText

                      type="error"
                      visible={touched.town && !!errors.town}
                      style={{ color: "red" }}
                    >
                      {touched.town &&
                        typeof errors.town === "string" &&
                        errors.town}
                    </HelperText>
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>{t("landingPage.contactPage.addressForm.CountryRegion")}</Text>

                  <Dropdown
                    key={`category-select-for-venue`}
                    style={styles.additionalInput}
                    data={EuropeanCountries}
                    search
                    searchPlaceholder={"Search Country..."}
                    labelField="label"
                    valueField="value"
                    placeholder={t("landingPage.contactPage.addressForm.EnterCountry")}
                    value={EuropeanCountries.find((o: any) => o.value == values.country) ||
                      null}
                    onChange={(result) =>
                      setFieldValue("country", result?.value)
                    }
                    autoScroll={false}
                    inputSearchStyle={{
                      color: '#1E293B'
                    }}
                    placeholderStyle={{ color: "#94A3B8", fontSize: 14 }}
                    itemTextStyle={{ color: "#1E293B", fontSize: 14 }}
                    selectedTextStyle={{ color: "#1E293B", fontSize: 14 }}
                  />

                  {touched.country && !!errors.country && (
                    <HelperText
                      type="error"
                      visible={touched.country && !!errors.country}
                      style={{ color: "red" }}
                    >
                      {touched.country &&
                        typeof errors.country === "string" &&
                        errors.country}
                    </HelperText>
                  )}
                </View>

                <View style={[styles.inputContainer, { marginBottom: 10 }]}>
                  <ToggleSwitch
                    label={`${t("adminMenu.userSection.createUserForm.MarkAsDefault")}`}
                    value={values.isDefault}
                    onValueChange={() =>
                      setFieldValue("isDefault", !values.isDefault)
                    }
                  />
                </View>
                {!newAddress ?
                  <View style={[styles.buttonContainer, isKeyboardVisible ? {
                    ...Platform.select({
                      ios: {
                        // marginBottom: 300
                      }
                    })
                  } : {}]}>

                    <Button
                      mode="contained"
                      style={{
                        backgroundColor: COLOURS.blue,
                        borderRadius: 10,
                        height: 48,
                        justifyContent: "center",
                      }}
                      //@ts-ignore
                      onPress={handleSubmit}
                      loading={isSubmitting}
                      disabled={isSubmitting || loading}
                      textColor='#fff'
                    >
                      <Text style={{ fontSize: isTablet ? 18 : 15, fontWeight: "700", color: "#fff" }}>{t("addressPage.form.SaveAddress")}</Text>
                    </Button>
                  </View> :
                  <View style={[styles.buttonContainer, isKeyboardVisible ? {
                    ...Platform.select({
                      ios: {
                        // marginBottom: 300
                      }
                    })
                  } : {}]}>

                    <TouchableOpacity
                      style={{
                        backgroundColor: COLOURS.blue,
                        borderRadius: 10,
                        height: 48,
                        justifyContent: "center",
                        alignItems: "center"
                      }}
                      //@ts-ignore
                      onPress={handleSubmit}
                    >
                      <Text style={{ color: "#fff", fontSize: isTablet ? 18 : 15, fontWeight: "700" }}>{formAddress.addressType === 1 ? `${t("addressPage.form.SaveShippingAddress")}` : `${t("addressPage.form.SaveBillingAddress")}`}</Text>
                    </TouchableOpacity>
                  </View>
                }
              </>
            )}
          </Formik>
        </ScrollView>

      </View>
    </SafeAreaView>

  )
}

export default AddressForm;