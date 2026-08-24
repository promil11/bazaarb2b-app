import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Formik, FormikProps, useFormikContext } from "formik";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { WebView } from "react-native-webview";
import * as Yup from "yup";
import Header from "../../components/AppHeader/Header.tsx";
import ApiService from "../../services/ApiService.tsx";
import { COLOURS } from "../../Util/Color.ts";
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
  const scrollViewRef = useRef<ScrollView>(null);
  const [inputPositions, setInputPositions] = useState<any>({});
  const scrollViewRefForScrolling = useScrollViewScrollToTopOnFocus();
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
  const data = [
    {
      id: 1,
      title: `${t("landingPage.contactPage.address")}`,
      purpose: "map",
      description: "Ludwig-Rinn-Str 47, 35452 Heuchelheim",
      icon: require("../../assets/images/location.webp"), // Replace with your actual icon path
    },
    {
      id: 2,
      title: `${t("landingPage.contactPage.callUsNow")}`,
      purpose: "call",
      description: "+49 175 6770000",
      icon: require("../../assets/images/mobile.webp"), // Replace with your actual icon path
    },
    {
      id: 3,
      title: `${t("landingPage.contactPage.sendYourMail")}`,
      purpose: "email",
      description: "info@b2bbazaar.de",
      icon: require("../../assets/images/mail.webp"), // Replace with your actual icon path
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
        "https://www.google.com/maps?q=Schützenstraße+1,+35398+Gießen&output=embed"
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
    <View style={{ height: "100%" }}>
      <Header title={t("header.ContactUs")} />
      <ScrollView style={styles.container} ref={scrollViewRefForScrolling}>
        <View style={styles.contactSection}>
          <Text style={styles.subHeader}>
            {t("landingPage.contactPage.getTouch")}
          </Text>
          <Text style={styles.description}>
            {t("landingPage.contactPage.contactMe")}
          </Text>
          {data?.map((item) => (
            <View style={styles.card} key={item.id}>
              <TouchableOpacity
                style={styles.innerCard}
                onPress={() => handlePress(item.purpose)}
                activeOpacity={0.7}
              >
                <View style={styles.iconWrapper}>
                  <View style={styles.iconCircle}>
                    <Image source={item.icon} style={styles.icon} />
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardText}>{item.description}</Text>
                </View>
              </TouchableOpacity>
            </View>
          ))}

          <Text style={styles.subHeader}>
            {t("landingPage.contactPage.sendUs")}
          </Text>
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
              }) => {
                return (
                  <View style={{ marginTop: 10, flex: 1 }}>
                    <ScrollHelper scrollToInput={scrollToInput} />
                    <TextInput
                      label={t("landingPage.contactPage.contactForm.yourName")}
                      mode="outlined"
                      style={styles.input}
                      onChangeText={handleChange("name")}
                      onBlur={handleBlur("name")}
                      value={values.name}
                      error={touched.name && !!errors.name}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                      textColor="#0F172A"
                      placeholderTextColor={"#94A3B8"}
                    />
                    {touched.name && errors.name && (
                      <HelperText
                        type="error"
                        visible={touched.name && !!errors.name}
                        style={{ color: "red" }}
                      >
                        {errors.name}
                      </HelperText>
                    )}

                    <TextInput
                      label={t("landingPage.contactPage.contactForm.yourEmail")}
                      mode="outlined"
                      style={styles.input}
                      onChangeText={handleChange("email")}
                      onBlur={handleBlur("email")}
                      value={values.email}
                      keyboardType="email-address"
                      error={touched.email && !!errors.email}
                      ref={refs.email}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                      textColor="#0F172A"
                      placeholderTextColor={"#94A3B8"}
                    />
                    {touched.email && errors.email && (
                      <HelperText
                        type="error"
                        visible={touched.email && !!errors.email}
                        style={{ color: "red" }}
                      >
                        {errors.email}
                      </HelperText>
                    )}

                    <TextInput
                      label={t("landingPage.contactPage.contactForm.Phone")}
                      mode="outlined"
                      style={styles.input}
                      onChangeText={handleChange("phone")}
                      onBlur={handleBlur("phone")}
                      value={values.phone}
                      keyboardType="phone-pad"
                      error={touched.phone && !!errors.phone}
                      ref={refs.phone}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                      textColor="#0F172A"
                      placeholderTextColor={"#94A3B8"}
                    />
                    {touched.phone && errors.phone && (
                      <HelperText
                        type="error"
                        visible={touched.phone && !!errors.phone}
                        style={{ color: "red" }}
                      >
                        {errors.phone}
                      </HelperText>
                    )}

                    <TextInput
                      label={t("landingPage.contactPage.contactForm.subject")}
                      mode="outlined"
                      style={styles.input}
                      onChangeText={handleChange("subject")}
                      onBlur={handleBlur("subject")}
                      value={values.subject}
                      error={touched.subject && !!errors.subject}
                      ref={refs.subject}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                      textColor="#0F172A"
                      placeholderTextColor={"#94A3B8"}
                    />
                    {touched.subject && errors.subject && (
                      <HelperText
                        type="error"
                        visible={touched.subject && !!errors.subject}
                        style={{ color: "red" }}
                      >
                        {errors.subject}
                      </HelperText>
                    )}

                    <TextInput
                      label={t("landingPage.contactPage.contactForm.YourMessageLabel")}
                      mode="outlined"
                      style={[styles.input, styles.textArea]}
                      onChangeText={handleChange("msg")}
                      onBlur={handleBlur("msg")}
                      value={values.msg}
                      multiline
                      numberOfLines={4}
                      error={touched.msg && !!errors.msg}
                      ref={refs.msg}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                      textColor="#0F172A"
                      placeholderTextColor={"#94A3B8"}
                    />
                    {touched.msg && errors.msg && (
                      <HelperText
                        type="error"
                        visible={touched.msg && !!errors.msg}
                        style={{ color: "red" }}
                      >
                        {errors.msg}
                      </HelperText>
                    )}

                    <Button
                      mode="contained"
                      style={styles.button}
                      onPress={() => handleSubmit()}
                      textColor="#fff"
                    >
                      {t("landingPage.contactPage.contactForm.sendMessage")}
                    </Button>
                  </View>
                );
              }}
            </Formik>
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
