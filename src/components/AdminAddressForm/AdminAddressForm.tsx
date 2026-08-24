import { Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, SafeAreaView, ScrollView, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from "yup";
import { EuropeanCountries, windowWidth } from '../../constants/common.constants';
import { addAddress, getAddressListing, updateAddress } from '../../redux/slices/address/addressSlice';
import { AppDispatch, RootState } from '../../redux/store';
import { useScrollViewScrollToTopOnFocus } from '../../Util/Utilities';
import styles from '../AddressForm/index';
import BillingIcon from '../Icons/Billing/BillingIcon';
import CrossIcon from '../Icons/Cross/CrossIcon';
import ShippingIcon from '../Icons/Shipping/Shipping';
import ToggleSwitch from '../ToggleSwitch/ToggleSwitch';

const AdminAddressForm = ({ t, COLOURS, CheckoutForm, userId, handleAddressData, formAddress, setModalVisible, getProductList }: any) => {
  const session = useSelector((state: RootState) => state?.auth?.session);
  const dispatch: AppDispatch = useDispatch();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const scheme = useColorScheme();
  const isDarkMode = scheme === 'dark';
  const isTablet = windowWidth >= 600
  const scrollViewRefForScrolling = useScrollViewScrollToTopOnFocus();

  const [initialValues, setInitialValues] = useState({
    userId: userId || null,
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
  });

  useEffect(() => {
    if (formAddress) {
      setInitialValues({
        userId: userId || null,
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
      });
    }
  }, [formAddress]);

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

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      if (userId == 1 || !userId) {
        handleAddressData(values);
        setModalVisible(false);
        setLoading(false);
      } else {
        if (session?.user?.status == "authenticated" && session?.user?.accessToken) {
          setLoading(true);
          const config = { accessToken: session?.user?.accessToken };
          const action = formAddress?.id ? updateAddress({ addressId: formAddress?.id, formValues: values, config }) : addAddress({ formValues: values, config });
          const res = await dispatch(action).unwrap();
          if (res?.status === 1) {
            dispatch(getAddressListing({ config, userId })).unwrap();
            getProductList()
            setModalVisible(false);
            setLoading(false);
          }

        }
      }
    } catch (error: any) {
      if (error.inner) {
        error.inner.forEach((err: any) => toast.show(`${err?.message}`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        }));
      } else {
        toast.show(`${error?.message}`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        })
      }
      setLoading(false);
    }
  };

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

  return (
    <SafeAreaView style={styles.modalContainer}>
      <View style={styles.modalView}>
        <TouchableOpacity style={{ position: "absolute", right: 10, padding: 10, marginBottom: 10 }} onPress={() => setModalVisible(false)}><CrossIcon /></TouchableOpacity>
        <ScrollView showsVerticalScrollIndicator={false} ref={scrollViewRefForScrolling}>
          <Text style={[styles.modalHeader, { marginTop: 20 }]}>
            {t("common.addressSavedMsg")}
          </Text>
          <View style={{ marginBottom: 10 }}>
            {formAddress.addressType === 1 ?
              <View style={{ display: "flex", flexDirection: "row" }}>
                <ShippingIcon />
                <Text style={{ color: COLOURS.blue, marginLeft: 10, fontWeight: "600", fontSize: isTablet ? 17 : 14 }}>{t("adminMenu.userSection.createUserForm.ShippingAddress")}</Text>
              </View> :
              <View style={{ display: "flex", flexDirection: "row" }}>
                <BillingIcon />
                <Text style={{ color: COLOURS.blue, marginLeft: 10, fontWeight: "600", fontSize: isTablet ? 17 : 14 }}>{t("adminMenu.userSection.createUserForm.BillingAddress")}</Text>
              </View>}
          </View>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              await handleSubmit(values);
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
                    placeholderTextColor={"#a3a2a2"}
                    textColor="#696868"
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
                    onChangeText={(text) =>
                      setFieldValue("firstName", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("firstName")}
                    value={values.firstName}
                    error={touched.firstName && !!errors.firstName}
                    placeholder={t("landingPage.contactPage.addressForm.EnterName")}
                    placeholderTextColor={"#a3a2a2"}
                    textColor="#696868"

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
                    onChangeText={(text) =>
                      setFieldValue("lastName", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("lastName")}
                    value={values.lastName}
                    style={styles.input}
                    placeholder={t("landingPage.contactPage.addressForm.EnterName")}
                    placeholderTextColor={"#a3a2a2"}
                    textColor="#696868"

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
                    onChangeText={(text) =>
                      setFieldValue("streetAddress", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("streetAddress")}
                    value={values.streetAddress}
                    style={styles.input}
                    placeholder={t("landingPage.contactPage.addressForm.EnterAddress")}
                    placeholderTextColor={"#a3a2a2"}
                    textColor="#696868"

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
                    onChangeText={(text) =>
                      setFieldValue("zipcode", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("zipcode")}
                    value={values.zipcode}
                    style={styles.input}
                    placeholder={t("landingPage.contactPage.addressForm.EnterPostcode")}
                    placeholderTextColor={"#a3a2a2"}
                    keyboardType="numeric"
                    textColor="#696868"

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
                    onChangeText={(text) =>
                      setFieldValue("town", text.replace(/^\s+/, ""))
                    }
                    onBlur={handleBlur("town")}
                    value={values.town}
                    style={styles.input}
                    placeholder={t("landingPage.contactPage.addressForm.EnterTown")}
                    placeholderTextColor={"#a3a2a2"}
                    textColor="#696868"

                  />
                  {touched.town && !!errors.town && (
                    <HelperText
                      style={{ color: "red" }}
                      type="error"
                      visible={touched.town && !!errors.town}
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
                    style={[styles.input, styles.additionalInput]}
                    data={EuropeanCountries}
                    search
                    searchPlaceholder={"Search Country..."}
                    labelField="label"
                    valueField="value"
                    placeholder={t("landingPage.contactPage.addressForm.EnterCountry")}
                    value={EuropeanCountries.find((o: any) => o.value == values.country) ||
                      null}
                    onChange={(result: any) =>
                      setFieldValue("country", result?.value)
                    }
                    autoScroll={false}
                    inputSearchStyle={{
                      color: '#1d1a1aff'
                    }}
                    placeholderStyle={{ color: "#858383" }}
                    itemTextStyle={{ color: "#858383" }}
                    selectedTextStyle={{ color: "#858383" }}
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
                <View style={styles.inputContainer}>
                  <ToggleSwitch
                    label={`${t("adminMenu.userSection.createUserForm.MarkAsDefault")}`}
                    value={values.isDefault}
                    onValueChange={() =>
                      setFieldValue("isDefault", !values.isDefault)
                    }
                  />
                </View>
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
                      borderRadius: 5,
                    }}
                    //@ts-ignore
                    onPress={handleSubmit}
                    loading={isSubmitting}
                    disabled={isSubmitting || loading}
                  >
                    <Text style={{ color: "#fff" }}>{t("addressPage.form.SaveAddress")}</Text>
                  </Button>

                </View>
              </>
            )}
          </Formik>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

export default AdminAddressForm;