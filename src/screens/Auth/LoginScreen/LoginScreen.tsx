import { useNavigation } from "@react-navigation/native";
import { Formik, FormikProps } from "formik";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, TouchableOpacity, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import LinearGradient from "react-native-linear-gradient";
import { HelperText, Text, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import EyeCloseIcon from "../../../components/Icons/Eye/EyeClose.tsx";
import EyeOpenIcon from "../../../components/Icons/EyeOpen/EyeOpen.tsx";
import { windowWidth } from "../../../constants/common.constants.ts";
import { LoginAuth, logout, navigationToLogin } from "../../../redux/slices/authSlice.tsx";
import { resetProduct, setBrandsChecked, setCategoryFilter } from "../../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../../redux/store.ts";
import { COLOURS } from "../../../Util/Color.ts";
import styles from "./index.ts";


const Login = () => {
  const toast = useToast();
  const { t } = useTranslation()
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { redirectToLogin } = useSelector((state: RootState) => state.auth);
  const formikRef = useRef<FormikProps<{ email: string; password: string }>>(null);

  const isTablet = windowWidth >= 600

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
            t("validation.validEmailDomain")
          )
          .required(t("validation.Required")),
        password: Yup.string().required(t("validation.Required")),
      }),
    [t]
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
          successColor: "green"
        });
      })
      .catch((error: any) => {
        console.log(error, "errorrrr")
        {
          error?.message === 'Network request failed' && toast.show(`${error?.message}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
        dispatch(setCategoryFilter(null))
        dispatch(setBrandsChecked(null))
        //@ts-ignore
        dispatch(resetProduct())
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
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <LinearGradient
              colors={["#F1ECFF", "#FAF9F6", "#FFFFFF"]}
              style={styles.container}
            >
              <ScrollView 
                contentContainerStyle={styles.scrollContainer} 
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.innerFormContainer}>
                  <TouchableOpacity
                    style={styles.logoContainer}
                    onPress={() => {
                      //@ts-ignore
                      !redirectToLogin && navigation.navigate("Home")
                      dispatch(navigationToLogin(false))
                    }}
                  >
                    <Image
                      source={require("../../../assets/images/BazaarAppLogo.png")}
                      style={styles.logo}
                    />
                  </TouchableOpacity>
                  <View style={styles.cardContainer}>
                    <Text style={styles.welcomeTitle}>
                      {t("loginPage.Login")}
                    </Text>
                    <Text style={styles.modalTextSmall}>
                      {t("loginPage.PleaseEnterYourCredentials")}
                    </Text>

                    <TextInput
                      label={t("loginPage.Emailaddress")}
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

                    <View style={styles.passwordContainer}>
                      <TextInput
                        label={t("loginPage.Password")}
                        mode="outlined"
                        style={styles.input}
                        secureTextEntry={!passwordVisible}
                        onChangeText={handleChange("password")}
                        onBlur={handleBlur("password")}
                        value={values.password}
                        error={touched.password && !!errors.password}
                        outlineColor="#E2E8F0"
                        activeOutlineColor="#223794"
                        theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                        placeholderTextColor={"#94A3B8"}
                        textColor="#0F172A"
                      />
                      <TouchableOpacity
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
                      <View style={styles.rememberMeContainer} />
                      <TouchableOpacity
                        onPress={() => {
                          //@ts-ignore
                          navigation.navigate("ForgetPassword");
                        }}
                      >
                        <Text style={styles.forgotPassword}>{t("loginPage.forgotPassword")}</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleSubmit()}
                      disabled={isSubmitting}
                      style={[styles.button, isSubmitting && { backgroundColor: '#1E2E7B' }]}
                    >
                      {isSubmitting ? (
                        <View style={styles.loginButton}>
                          <ActivityIndicator size="small" color="#fff" />
                          <Text style={styles.loginText}>{t("loginPage.GetLogin")}...</Text>
                        </View>
                      ) : (
                        <Text style={{ color: '#fff', fontSize: isTablet ? 17 : 15, fontWeight: "700" }}>
                          {t("loginPage.GetLogin")}
                        </Text>
                      )}
                    </TouchableOpacity>

                    <View style={styles.separatorContainer}>
                      <View style={styles.line} />
                      <Text style={styles.orText}>Or</Text>
                      <View style={styles.line} />
                    </View>

                    <TouchableOpacity
                      onPress={() =>
                        //@ts-ignore
                        navigation.navigate("Register")
                      }
                    >
                      <Text style={styles.registerText}>
                        {t("loginPage.DontHaveAnAccount")}{" "}
                        <Text style={styles.createOneText}>{t("loginPage.SignUp")}</Text>
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </LinearGradient>
          </KeyboardAvoidingView>
        );
      }}
    </Formik>
  );
};

export default Login;
