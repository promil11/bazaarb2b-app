import CheckBox from "@react-native-community/checkbox";
import { useNavigation } from "@react-navigation/native";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import { launchImageLibrary } from "react-native-image-picker";
import LinearGradient from "react-native-linear-gradient";
import { HelperText, Text, TextInput } from "react-native-paper";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import DeleteAdminIcon from "../../../components/Icons/DeleteAdmin/DeleteAdmin.tsx";
import RegisterConfirmationIcon from "../../../components/Icons/RegisterConfirmation/RegisterConfirmation.tsx";
import UploadIcon from "../../../components/Icons/Upload/Upload.tsx";
import { RootState } from "../../../redux/store.ts";
import ApiService from "../../../services/ApiService.tsx";
import NewsletterService from "../../../services/NewsletterService";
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

const FieldIcon = ({ type }: { type: "company" | "user" | "mail" | "phone" | "doc" }) => {
  if (type === "company") {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Rect x={3} y={7} width={18} height={14} rx={2} stroke="#64748B" strokeWidth={2} />
        <Path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#64748B" strokeWidth={2} />
      </Svg>
    );
  }
  if (type === "user") {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="#64748B" strokeWidth={2} strokeLinecap="round" />
        <Circle cx={12} cy={7} r={4} stroke="#64748B" strokeWidth={2} />
      </Svg>
    );
  }
  if (type === "mail") {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Rect x={2} y={4} width={20} height={16} rx={2} stroke="#64748B" strokeWidth={2} />
        <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke="#64748B" strokeWidth={2} strokeLinecap="round" />
      </Svg>
    );
  }
  if (type === "phone") {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path
          d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
          stroke="#64748B"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="#64748B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6M16 13H8M16 17H8" stroke="#64748B" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
};

const SectionLabel = ({
  title,
  icon,
  badge,
}: {
  title: string;
  icon: "account" | "business";
  badge?: string;
}) => (
  <View style={styles.sectionHeaderRow}>
    <View style={styles.sectionHeaderLeft}>
      <View style={styles.sectionIconBadge}>
        {icon === "account" ? (
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
            <Path
              d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
              stroke="#223794"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : (
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
            <Rect
              x={2}
              y={7}
              width={20}
              height={14}
              rx={2}
              stroke="#223794"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M16 21V5C16 4.46957 15.7893 3.96086 15.4142 3.58579C15.0391 3.21071 14.5304 3 14 3H10C9.46957 3 8.96086 3.21071 8.58579 3.58579C8.21071 3.96086 8 4.46957 8 5V21"
              stroke="#223794"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        )}
      </View>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
    {badge ? (
      <View style={styles.sectionPill}>
        <Text style={styles.sectionPillText}>{badge}</Text>
      </View>
    ) : null}
  </View>
);

//comment: initial values of registeration form
const initialValues = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  companyName: null,
  documentVerified: false,
  businessInfo: {
    vat_id: "",
    business_registration_number: "",
  },
  status: 2,
  userImage: "",
  isImage: true,
  roleId: null,
  doMailSend: true,
  sendNotification: true,
  registerNewsletter: true,
};

