import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Formik, FormikProps, useFormikContext } from "formik";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Linking, ScrollView, TouchableOpacity, View, useWindowDimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { ActivityIndicator, HelperText, Text, TextInput } from "react-native-paper";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { WebView } from "react-native-webview";
import * as Yup from "yup";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import ApiService from "../../services/ApiService.tsx";
import { COLOURS } from "../../Util/Color.ts";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { useScrollViewScrollToTopOnFocus } from "../../Util/Utilities.tsx";
import styles from "./index.ts";



type ContactFormValues = { name: string; email: string; phone: string; subject: string; msg: string };

const ScrollHelper = ({ scrollToInput }: { scrollToInput: (field: string) => void }) => {
  const { errors, touched } = useFormikContext<ContactFormValues>();
  useEffect(() => {
    if (errors.name && touched.name) { scrollToInput("name"); }
    else if (errors.email && touched.email) { scrollToInput("email"); }
    else if (errors.phone && touched.phone) { scrollToInput("phone"); }
    else if (errors.subject && touched.subject) { scrollToInput("subject"); }
    else if (errors.msg && touched.msg) { scrollToInput("msg"); }
  }, [errors, touched]);
  return null;
};

const Contact = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 820;
  const scrollViewRef = useRef<ScrollView>(null);
  const [inputPositions, setInputPositions] = useState<any>({});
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
  const formikRef = useRef<FormikProps<ContactFormValues>>(null);
  const refs = {
    name: useRef<any>(null),
    email: useRef<any>(null),
    phone: useRef<any>(null),
    subject: useRef<any>(null),
    msg: useRef<any>(null),
  };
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
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const isFormTwoCol = width >= 540;
  const data = [
    {
      id: 1,
      title: `${t("landingPage.contactPage.address")}`,
      purpose: "map",
      description: "Ludwig-Rinn-Str 47, 35452 Heuchelheim",
      icon: require("../../assets/images/location.webp"), // Replace with your actual icon path
      bgColor: "#EEF2FF",
      tintColor: "#223794",
    },
    {
      id: 2,
      title: `${t("landingPage.contactPage.callUsNow")}`,
      purpose: "call",
      description: "+49 175 6770000",
      icon: require("../../assets/images/mobile.webp"), // Replace with your actual icon path
      bgColor: "#ECFDF5",
      tintColor: "#059669",
    },
    {
      id: 3,
      title: `${t("landingPage.contactPage.sendYourMail")}`,
      purpose: "email",
      description: "info@b2bbazaar.de",
      icon: require("../../assets/images/mail.webp"), // Replace with your actual icon path
      bgColor: "#FFFBEB",
      tintColor: "#D97706",
    },
  ];

  const ContactFormSchema = Yup.object().shape({
    name: Yup.string().required(t("validation.Required")),
    email: Yup.string()
      .email(t("validation.invalidEmail"))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        t("validation.validEmailDomain")
      )
      .required(t("validation.Required")),
    phone: Yup.string()
      .matches(/^[0-9]+$/, t("validation.mustBeNumber", { field: t("fields.phoneNumber") }))
      .min(10, t("validation.minLength", { field: t("fields.phoneNumber"), length: 10 }))
      .required(t("validation.Required")),
    subject: Yup.string().required(t("validation.Required")),
    msg: Yup.string().required(t("validation.Required")),
  });
  const navigation = useNavigation();

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      formikRef.current?.resetForm();
    });
    return unsubscribe;
  }, [navigation]);

  const handleSubmit = async (formValues: any, { resetForm }: { resetForm: () => void }) => {

    try {
      const url = "/contact-us";
      const response = await ApiService.post(url, formValues);
      const resData = await response?.json();

      if (response?.ok && resData.status === 1) {
        toast.show(resData?.message === "We have received your message." && currentLanguage === "de" ? "Wir haben Ihre Nachricht erhalten." : `${resData?.message}`, {
          type: 'success',
          placement: 'bottom',
          duration: 3000,
          animationType: 'zoom-in',
        });
        resetForm()
      } else {
        toast.show(`${resData?.message}`, {
          type: "info",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        });
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      });
    }
  };

  const handlePress = (purpose: any) => {
    if (purpose === "call") {
      Linking.openURL("tel:+49 175 6770000");
    } else if (purpose === "email") {
      Linking.openURL("mailto:info@b2bbazaar.de");
    } else if (purpose === "map") {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Ludwig-Rinn-Str 47, 35452 Heuchelheim")}`
      );
    }
  };

  const scrollToInput = (fieldName: string) => {
    const yOffset = inputPositions[fieldName];
    if (scrollViewRef.current && yOffset !== undefined) {
      scrollViewRef.current.scrollTo({ y: yOffset - 20, animated: true });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC", overflow: "hidden" }}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <Header title={t("header.ContactUs")} />
      </CollapsibleHeaderOverlay>
      <ScrollView
        style={styles.container}
        ref={scrollViewRefForScrolling}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: headerHeight }}
      >
        <View style={styles.contactSection}>
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroIconBadge}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                <Path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>
                {t("landingPage.contactPage.getTouch")}
              </Text>
              <Text style={styles.heroSubtitle}>
                {t("landingPage.contactPage.contactMe")}
              </Text>
            </View>
          </LinearGradient>

          <View style={[styles.gridLayout, isWideLayout && styles.gridLayoutWide]}>
            <View style={isWideLayout ? styles.leftCol : styles.fullCol}>
              {data?.map((item) => (
                <TouchableOpacity
                  style={styles.card}
                  key={item.id}
                  onPress={() => handlePress(item.purpose)}
                  activeOpacity={0.78}
                >
                  <View style={[styles.iconCircle, { backgroundColor: item.bgColor }]}>
                    <Image source={item.icon} style={[styles.icon, { tintColor: item.tintColor }]} />
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardText}>{item.description}</Text>
                  </View>
                  <View style={styles.cardArrowBadge}>
                    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <Path d="M9 18l6-6-6-6" />
                    </Svg>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={isWideLayout ? styles.rightCol : styles.fullCol}>
              <View style={styles.formCard}>
                <View style={styles.formHeaderRow}>
                  <View style={styles.formHeaderLeft}>
                    <View style={styles.formHeaderIcon}>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <Path d="M22 6l-10 7L2 6" />
                      </Svg>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.subHeader}>
                        {t("landingPage.contactPage.sendUs")}
                      </Text>
                      <Text style={styles.formHeaderSubtitle}>
                        {t("common.FillInTheForm")}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.formDivider} />

                <View style={styles.inputContainer}>
                  <Formik
                    innerRef={formikRef}
                    initialValues={{
                      name: "",
                      email: "",
                      phone: "",
                      subject: "",
                      msg: "",
                    }}
                    validationSchema={ContactFormSchema}
                    onSubmit={handleSubmit}
                  >
                    {({
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      values,
                      errors,
                      touched,
                      isSubmitting,
                    }) => {
                      return (
                        <View style={{ flex: 1 }}>
                          <ScrollHelper scrollToInput={scrollToInput} />

                          <View style={[styles.formRow, isFormTwoCol && styles.formRowTwoCol]}>
                            <View style={isFormTwoCol ? styles.formHalfCol : styles.formFullCol}>
                              <Text style={styles.fieldLabel}>{t("landingPage.contactPage.contactForm.yourName")}</Text>
                              <TextInput
                                mode="outlined"
                                style={styles.input}
                                placeholder={t("landingPage.contactPage.contactForm.yourName")}
                                onChangeText={handleChange("name")}
                                onBlur={handleBlur("name")}
                                value={values.name}
                                error={touched.name && !!errors.name}
                                outlineColor="#E2E8F0"
                                activeOutlineColor="#223794"
                                theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                                textColor="#0F172A"
                                placeholderTextColor={"#94A3B8"}
                                left={
                                  <TextInput.Icon
                                    icon={() => (
                                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                        <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <Circle cx="12" cy="7" r="4" />
                                      </Svg>
                                    )}
                                  />
                                }
                              />
                              {touched.name && errors.name && (
                                <HelperText
                                  type="error"
                                  visible={touched.name && !!errors.name}
                                  style={styles.errorText}
                                >
                                  {errors.name}
                                </HelperText>
                              )}
                            </View>

                            <View style={isFormTwoCol ? styles.formHalfCol : styles.formFullCol}>
                              <Text style={styles.fieldLabel}>{t("landingPage.contactPage.contactForm.yourEmail")}</Text>
                              <TextInput
                                mode="outlined"
                                style={styles.input}
                                placeholder={t("landingPage.contactPage.contactForm.yourEmail")}
                                onChangeText={handleChange("email")}
                                onBlur={handleBlur("email")}
                                value={values.email}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                error={touched.email && !!errors.email}
                                ref={refs.email}
                                outlineColor="#E2E8F0"
                                activeOutlineColor="#223794"
                                theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                                textColor="#0F172A"
                                placeholderTextColor={"#94A3B8"}
                                left={
                                  <TextInput.Icon
                                    icon={() => (
                                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                        <Rect x="2" y="4" width="20" height="16" rx="2" />
                                        <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                      </Svg>
                                    )}
                                  />
                                }
                              />
                              {touched.email && errors.email && (
                                <HelperText
                                  type="error"
                                  visible={touched.email && !!errors.email}
                                  style={styles.errorText}
                                >
                                  {errors.email}
                                </HelperText>
                              )}
                            </View>
                          </View>

                          <View style={[styles.formRow, isFormTwoCol && styles.formRowTwoCol]}>
                            <View style={isFormTwoCol ? styles.formHalfCol : styles.formFullCol}>
                              <Text style={styles.fieldLabel}>{t("landingPage.contactPage.contactForm.Phone")}</Text>
                              <TextInput
                                mode="outlined"
                                style={styles.input}
                                placeholder={t("landingPage.contactPage.contactForm.Phone")}
                                onChangeText={handleChange("phone")}
                                onBlur={handleBlur("phone")}
                                value={values.phone}
                                keyboardType="phone-pad"
                                error={touched.phone && !!errors.phone}
                                ref={refs.phone}
                                outlineColor="#E2E8F0"
                                activeOutlineColor="#223794"
                                theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                                textColor="#0F172A"
                                placeholderTextColor={"#94A3B8"}
                                left={
                                  <TextInput.Icon
                                    icon={() => (
                                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                        <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                      </Svg>
                                    )}
                                  />
                                }
                              />
                              {touched.phone && errors.phone && (
                                <HelperText
                                  type="error"
                                  visible={touched.phone && !!errors.phone}
                                  style={styles.errorText}
                                >
                                  {errors.phone}
                                </HelperText>
                              )}
                            </View>

                            <View style={isFormTwoCol ? styles.formHalfCol : styles.formFullCol}>
                              <Text style={styles.fieldLabel}>{t("landingPage.contactPage.contactForm.subject")}</Text>
                              <TextInput
                                mode="outlined"
                                style={styles.input}
                                placeholder={t("landingPage.contactPage.contactForm.subject")}
                                onChangeText={handleChange("subject")}
                                onBlur={handleBlur("subject")}
                                value={values.subject}
                                error={touched.subject && !!errors.subject}
                                ref={refs.subject}
                                outlineColor="#E2E8F0"
                                activeOutlineColor="#223794"
                                theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                                textColor="#0F172A"
                                placeholderTextColor={"#94A3B8"}
                                left={
                                  <TextInput.Icon
                                    icon={() => (
                                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                        <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                                        <Circle cx="7" cy="7" r="1" />
                                      </Svg>
                                    )}
                                  />
                                }
                              />
                              {touched.subject && errors.subject && (
                                <HelperText
                                  type="error"
                                  visible={touched.subject && !!errors.subject}
                                  style={styles.errorText}
                                >
                                  {errors.subject}
                                </HelperText>
                              )}
                            </View>
                          </View>

                          <Text style={styles.fieldLabel}>{t("landingPage.contactPage.contactForm.YourMessageLabel")}</Text>
                          <TextInput
                            mode="outlined"
                            style={[styles.input, styles.textArea]}
                            placeholder={t("landingPage.contactPage.contactForm.YourMessageLabel")}
                            onChangeText={handleChange("msg")}
                            onBlur={handleBlur("msg")}
                            value={values.msg}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            error={touched.msg && !!errors.msg}
                            ref={refs.msg}
                            outlineColor="#E2E8F0"
                            activeOutlineColor="#223794"
                            theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                            textColor="#0F172A"
                            placeholderTextColor={"#94A3B8"}
                          />
                          {touched.msg && errors.msg && (
                            <HelperText
                              type="error"
                              visible={touched.msg && !!errors.msg}
                              style={styles.errorText}
                            >
                              {errors.msg}
                            </HelperText>
                          )}

                          <TouchableOpacity
                            activeOpacity={0.88}
                            onPress={() => handleSubmit()}
                            disabled={isSubmitting}
                            style={[styles.submitBtnWrap, isSubmitting && { opacity: 0.78 }]}
                          >
                            <LinearGradient
                              colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.button}
                            >
                              {isSubmitting ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                              ) : (
                                <>
                                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                                    <Path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                                  </Svg>
                                  <Text style={styles.submitBtnText}>
                                    {t("landingPage.contactPage.contactForm.sendMessage")}
                                  </Text>
                                </>
                              )}
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      );
                    }}
                  </Formik>
                </View>
              </View>
            </View>
          </View>
          {/* <View style={styles.mapContainer}>
            <WebView
              source={{
                uri: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d5066.073203839252!2d8.664141!3d50.589273000000006!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47bc58dc47c5fabb%3A0x35acf623e6ac539b!2zU2NOW7x0emVuc3RyYcOfZSAxLCAzNTM5OCBHaWXDn2VuLCBHZXJtYW55!5e0!3m2!1sen!2sus!4v1699963101527!5m2!1sen!2sus",
              }}
              cacheEnabled
              javaScriptEnabled
              domStorageEnabled
              nestedScrollEnabled={true}
              userAgent="Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36"
              style={{ flex: 1, height: 220 }}
            />
          </View> */}
        </View>
      </ScrollView>
    </View>
  );
};

export default Contact;
