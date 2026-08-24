import { useNavigation } from "@react-navigation/native";
import { Formik, FormikProps } from "formik";
import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { HelperText, Text, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import { windowWidth } from "../../../constants/common.constants";
import { getForgotPasswordEmail } from "../../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../../redux/store";
import { COLOURS } from "../../../Util/Color";
import styles from "./index";

const ForgotPasswordScreen = () => {
  const toast = useToast();
  const { t } = useTranslation()
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const {netConnection} = useSelector((state: RootState) => state?.auth);
  const formikRef = useRef<FormikProps<{ email: string }>>(null);

  const isTablet = windowWidth >= 600

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      formikRef.current?.resetForm();
    });
    return unsubscribe;
  }, [navigation]);
  
// comment: Validation schema for validation inputs in form field
const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email(t("validation.invalidEmail"))
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      t("validation.validEmailDomain")
    )
    .required(t("validation.Required")),
});

  //comment: handle function for submit values filled in input field 
  const handleSubmit = (values: any) => {
    values.emailRouteIdentifier = false;
    dispatch(getForgotPasswordEmail({ values }))
      .unwrap()
      .then((res) => {
        if (res?.status === 1) {
          toast.show(`${t("toast.EmailResetPasswordLink")}.`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        } else {
          toast.show(`${t("toast.SomethingWentWrongWithTheEmailForgotPassword")}.`, {
            type: 'danger',
            placement: "bottom",
            duration: 2500,
            animationType: "zoom-in",
          });
        }
      })
      .catch((error) => {
        toast.show(`${t("toast.SomethingWentWrongWithTheEmailForgotPassword")}.`, {
          type: 'danger',
          placement: "bottom",
          duration: 2500,
          animationType: "zoom-in",
        })
      }).finally (() => {
        //@ts-ignore
        navigation.navigate("Login");
      }
    )
  };

  return (
    <Formik
      innerRef={formikRef}
      initialValues={{ email: "" }}
      validationSchema={ForgotPasswordSchema}
      onSubmit={handleSubmit}
    >
      {({
        handleChange,
        handleBlur,
        handleSubmit,
        values,
        isSubmitting,
        errors,
        touched,
      }) => {
        return (
          <LinearGradient
            colors={['#F1ECFF', '#FAF9F6', '#FFFFFF']}
            style={styles.container}
          >
            <View style={styles.forgotText}>
              <View style={styles.cardContainer}>
                <Text style={styles.title}>{t("forgotpage.ForgotPassword")}</Text>
                <Text style={styles.subtitle}>
                  {t("forgotpage.EnterYourEmailAddressAssociatedWithYourAccount")}
                </Text>

                <TextInput
                  label={t("forgotpage.EnterYourEmailAddress")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("email")}
                  onBlur={handleBlur("email")}
                  value={values.email}
                  keyboardType="email-address"
                  error={touched.email && !!errors.email}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.email && errors.email && (
                  <HelperText
                    style={styles.errorText}
                    type="error"
                    visible={touched.email && !!errors.email}
                  >
                    {errors.email}
                  </HelperText>
                )}

                <TouchableOpacity
                  onPress={() => handleSubmit()}
                  disabled={isSubmitting}
                  style={[styles.button, isSubmitting && { backgroundColor: '#1E2E7B' }]}
                >
                  {isSubmitting && netConnection ? (
                    <View style={styles.buttonContainer}>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={{color: "#fff", marginLeft: 10, fontWeight: "600"}}>{t("forgotpage.EmailSending")}...</Text>
                    </View>
                  ) : (
                    <Text style={{ color: '#fff', fontSize: isTablet ? 17 : 15, fontWeight: "700" }}>
                      {t("forgotpage.GetVerificationEmail")}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.separatorContainer}>
                  <View style={styles.line} />
                  <Text style={styles.orText}>Or</Text>
                  <View style={styles.line} />
                </View>

                <TouchableOpacity onPress={() =>
                  //@ts-ignore
                  navigation.navigate("Login")}>
                  <Text style={styles.registerText}>
                    {t("forgotpage.DontHaveAnAccount")}{" "}
                    <Text style={styles.createOneText}>{t("forgotpage.SignIn")}</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        );
      }}
    </Formik>
  );
};

export default ForgotPasswordScreen;