const Register = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [previewImages, setPreviewImages] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { width: liveWidth } = useWindowDimensions();
  const isTablet = liveWidth >= 600;
  const isTwoCol = liveWidth >= 520;

  // comment: Validation schema for validation inputs in form field
  const validationSchema = Yup.object().shape({
    companyName: Yup.string().trim().required(t("validation.Required")),
    firstName: Yup.string().required(t("validation.Required")),
    lastName: Yup.string().required(t("validation.Required")),
    email: Yup.string()
      .email(t("validation.invalidEmail"))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        t("validation.validEmailDomain"),
      )
      .required(t("validation.Required")),
    phoneNumber: Yup.string()
      .matches(
        /^[0-9]+$/,
        t("validation.mustBeNumber", { field: t("fields.phoneNumber") }),
      )
      .min(
        10,
        t("validation.minLength", {
          field: t("fields.phoneNumber"),
          length: 10,
        }),
      )
      .required(t("validation.Required")),
    businessInfo: Yup.object().shape({
      vat_id: Yup.string().required(t("validation.Required")),
      business_registration_number: Yup.string().required(
        t("validation.Required"),
      ),
    }),
  });

  //comment: handle function for multiple image pick
  const handleMultipleImagePicker = ({ setFieldValue }: any) => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.style.display = "none";
      input.onchange = () => {
        const file = input.files?.[0];
        if (input.parentNode) input.parentNode.removeChild(input);
        if (!file) return;
        const selectedImage = {
          uri: URL.createObjectURL(file),
          fileName: file.name,
          type: file.type || "image/jpeg",
          imagePath: URL.createObjectURL(file),
          isPrimary: true,
          file,
        };
        setPreviewImages([selectedImage]);
        setFieldValue("businessImage", [selectedImage]);
      };
      document.body.appendChild(input);
      input.click();
      return;
    }

    launchImageLibrary(
      {
        mediaType: "photo",
        selectionLimit: 1,
      },
      (response) => {
        if (response.didCancel) {
          toast.show("User cancelled image picker", {
            type: "success",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green",
          });
        } else if (response.errorCode) {
        } else {
          if (response.assets && response.assets.length > 0) {
            const selectedImage = {
              ...response.assets[0],
              imagePath: response.assets[0].uri,
              isPrimary: true,
            };
            setPreviewImages([selectedImage]);
            setFieldValue("businessImage", [selectedImage]);
          }
        }
      },
    );
  };

  //comment: handle function for delete picked image
  const handleDeleteImage = async (
    _index: any,
    imageId: any,
    setFieldValue: any,
  ) => {
    try {
      if (imageId) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const response = await ApiService.delete(
          `/product-image/${imageId}`,
          config,
        );
        const result = await response.json();

        if (result.status === 1) {
          setPreviewImages([]);
          setFieldValue("productImage", []);
          setFieldValue("businessImage", []);
        }
      } else {
        setPreviewImages([]);
        setFieldValue("productImage", []);
        setFieldValue("businessImage", []);
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  //comment: handle function for submit values filled in input field
  const handleSubmit = async (formValues: any, { resetForm }: any) => {
    // Non-blocking newsletter subscription if checkbox is selected
    if (formValues?.registerNewsletter && formValues?.email) {
      NewsletterService.subscribeSafely(formValues.email);
    }
    try {
      const url = "/register";
      if (formValues.businessImage) {
        const formdata: any = new FormData();
        if (formValues?.businessImage?.length) {
          Array?.from(formValues?.businessImage).forEach((image: any) => {
            if (Platform.OS === "web" && image?.file) {
              formdata.append("userImage", image.file);
            } else {
              formdata.append("userImage", {
                uri: image.uri,
                type: image.type,
                name: image.fileName,
                imagePath: image.imagePath,
              });
            }
          });
        } else {
          formdata.append("userImage", formValues?.businessImage);
        }
        formdata.append(
          "firstName",
          formValues.firstName ? formValues.firstName : "",
        );
        formdata.append(
          "lastName",
          formValues.lastName ? formValues.lastName : "",
        );
        formdata.append(
          "email",
          formValues.email ? formValues.email?.toLowerCase() : "",
        );
        formdata.append(
          "phoneNumber",
          formValues.phoneNumber ? formValues.phoneNumber : "",
        );
        formdata.append(
          "companyName",
          formValues.companyName ? formValues.companyName : "",
        );
        formdata.append(
          "documentVerified",
          formValues.documentVerified ? formValues.documentVerified : false,
        );
        formdata.append(
          "businessInfo",
          formValues.businessInfo
            ? JSON.stringify(formValues.businessInfo)
            : null,
        );
        formdata.append("sendNotification", true);
        formdata.append("status", formValues.status ? formValues.status : 2);
        formdata.append("doMailSend", true);
        formdata.append("addressDetails", JSON.stringify([]));
        const response = await ApiService.upload(url, formdata, {
          method: "POST",
          accessToken: session?.user?.accessToken,
        });
        const data = await response.json();
        if (response.ok && data?.status === 1) {
          setShowModal(true);
          toast.show(`${data?.message}`, {
            type: "info",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
          resetForm();
          setPreviewImages([]);
        } else {
          toast.show(`${data?.error?.message}`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      } else {
        formValues = {
          ...formValues,
          doMailSend: true,
          businessInfo: formValues.businessInfo
            ? JSON.stringify(formValues.businessInfo)
            : "",
          addressDetails: JSON.stringify([]),
        };
        const response = await ApiService.post(url, formValues);
        const data = await response.json();
        if (response.ok && data?.status === 1) {
          resetForm();
          setShowModal(true);
        } else {
          toast.show(`${data?.error?.message}`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });

    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={async (values, { setSubmitting, resetForm }) => {
          await handleSubmit(values, { resetForm });
          setSubmitting(false);
        }}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          isSubmitting,
          values,
          errors,
          touched,
          setFieldValue,
        }: any) => {
          const renderInput = ({
            name,
            label,
            value,
            error,
            isTouched,
            keyboardType,
            autoCapitalize,
            iconType,
          }: {
            name: string;
            label: string;
            value: any;
            error: any;
            isTouched: any;
            keyboardType?: any;
            autoCapitalize?: any;
            iconType: "company" | "user" | "mail" | "phone" | "doc";
          }) => (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <TextInput
                mode="outlined"
                placeholder={label}
                style={styles.input}
                onChangeText={handleChange(name)}
                onBlur={handleBlur(name)}
                value={value ?? ""}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                error={Boolean(isTouched && error)}
                outlineColor="#E2E8F0"
                activeOutlineColor="#223794"
                theme={{ colors: { background: "#FFFFFF" }, roundness: 14 }}
                placeholderTextColor="#94A3B8"
                textColor="#0F172A"
                left={<TextInput.Icon icon={() => <FieldIcon type={iconType} />} />}
              />
              {isTouched && error ? (
                <HelperText type="error" visible style={styles.errorText}>
                  {error}
                </HelperText>
              ) : null}
            </View>
          );

          return (
            <LinearGradient
              colors={["#EEF2FF", "#F5F7FF", "#F8FAFC"]}
              locations={[0, 0.38, 1]}
              style={styles.modalView}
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
                  <View
                    style={[
                      styles.mainContainer,
                      isKeyboardVisible && Platform.OS === "ios"
                        ? { marginBottom: 300 }
                        : null,
                    ]}
                  >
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
                            style={styles.backPill}
                            accessibilityRole="button"
                            accessibilityLabel="Back"
                            onPress={() =>
                              //@ts-ignore
                              navigation.navigate("Login")
                            }
                          >
                            <BackArrowIcon />
                          </TouchableOpacity>
                          <View style={styles.partnerBadge}>
                            <View style={styles.partnerDot} />
                            <Text style={styles.partnerBadgeText}>
                              B2B REGISTRATION
                            </Text>
                          </View>
                        </View>

                        <View style={styles.logoWrap}>
                          <View style={styles.logoFrame}>
                            <Image
                              source={require("../../../assets/images/BazaarAppLogo.png")}
                              style={styles.logo}
                              resizeMode="contain"
                            />
                          </View>
                        </View>

                        <Text style={styles.modalText}>
                          {t("registrationPage.CreateAnAccount")}
                        </Text>
                        <Text style={styles.heroSubtext}>
                          {t("loginPage.PleaseEnterYourCredentials")}
                        </Text>
                      </View>

                      <View style={styles.heroDivider} />

                      <View style={styles.cardContainer}>
                        {/* Auth Switch Tabs */}
                        <View style={styles.authTabsBar}>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.authTab}
                            onPress={() =>
                              //@ts-ignore
                              navigation.navigate("Login")
                            }
                          >
                            <Text style={styles.authTabText}>
                              {t("loginPage.Login")}
                            </Text>
                          </TouchableOpacity>
                          <View style={[styles.authTab, styles.authTabActive]}>
                            <Text style={[styles.authTabText, styles.authTabTextActive]}>
                              {t("loginPage.SignUp")}
                            </Text>
                          </View>
                        </View>

                        {/* Section 1: Account Details */}
                        <View style={styles.sectionCard}>
                          <SectionLabel
                            title={
                              t("registrationPage.companyName") || "Account Details"
                            }
                            icon="account"
                            badge="Step 1"
                          />

                          {renderInput({
                            name: "companyName",
                            label: `${t("registrationPage.companyName")}*`,
                            value: values.companyName,
                            error: errors.companyName,
                            isTouched: touched.companyName,
                            iconType: "company",
                          })}

                          <View style={isTwoCol ? styles.twoColRow : undefined}>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "firstName",
                                label: t("registrationPage.FirstName"),
                                value: values.firstName,
                                error: errors.firstName,
                                isTouched: touched.firstName,
                                iconType: "user",
                              })}
                            </View>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "lastName",
                                label: t("registrationPage.LastName"),
                                value: values.lastName,
                                error: errors.lastName,
                                isTouched: touched.lastName,
                                iconType: "user",
                              })}
                            </View>
                          </View>

                          <View style={isTwoCol ? styles.twoColRow : undefined}>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "email",
                                label: t("registrationPage.Email"),
                                value: values.email,
                                error: errors.email,
                                isTouched: touched.email,
                                keyboardType: "email-address",
                                autoCapitalize: "none",
                                iconType: "mail",
                              })}
                            </View>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "phoneNumber",
                                label: t("registrationPage.PhoneNumber"),
                                value: values.phoneNumber,
                                error: errors.phoneNumber,
                                isTouched: touched.phoneNumber,
                                keyboardType: "phone-pad",
                                iconType: "phone",
                              })}
                            </View>
                          </View>
                        </View>

                        {/* Section 2: Business Verification */}
                        <View style={styles.sectionCard}>
                          <SectionLabel
                            title={t("registrationPage.VATID") || "Business Details"}
                            icon="business"
                            badge="Step 2"
                          />

                          <View style={isTwoCol ? styles.twoColRow : undefined}>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "businessInfo.vat_id",
                                label: t("registrationPage.VATID"),
                                value: values.businessInfo.vat_id,
                                error: errors.businessInfo?.vat_id,
                                isTouched: touched.businessInfo?.vat_id,
                                iconType: "doc",
                              })}
                            </View>
                            <View style={isTwoCol ? styles.twoColCell : undefined}>
                              {renderInput({
                                name: "businessInfo.business_registration_number",
                                label: t(
                                  "registrationPage.BusinessRegistrationNumber",
                                ),
                                value: values.businessInfo.business_registration_number,
                                error: errors.businessInfo?.business_registration_number,
                                isTouched:
                                  touched.businessInfo?.business_registration_number,
                                iconType: "doc",
                              })}
                            </View>
                          </View>

                          <Text style={[styles.fieldLabel, { marginTop: 4 }]}>
                            {`${t("accountDetails.CurrentUploadReg")}`}
                          </Text>

                          <TouchableOpacity
                            activeOpacity={0.82}
                            style={styles.imageUploader}
                            onPress={() =>
                              handleMultipleImagePicker({ setFieldValue })
                            }
                          >
                            <View style={styles.uploadIconCircle}>
                              <UploadIcon />
                            </View>
                            <Text style={styles.uploadTitle} numberOfLines={1}>
                              {previewImages?.[0]?.fileName || `${t("accountDetails.CurrentUploadReg")}`}
                            </Text>
                            <Text style={styles.uploadSubtext}>
                              JPG or PNG · Tap to upload certificate
                            </Text>
                            <View style={styles.uploadChoosePill}>
                              <Text style={styles.uploadChooseText}>
                                {previewImages?.length > 0 ? "Change File" : "Choose File"}
                              </Text>
                            </View>
                          </TouchableOpacity>

                          {/* Image Preview */}
                          {previewImages?.length > 0 && (
                            <View style={styles.imagePreviewContainer}>
                              <View
                                style={[
                                  styles.imageWrapper,
                                  values.primaryImage === 0 && styles.primaryImage,
                                ]}
                              >
                                <FastImage
                                  source={{ uri: previewImages[0].imagePath }}
                                  style={styles.image}
                                  resizeMode="contain"
                                />
                                <TouchableOpacity
                                  activeOpacity={0.8}
                                  style={styles.deleteButton}
                                  onPress={() =>
                                    handleDeleteImage(
                                      0,
                                      previewImages[0].id,
                                      setFieldValue,
                                    )
                                  }
                                >
                                  <DeleteAdminIcon />
                                </TouchableOpacity>
                              </View>
                            </View>
                          )}
                        </View>

                        {/* Newsletter Subscription Checkbox */}
                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={styles.checkboxRow}
                          onPress={() =>
                            setFieldValue(
                              "registerNewsletter",
                              !values.registerNewsletter,
                            )
                          }
                        >
                          <CheckBox
                            value={values.registerNewsletter}
                            onValueChange={(val: boolean) =>
                              setFieldValue("registerNewsletter", val)
                            }
                            tintColors={{ true: "#223794", false: "#CBD5E1" }}
                          />
                          <Text style={styles.checkboxLabel}>
                            {t("registrationPage.registerNewsletter")}
                          </Text>
                        </TouchableOpacity>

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
                              <View style={styles.buttoncontainer}>
                                <ActivityIndicator size="small" color="#fff" />
                                <Text style={styles.buttontext}>
                                  {t("registrationPage.CreateAccount")}...
                                </Text>
                              </View>
                            ) : (
                              <View style={styles.buttoncontainer}>
                                <Text
                                  style={[
                                    styles.primaryButtonText,
                                    { fontSize: isTablet ? 16 : 15 },
                                  ]}
                                >
                                  {t("registrationPage.CreateAccount")}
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

      {/* comment: this is the modal of final order confirmation thankyou */}
      <Modal visible={showModal} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIconWrapper}>
              <RegisterConfirmationIcon />
            </View>
            <Text style={styles.successTitle}>
              {t("thankyouModal.ThankYou")}
            </Text>
            <Text style={styles.successDescription}>
              {t("popupmessage.RegisterConfirmationMsg")}
            </Text>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                setShowModal(false);
                //@ts-ignore
                navigation.navigate("Login");
              }}
              style={styles.successBtnWrap}
            >
              <LinearGradient
                colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.successButton}
              >
                <Text style={styles.successButtonText}>
                  {t("popupmessage.GoToLogin")}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Register;
