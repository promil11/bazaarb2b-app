import { useNavigation } from "@react-navigation/native";
import { Formik, FormikProps } from "formik";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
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
import EyeCloseIcon from "../../../components/Icons/Eye/EyeClose.tsx";
import EyeOpenIcon from "../../../components/Icons/EyeOpen/EyeOpen.tsx";
import { LoginAuth, logout, navigationToLogin } from "../../../redux/slices/authSlice.tsx";
import {
  resetProduct,
  setBrandsChecked,
  setCategoryFilter,
} from "../../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../../redux/store.ts";
import styles from "./index.ts";

const BackArrowIcon = () => (
  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19L5 12L12 5"
      stroke="#334155"
      strokeWidth={2.1}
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

const LockFieldIcon = () => (
  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={11} width={18} height={11} rx={2} stroke="#64748B" strokeWidth={2} />
    <Path
      d="M7 11V7a5 5 0 0 1 10 0v4"
      stroke="#64748B"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const Login = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { redirectToLogin } = useSelector((state: RootState) => state.auth);
  const formikRef = useRef<FormikProps<{ email: string; password: string }>>(null);
  const { width: liveWidth } = useWindowDimensions();
  const isTablet = liveWidth >= 600;

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  // comment: Validation schema memoized to avoid recreating the Yup object tree on every render
  const LoginSchema = useMemo(
    () =>
      Yup.object().shape({
        email: Yup.string()
          .email(t("validation.invalidEmail"))
          .matches(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            t("validation.validEmailDomain"),
          )
          .required(t("validation.Required")),
        password: Yup.string().required(t("validation.Required")),
      }),
    [t],
  );

  //comment: handle function for submit values filled in input field
  const handleSubmit = async (values: any) => {
    const userData = {
      email: values.email,
      password: values.password,
    };
    dispatch(LoginAuth({ params: userData, toast, t }))
      .unwrap()
      .then(() => {
        toast.show(`${t("popupmessage.LoginSuccessful")}`, {
          type: "success",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green",
        });
      })
      .catch((error: any) => {
        {
          error?.message === "Network request failed" &&
            toast.show(`${error?.message}`, {
              type: "danger",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
        }
        dispatch(setCategoryFilter(null));
        dispatch(setBrandsChecked(null));
        //@ts-ignore
        dispatch(resetProduct());
        dispatch(logout());
      });
  };

  // Reset form when screen comes into focus — placed at top level (Rules of Hooks)
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      formikRef.current?.resetForm();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <Formik
      innerRef={formikRef}
      initialValues={{ email: "", password: "" }}
      validationSchema={LoginSchema}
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
            colors={["#EEF2FF", "#F5F7FF", "#F8FAFC"]}
            locations={[0, 0.42, 1]}
            style={styles.screen}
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
                <View style={styles.innerFormContainer}>
                  <View style={styles.authCardShell}>
                    <LinearGradient
                      colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.heroAccentBar}
                    />

                    <View style={styles.heroBanner}>
                      <View style={styles.heroTopActions}>
                        <TouchableOpacity
                          activeOpacity={0.75}
                          style={styles.backHomePill}
                          accessibilityRole="button"
                          accessibilityLabel="Back"
                          onPress={() => {
                            //@ts-ignore
                            !redirectToLogin && navigation.navigate("Home");
                            dispatch(navigationToLogin(false));
                          }}
                        >
                          <BackArrowIcon />
                        </TouchableOpacity>
                        <View style={styles.b2bBadge}>
                          <View style={styles.b2bDot} />
                          <Text style={styles.b2bBadgeText}>B2B PORTAL</Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.82}
                        style={styles.logoWrap}
                        onPress={() => {
                          //@ts-ignore
                          !redirectToLogin && navigation.navigate("Home");
                          dispatch(navigationToLogin(false));
                        }}
                      >
                        <View style={styles.logoFrame}>
                          <Image
                            source={require("../../../assets/images/BazaarAppLogo.png")}
                            style={styles.logo}
                            resizeMode="contain"
                          />
                        </View>
                      </TouchableOpacity>

                      <Text style={styles.welcomeTitle}>
                        {t("loginPage.Login")}
                      </Text>
                      <Text style={styles.modalTextSmall}>
                        {t("loginPage.PleaseEnterYourCredentials")}
                      </Text>
                    </View>

                    <View style={styles.heroDivider} />

                    <View style={styles.cardContainer}>
                      {/* Auth Switch Tabs */}
                      <View style={styles.authTabsBar}>
                        <View style={[styles.authTab, styles.authTabActive]}>
                          <Text style={[styles.authTabText, styles.authTabTextActive]}>
                            {t("loginPage.Login")}
                          </Text>
                        </View>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.authTab}
                          onPress={() =>
                            //@ts-ignore
                            navigation.navigate("Register")
                          }
                        >
                          <Text style={styles.authTabText}>
                            {t("loginPage.SignUp")}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.fieldLabel}>{t("loginPage.Emailaddress")}</Text>
                      <TextInput
                        mode="outlined"
                        placeholder={t("loginPage.Emailaddress")}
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

                      <Text style={[styles.fieldLabel, { marginTop: 10 }]}>
                        {t("loginPage.Password")}
                      </Text>
                      <View style={styles.passwordContainer}>
                        <TextInput
                          mode="outlined"
                          placeholder={t("loginPage.Password")}
                          style={[styles.input, { paddingRight: 36 }]}
                          secureTextEntry={!passwordVisible}
                          onChangeText={handleChange("password")}
                          onBlur={handleBlur("password")}
                          value={values.password}
                          error={touched.password && !!errors.password}
                          outlineColor="#E2E8F0"
                          activeOutlineColor="#223794"
                          theme={{ colors: { background: "#F8FAFC" }, roundness: 14 }}
                          placeholderTextColor="#94A3B8"
                          textColor="#0F172A"
                          left={<TextInput.Icon icon={() => <LockFieldIcon />} />}
                        />
                        <TouchableOpacity
                          activeOpacity={0.75}
                          onPress={togglePasswordVisibility}
                          style={styles.eyeIcon}
                        >
                          {passwordVisible ? <EyeOpenIcon /> : <EyeCloseIcon />}
                        </TouchableOpacity>
                      </View>
                      {touched.password && errors.password && (
                        <HelperText
                          style={styles.errorText}
                          type="error"
                          visible={touched.password && !!errors.password}
                        >
                          {errors.password}
                        </HelperText>
                      )}

                      <View style={styles.bottomContainer}>
                        <TouchableOpacity
                          activeOpacity={0.75}
                          style={styles.forgotPill}
                          onPress={() => {
                            //@ts-ignore
                            navigation.navigate("ForgetPassword");
                          }}
                        >
                          <Text style={styles.forgotPassword}>
                            {t("loginPage.forgotPassword")}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.88}
                        onPress={() => handleSubmit()}
                        disabled={isSubmitting}
                        style={[
                          styles.submitWrap,
                          isSubmitting && styles.buttonDisabled,
                        ]}
                      >
                        <LinearGradient
                          colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.button}
                        >
                          {isSubmitting ? (
                            <View style={styles.loginButton}>
                              <ActivityIndicator size="small" color="#fff" />
                              <Text style={styles.loginText}>
                                {t("loginPage.GetLogin")}...
                              </Text>
                            </View>
                          ) : (
                            <View style={styles.loginButton}>
                              <Text
                                style={[
                                  styles.primaryButtonText,
                                  { fontSize: isTablet ? 16 : 15 },
                                ]}
                              >
                                {t("loginPage.GetLogin")}
                              </Text>
                              <ArrowRightWhite />
                            </View>
                          )}
                        </LinearGradient>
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

export default Login;
