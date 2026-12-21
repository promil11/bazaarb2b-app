import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DocumentPicker from "react-native-document-picker";
import { launchImageLibrary } from "react-native-image-picker";
import CheckBox from "@react-native-community/checkbox";
import { Button, HelperText, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useSelector } from "react-redux";
import { Formik } from "formik";
import * as Yup from "yup";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay";
import Header from "../../components/AppHeader/Header";
import { RootState } from "../../redux/store";
import ApiService from "../../services/ApiService";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import styles from "./style";

// Custom premium section header component with SVG icons
const SectionHeader = ({ title, iconType }: { title: string; iconType: "product" | "company" | "attachment" | "legal" }) => {
  return (
    <View style={styles.sectionHeaderRow}>
      <View style={styles.sectionIconCircle}>
        {iconType === "product" && (
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <Path d="M3.27 6.96L12 12.01l8.73-5.05" />
            <Path d="M12 22.08V12" />
          </Svg>
        )}
        {iconType === "company" && (
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </Svg>
        )}
        {iconType === "attachment" && (
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </Svg>
        )}
        {iconType === "legal" && (
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </Svg>
        )}
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
};

const RequestProductScreen = ({ navigation }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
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

  // Picked files state
  const [productImageFile, setProductImageFile] = useState<any>(null);
  const [attachmentFile, setAttachmentFile] = useState<any>(null);

  const initialForm = {
    product_name: "",
    preferred_brand: "",
    product_category: "",
    quantity: "1",
    company_name: "",
    contact_name: "",
    email: "",
    whatsapp_number: "",
    phone_number: "",
    country: "",
    city: "",
    additional_information: "",
    newsletter_subscription: false,
    privacy_policy_accepted: false,
  };

  const validationSchema = Yup.object().shape({
    product_name: Yup.string().required(t("common.ProductNameRequired")),
    quantity: Yup.number()
      .typeError("Quantity must be a number")
      .positive("Quantity must be greater than 0")
      .required(t("common.Required")),
    company_name: Yup.string().required(t("common.CompanyNameRequired")),
    contact_name: Yup.string().required(t("common.ContactNameRequired")),
    email: Yup.string()
      .email("Please enter a valid email address")
      .required(t("common.EmailRequired")),
    whatsapp_number: Yup.string().required(t("common.WhatsAppRequired")),
    phone_number: Yup.string()
      .matches(/^[0-9]*$/, t("common.PhoneInvalid"))
      .nullable(),
    country: Yup.string().required(t("common.CountryRequired")),
    city: Yup.string().required(t("common.CityRequired")),
    privacy_policy_accepted: Yup.boolean().oneOf(
      [true],
      t("common.PrivacyRequired")
    ),
  });

  const handlePickImage = (type: "image" | "attachment") => {
    launchImageLibrary(
      {
        mediaType: "photo",
        selectionLimit: 1,
      },
      (response) => {
        if (response.didCancel) {
          return;
        }
        if (response.errorCode) {
          toast.show("Failed to pick image", {
            type: "danger",
            placement: "bottom",
            duration: 2000,
          });
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          const MAX_SIZE = 5 * 1024 * 1024; // 5MB

          if (asset.fileSize && asset.fileSize > MAX_SIZE) {
            toast.show("File size must be 5MB or less", {
              type: "danger",
              placement: "bottom",
              duration: 2000,
            });
            return;
          }

          const normalizedFile = {
            uri: Platform.OS === "ios" && asset.uri ? decodeURI(asset.uri) : asset.uri,
            name: asset.fileName || `image_${Date.now()}.jpg`,
            type: asset.type || "image/jpeg",
            size: asset.fileSize || 0,
          };

          if (type === "image") {
            setProductImageFile(normalizedFile);
          } else {
            setAttachmentFile(normalizedFile);
          }
        }
      }
    );
  };

  const handlePickDocument = async (type: "image" | "attachment") => {
    try {
      const allowedTypes =
        type === "image"
          ? [DocumentPicker.types.images]
          : [DocumentPicker.types.images, DocumentPicker.types.pdf];

      const res = await DocumentPicker.pick({
        type: allowedTypes,
        copyTo: "cachesDirectory",
      });

      const pickedFile = res[0];
      const MAX_SIZE = 5 * 1024 * 1024; // 5MB

      if (pickedFile.size && pickedFile.size > MAX_SIZE) {
        toast.show("File size must be 5MB or less", {
          type: "danger",
          placement: "bottom",
          duration: 2000,
        });
        return;
      }

      const fileUri = Platform.OS === "ios"
        ? decodeURI(pickedFile.fileCopyUri || pickedFile.uri)
        : pickedFile.uri;

      const normalizedFile = {
        uri: fileUri,
        name: pickedFile.name || `document_${Date.now()}`,
        type: pickedFile.type || "application/octet-stream",
        size: pickedFile.size || 0,
      };

      if (type === "image") {
        setProductImageFile(normalizedFile);
      } else {
        setAttachmentFile(normalizedFile);
      }
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        toast.show("Failed to pick document", {
          type: "danger",
          placement: "bottom",
          duration: 2000,
        });
      }
    }
  };

  const handleChooseSource = (type: "image" | "attachment") => {
    if (type === "image") {
      handlePickImage("image");
    } else {
      if (Platform.OS === "ios") {
        Alert.alert(
          t("common.SelectAttachmentSource"),
          t("common.SelectAttachmentDesc"),
          [
            {
              text: t("common.PhotoGallery"),
              onPress: () => handlePickImage("attachment"),
            },
            {
              text: t("common.FilesDocuments"),
              onPress: () => handlePickDocument("attachment"),
            },
            {
              text: t("common.cancel"),
              style: "cancel",
            },
          ]
        );
      } else {
        handlePickDocument("attachment");
      }
    }
  };

  const handleRemoveFile = (type: "image" | "attachment") => {
    if (type === "image") {
      setProductImageFile(null);
    } else {
      setAttachmentFile(null);
    }
  };

  const handleSubmitRequest = async (formValues: any) => {
    setLoadingSubmit(true);
    try {
      const formdata = new FormData();
      Object.keys(formValues).forEach((key) => {
        formdata.append(key, String(formValues[key]));
      });

      if (productImageFile) {
        formdata.append("product_image", {
          uri: productImageFile.uri,
          type: productImageFile.type,
          name: productImageFile.name,
        } as any);
      }

      if (attachmentFile) {
        formdata.append("attachment", {
          uri: attachmentFile.uri,
          type: attachmentFile.type,
          name: attachmentFile.name,
        } as any);
      }

      const config = {
        accessToken: session?.user?.accessToken,
      };

      const response = await ApiService.upload("/product-request", formdata, config);
      const resText = await response?.text();
      console.log("Response Text from server:", resText);

      let resData;
      try {
        resData = JSON.parse(resText);
      } catch (parseErr) {
        throw new Error(`Server error: ${resText?.substring(0, 100)}`);
      }

      if (response?.ok && resData?.status === 1) {
        setIsSuccess(true);
      } else {
        toast.show(resData?.message || "Failed to submit product request", {
          type: "danger",
          placement: "bottom",
          duration: 2000,
        });
      }
    } catch (error: any) {
      console.log(error, "errorrrr")
      toast.show(error?.message || "An unexpected error occurred", {
        type: "danger",
        placement: "bottom",
        duration: 2000,
      });
    } finally {
      setLoadingSubmit(false);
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

  if (isSuccess) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successCard}>
          <View style={styles.successIconCircle}>
            <Text style={styles.successIcon}>✓</Text>
          </View>
          <Text style={styles.successTitle}>
            {t("productRequest.successTitle")}
          </Text>
          <Text style={styles.successMessage}>
            {t("productRequest.successMessage")}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.successButton}
            onPress={() => {
              setIsSuccess(false);
              setProductImageFile(null);
              setAttachmentFile(null);
              navigation.navigate("Home");
            }}
          >
            <Text style={styles.successButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { overflow: "hidden" }]}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <Header title={t("common.userDashboard.PRODUCT_REQUEST")} />
      </CollapsibleHeaderOverlay>
      <Formik
        enableReinitialize
        initialValues={initialForm}
        validationSchema={validationSchema}
        onSubmit={handleSubmitRequest}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
          values,
          errors,
          touched,
        }: any) => (
          <ScrollView
            style={styles.container}
            contentContainerStyle={[
              styles.contentContainer,
              { paddingTop: 16 + headerHeight },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
          >
            {/* Introductory Header Banner with Gradient */}
            <LinearGradient
              colors={["#1E2F8A", "#223794", "#3B5BDB"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerBanner}
            >
              <Text style={styles.bannerTitle}>
                {t("productRequest.modalTitle")}
              </Text>
              <Text style={styles.bannerSubtitle}>
                {t("productRequest.modalSubtitle")}
              </Text>
            </LinearGradient>

            {/* Section 1: Product Information */}
            <View style={styles.card}>
              <SectionHeader
                title={t("productRequest.productInfoSection")}
                iconType="product"
              />

              {/* Product Name */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.productName")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("product_name")}
                  onBlur={handleBlur("product_name")}
                  value={values.product_name}
                  error={touched.product_name && errors.product_name}
                  placeholder={t("productRequest.placeholders.productName")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.product_name && errors.product_name && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.product_name}
                  </HelperText>
                )}
              </View>

              {/* Preferred Brand */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.preferredBrand")}
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("preferred_brand")}
                  onBlur={handleBlur("preferred_brand")}
                  value={values.preferred_brand}
                  placeholder={t("productRequest.placeholders.preferredBrand")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
              </View>

              {/* Product Category */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.category")}
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("product_category")}
                  onBlur={handleBlur("product_category")}
                  value={values.product_category}
                  placeholder={t("productRequest.placeholders.category")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
              </View>

              {/* Quantity Required */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.quantity")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  keyboardType="numeric"
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("quantity")}
                  onBlur={handleBlur("quantity")}
                  value={values.quantity}
                  error={touched.quantity && errors.quantity}
                  placeholder={t("productRequest.placeholders.quantity")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.quantity && errors.quantity && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.quantity}
                  </HelperText>
                )}
              </View>
            </View>

            {/* Section 2: Company Information */}
            <View style={styles.card}>
              <SectionHeader
                title={t("productRequest.companyInfoSection")}
                iconType="company"
              />

              {/* Company Name */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.companyName")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("company_name")}
                  onBlur={handleBlur("company_name")}
                  value={values.company_name}
                  error={touched.company_name && errors.company_name}
                  placeholder={t("productRequest.placeholders.companyName")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.company_name && errors.company_name && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.company_name}
                  </HelperText>
                )}
              </View>

              {/* Contact Person Name */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.contactName")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("contact_name")}
                  onBlur={handleBlur("contact_name")}
                  value={values.contact_name}
                  error={touched.contact_name && errors.contact_name}
                  placeholder={t("productRequest.placeholders.contactName")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.contact_name && errors.contact_name && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.contact_name}
                  </HelperText>
                )}
              </View>

              {/* Email Address */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.email")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("email")}
                  onBlur={handleBlur("email")}
                  value={values.email}
                  error={touched.email && errors.email}
                  placeholder={t("productRequest.placeholders.email")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.email && errors.email && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.email}
                  </HelperText>
                )}
              </View>

              {/* WhatsApp Number */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.whatsapp")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  keyboardType="phone-pad"
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("whatsapp_number")}
                  onBlur={handleBlur("whatsapp_number")}
                  value={values.whatsapp_number}
                  error={touched.whatsapp_number && errors.whatsapp_number}
                  placeholder={t("productRequest.placeholders.whatsapp")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.whatsapp_number && errors.whatsapp_number && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.whatsapp_number}
                  </HelperText>
                )}
              </View>

              {/* Phone Number */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.phone")}
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  keyboardType="phone-pad"
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("phone_number")}
                  onBlur={handleBlur("phone_number")}
                  value={values.phone_number}
                  error={touched.phone_number && errors.phone_number}
                  placeholder={t("productRequest.placeholders.phone")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.phone_number && errors.phone_number && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.phone_number}
                  </HelperText>
                )}
              </View>

              {/* Country */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.country")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("country")}
                  onBlur={handleBlur("country")}
                  value={values.country}
                  error={touched.country && errors.country}
                  placeholder={t("productRequest.placeholders.country")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.country && errors.country && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.country}
                  </HelperText>
                )}
              </View>

              {/* City */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.city")}{" "}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  style={styles.input}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("city")}
                  onBlur={handleBlur("city")}
                  value={values.city}
                  error={touched.city && errors.city}
                  placeholder={t("productRequest.placeholders.city")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
                {touched.city && errors.city && (
                  <HelperText type="error" visible style={styles.helperErrorText}>
                    {errors.city}
                  </HelperText>
                )}
              </View>
            </View>

            {/* Section 3: Additional Details & Attachments */}
            <View style={styles.card}>
              <SectionHeader
                title={t("productRequest.additionalSection")}
                iconType="attachment"
              />

              {/* Additional Information / Notes */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.notes")}
                </Text>
                <TextInput
                  mode="outlined"
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  multiline
                  numberOfLines={4}
                  style={styles.textArea}
                  theme={{
                    colors: { background: "#FFFFFF", primary: "#223794" },
                    roundness: 12,
                  }}
                  onChangeText={handleChange("additional_information")}
                  onBlur={handleBlur("additional_information")}
                  value={values.additional_information}
                  placeholder={t("productRequest.placeholders.notes")}
                  placeholderTextColor="#b4b1b1ff"
                  textColor="#000"
                />
              </View>

              {/* File Pickers */}
              {/* Product Image */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.productImage")}
                </Text>
                <View style={styles.fileUploadRow}>
                  <View
                    style={[
                      styles.uploadContainer,
                      productImageFile && styles.uploadContainerActive,
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.uploadButton}
                      onPress={() => handleChooseSource("image")}
                    >
                      <Text style={styles.uploadButtonText}>Choose</Text>
                    </TouchableOpacity>
                    <Text style={styles.uploadText} numberOfLines={1}>
                      {productImageFile
                        ? productImageFile.name
                        : "No File Chosen"}
                    </Text>
                  </View>
                  {productImageFile && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveFile("image")}
                    >
                      <Text style={styles.removeButtonText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Attachment */}
              <View style={styles.fieldContainer}>
                <Text style={styles.label}>
                  {t("productRequest.fields.attachment")}
                </Text>
                <View style={styles.fileUploadRow}>
                  <View
                    style={[
                      styles.uploadContainer,
                      attachmentFile && styles.uploadContainerActive,
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.uploadButton}
                      onPress={() => handleChooseSource("attachment")}
                    >
                      <Text style={styles.uploadButtonText}>Choose</Text>
                    </TouchableOpacity>
                    <Text style={styles.uploadText} numberOfLines={1}>
                      {attachmentFile
                        ? attachmentFile.name
                        : "No File Chosen"}
                    </Text>
                  </View>
                  {attachmentFile && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveFile("attachment")}
                    >
                      <Text style={styles.removeButtonText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            {/* Section 4: Legal & Subscriptions */}
            <View style={styles.card}>
              <SectionHeader
                title={t("productRequest.legalSection")}
                iconType="legal"
              />

              {/* Newsletter Subscription Checkbox */}
              <View style={styles.checkboxRow}>
                <CheckBox
                  value={values.newsletter_subscription}
                  onValueChange={(val) =>
                    setFieldValue("newsletter_subscription", val)
                  }
                  tintColors={{ true: "#223794", false: "#CBD5E1" }}
                />
                <Text style={styles.checkboxLabel}>
                  {t("productRequest.fields.newsletter")}
                </Text>
              </View>

              {/* Privacy Policy Checkbox */}
              <View>
                <View style={styles.checkboxRow}>
                  <CheckBox
                    value={values.privacy_policy_accepted}
                    onValueChange={(val) =>
                      setFieldValue("privacy_policy_accepted", val)
                    }
                    tintColors={{ true: "#223794", false: "#CBD5E1" }}
                  />
                  <Text style={styles.checkboxLabel}>
                    {t("productRequest.fields.privacyPolicy")}{" "}
                    <Text style={styles.requiredStar}>*</Text>
                  </Text>
                </View>
                {touched.privacy_policy_accepted &&
                  errors.privacy_policy_accepted && (
                    <HelperText
                      type="error"
                      visible
                      style={styles.helperErrorText}
                    >
                      {errors.privacy_policy_accepted}
                    </HelperText>
                  )}
              </View>
            </View>

            {/* Action Buttons */}
            <View
              style={[
                styles.buttonContainer,
                isKeyboardVisible &&
                Platform.OS === "ios" && { marginBottom: 320 },
              ]}
            >
              <Button
                mode="contained"
                onPress={() => handleSubmit()}
                style={styles.submitButton}
                disabled={loadingSubmit}
              >
                {loadingSubmit ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {t("productRequest.submitButton")}
                  </Text>
                )}
              </Button>
            </View>
          </ScrollView>
        )}
      </Formik>
    </View>
  );
};

export default RequestProductScreen;
