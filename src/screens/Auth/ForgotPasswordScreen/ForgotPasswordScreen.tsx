import { useNavigation } from "@react-navigation/native";
import { Formik, FormikProps } from "formik";
import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { HelperText, Text, TextInput } from "react-native-paper";
import Svg, { Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import { getForgotPasswordEmail } from "../../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../../redux/store";
import styles from "./index";

const BackArrowWhite = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19L5 12L12 5"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BackArrowIndigo = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19L5 12L12 5"
      stroke="#223794"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ArrowRightWhite = () => (
  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12H19M13 6L19 12L13 18"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MailFieldIcon = () => (
  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
    <Rect x={2} y={4} width={20} height={16} rx={2} stroke="#64748B" strokeWidth={2} />
    <Path
      d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
      stroke="#64748B"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const HeroRecoveryIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={11} width={18} height={11} rx={2.5} stroke="#223794" strokeWidth={2} />
    <Path
      d="M7 11V7a5 5 0 0 1 9.9-1"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const ForgotPasswordScreen = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const { netConnection } = useSelector((state: RootState) => state?.auth);
  const formikRef = useRef<FormikProps<{ email: string }>>(null);
  const { width: liveWidth } = useWindowDimensions();
  const isTablet = liveWidth >= 600;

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
        t("validation.validEmailDomain"),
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
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        } else {
          toast.show(`${t("toast.SomethingWentWrongWithTheEmailForgotPassword")}.`, {
            type: "danger",
            placement: "bottom",
            duration: 2500,
            animationType: "zoom-in",
          });
        }
      })
      .catch(() => {
        toast.show(`${t("toast.SomethingWentWrongWithTheEmailForgotPassword")}.`, {
          type: "danger",
          placement: "bottom",
          duration: 2500,
          animationType: "zoom-in",
        });
      })
      .finally(() => {
        //@ts-ignore
        navigation.navigate("Login");
      });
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
            colors={["#DCE6FF", "#EEF3FF", "#F8FAFC"]}
            locations={[0, 0.4, 1]}
            style={styles.container}
          >
            <View style={styles.ambientOrbTop} pointerEvents="none" />
            <View style={styles.ambientOrbBottom} pointerEvents="none" />

            <KeyboardAvoidingView
              style={styles.keyboardView}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.forgotText}>
                  <View style={styles.authCardShell}>
                    <LinearGradient
                      colors={["#172578", "#223794", "#3B5BDB"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.heroBanner}
                    >
                      <View style={styles.heroOrbOne} pointerEvents="none" />
                      <View style={styles.heroOrbTwo} pointerEvents="none" />

                      <View style={styles.heroTopActions}>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.backHomePill}
                          onPress={() =>
                            //@ts-ignore
                            navigation.navigate("Login")
                          }
                        >
                          <BackArrowWhite />
                        </TouchableOpacity>
                        <View style={styles.b2bBadge}>
                          <View style={styles.b2bDot} />
                          <Text style={styles.b2bBadgeText}>ACCOUNT RECOVERY</Text>
                        </View>
                      </View>

                      <View style={styles.heroIconPill}>
                        <HeroRecoveryIcon />
                      </View>

                      <Text style={styles.title}>
                        {t("forgotpage.ForgotPassword")}
                      </Text>
                      <Text style={styles.subtitle}>
                        {t("forgotpage.EnterYourEmailAddressAssociatedWithYourAccount")}
                      </Text>
                    </LinearGradient>

                    <View style={styles.cardContainer}>
                      <Text style={styles.fieldLabel}>
                        {t("forgotpage.EnterYourEmailAddress")}
                      </Text>
                      <TextInput
                        mode="outlined"
                        placeholder={t("forgotpage.EnterYourEmailAddress")}
                        style={styles.input}
                        onChangeText={handleChange("email")}
                        onBlur={handleBlur("email")}
                        value={values.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={touched.email && !!errors.email}
                        outlineColor="#E2E8F0"
                        activeOutlineColor="#223794"
                        theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                        placeholderTextColor="#94A3B8"
                        textColor="#0F172A"
                        left={<TextInput.Icon icon={() => <MailFieldIcon />} />}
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
                        activeOpacity={0.88}
                        onPress={() => handleSubmit()}
                        disabled={isSubmitting}
                        style={[
                          styles.submitWrap,
                          isSubmitting && { opacity: 0.78 },
                        ]}
                      >
                        <LinearGradient
                          colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.button}
                        >
                          {isSubmitting && netConnection ? (
                            <View style={styles.buttonContainer}>
                              <ActivityIndicator size="small" color="#fff" />
                              <Text style={styles.loadingBtnText}>
                                {t("forgotpage.EmailSending")}...
                              </Text>
                            </View>
                          ) : (
                            <View style={styles.buttonContainer}>
                              <Text
                                style={[
                                  styles.primaryBtnText,
                                  { fontSize: isTablet ? 16 : 15 },
                                ]}
                              >
                                {t("forgotpage.GetVerificationEmail")}
                              </Text>
                              <ArrowRightWhite />
                            </View>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.backToLoginCard}
                        onPress={() =>
                          //@ts-ignore
                          navigation.navigate("Login")
                        }
                      >
                        <BackArrowIndigo />
                        <Text style={styles.backToLoginText}>
                          {t("forgotpage.SignIn")}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </LinearGradient>
        );
      }}
    </Formik>
  );
};

export default ForgotPasswordScreen;
