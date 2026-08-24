import { useNavigation } from "@react-navigation/native";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Keyboard, Modal, Platform, ScrollView, TouchableOpacity, View } from "react-native";
import CheckBox from "@react-native-community/checkbox";
import FastImage from "react-native-fast-image";
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from "react-native-linear-gradient";
import { HelperText, Text, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import DeleteAdminIcon from "../../../components/Icons/DeleteAdmin/DeleteAdmin.tsx";
import RegisterConfirmationIcon from "../../../components/Icons/RegisterConfirmation/RegisterConfirmation.tsx";
import UploadIcon from "../../../components/Icons/Upload/Upload.tsx";
import { windowWidth } from "../../../constants/common.constants.ts";
import { RootState } from "../../../redux/store.ts";
import ApiService from "../../../services/ApiService.tsx";
import NewsletterService from "../../../services/NewsletterService";
import { COLOURS } from "../../../Util/Color.ts";
import styles from "./index.ts";

const isTablet = windowWidth >= 600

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
  const { t } = useTranslation()
  const navigation = useNavigation();
  const [previewImages, setPreviewImages] = useState<any>(null)
  const [showModal, setShowModal] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);

  // comment: Validation schema for validation inputs in form field
const validationSchema = Yup.object().shape({
  companyName: Yup.string()
      .trim()
      .required(t("validation.Required")),
  firstName: Yup.string().required(t("validation.Required")),
  lastName: Yup.string().required(t("validation.Required")),
  email: Yup.string()
    .email(t("validation.invalidEmail"))
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      t("validation.validEmailDomain")
    )
    .required(t("validation.Required")),
  phoneNumber: Yup.string()
      .matches(/^[0-9]+$/, t("validation.mustBeNumber", { field: t("fields.phoneNumber") }))
      .min(10, t("validation.minLength", { field: t("fields.phoneNumber"), length: 10 }))
      .required(t("validation.Required")),
  businessInfo: Yup.object().shape({
    vat_id: Yup.string().required(t("validation.Required")),
    business_registration_number: Yup.string().required(
      t("validation.Required")
    ),
  }),
});
  //comment: handle function for multiple image pick
  const handleMultipleImagePicker = ({ setFieldValue, values }: any) => {
    launchImageLibrary(
        {
            mediaType: 'photo',
            selectionLimit: 1, // 0 means no limit, allowing multiple selections
        },
        (response) => {
            if (response.didCancel) {
              toast.show('User cancelled image picker', {
                type: "success",
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
                successColor: "green"
              });
            } else if (response.errorCode) {
                
            } 
            else {
              // Process the selected image
              if (response.assets && response.assets.length > 0) {
                  const selectedImage = {
                      ...response.assets[0],
                      imagePath: response.assets[0].uri,
                      isPrimary: true,
                  };
                  setPreviewImages([selectedImage]); // Only keep the single selected image
                  setFieldValue('businessImage', [selectedImage]);
              }
          }
        }
    );
};

//comment: handle function for delete picked image
const handleDeleteImage = async (index: any, imageId: any, setFieldValue: any, values: any) => {
  try {
      if (imageId) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
          // API call to delete image from server
          const response = await ApiService.delete(`/product-image/${imageId}`, config)
          const result = await response.json();
          
          if (result.status === 1) {
            // Clear image state after deletion
            setPreviewImages([]);
            setFieldValue('productImage', []);
        }
      } else {
           setPreviewImages([]);
           setFieldValue('productImage', []);
      }
  } catch (error: any) {
    toast.show(`${error?.message}`, {
      type: 'danger', placement: "bottom", duration: 2000, animationType: "zoom-in",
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
              formdata.append('userImage', {
                  uri: image.uri,   // The URI of the image file
                  type: image.type, // MIME type (e.g., 'image/jpeg' or 'image/png')
                  name: image.fileName,
                  imagePath: image.imagePath
              })
          })


      } else {
          formdata.append('userImage', formValues?.businessImage)
      }
        formdata.append(
          "firstName",
          formValues.firstName ? formValues.firstName : ""
        );
        formdata.append(
          "lastName",
          formValues.lastName ? formValues.lastName : ""
        );
        formdata.append(
          "email",
          formValues.email ? formValues.email?.toLowerCase() : ""
        );
        formdata.append(
          "phoneNumber",
          formValues.phoneNumber ? formValues.phoneNumber : ""
        );
        formdata.append(
          "companyName",
          formValues.companyName ? formValues.companyName : ""
        );
        formdata.append(
          "documentVerified",
          formValues.documentVerified ? formValues.documentVerified : false
        );
        formdata.append(
          "businessInfo",
          formValues.businessInfo
            ? JSON.stringify(formValues.businessInfo)
            : null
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
          setShowModal(true)
          toast.show(`${data?.message}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
          resetForm()
        } else {
          toast.show(`${data?.error?.message}`, {
                    type: 'danger',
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
          setShowModal(true)

        } else {
          toast.show(`${data?.error?.message}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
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
        }: any) => (
          <LinearGradient
            colors={["#F1ECFF", "#FAF9F6", "#FFFFFF"]}
            style={{ flex: 1 }}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContainer}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={[isKeyboardVisible && {...Platform.select({
                  ios: {
                    marginBottom: 300
                  }
                })}, styles.mainContainer]}>
                <View style={styles.cardContainer}>
                  <Text style={styles.modalText}>{t("registrationPage.CreateAnAccount")}</Text>

                <TextInput
                  label={`${t("registrationPage.companyName")}*`}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("companyName")}
                  onBlur={handleBlur("companyName")}
                  value={values.companyName}
                  error={touched.companyName && !!errors.companyName}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.companyName && errors.companyName && (
                  <HelperText
                    type="error"
                    visible={touched.companyName && !!errors.companyName}
                    style={{color: "red"}}
                  >
                    {errors.companyName}
                  </HelperText>
                )}

                <TextInput
                  label={t("registrationPage.FirstName")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("firstName")}
                  onBlur={handleBlur("firstName")}
                  value={values.firstName}
                  error={touched.firstName && !!errors.firstName}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.firstName && errors.firstName && (
                  <HelperText
                    type="error"
                    visible={touched.firstName && !!errors.firstName}
                    style={{color: "red"}}
                  >
                    {errors.firstName}
                  </HelperText>
                )}

                <TextInput
                  label={t("registrationPage.LastName")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("lastName")}
                  onBlur={handleBlur("lastName")}
                  value={values.lastName}
                  error={touched.lastName && !!errors.lastName}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.lastName && errors.lastName && (
                  <HelperText
                    type="error"
                    visible={touched.lastName && !!errors.lastName}
                    style={{color: "red"}}
                  >
                    {errors.lastName}
                  </HelperText>
                )}

                <TextInput
                  label={t("registrationPage.Email")}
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
                  <HelperText type="error" visible={touched.email && !!errors.email} style={{color: "red"}}>
                    {errors.email}
                  </HelperText>
                )}

                <TextInput
                  label={t("registrationPage.PhoneNumber")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("phoneNumber")}
                  onBlur={handleBlur("phoneNumber")}
                  value={values.phoneNumber}
                  keyboardType="phone-pad"
                  error={touched.phoneNumber && !!errors.phoneNumber}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.phoneNumber && errors.phoneNumber && (
                  <HelperText
                    type="error"
                    visible={touched.phoneNumber && !!errors.phoneNumber}
                    style={{color: "red"}}
                  >
                    {errors.phoneNumber}
                  </HelperText>
                )}

                <TextInput
                  label={t("registrationPage.VATID")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("businessInfo.vat_id")}
                  onBlur={handleBlur("businessInfo.vat_id")}
                  value={values.businessInfo.vat_id}
                  error={touched.businessInfo?.vat_id && !!errors.businessInfo?.vat_id}
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.businessInfo?.vat_id && errors.businessInfo?.vat_id && (
                  <HelperText type="error" style={{color: "red"}}>{errors.businessInfo.vat_id}</HelperText>
                )}

                <TextInput
                  label={t("registrationPage.BusinessRegistrationNumber")}
                  mode="outlined"
                  style={styles.input}
                  onChangeText={handleChange("businessInfo.business_registration_number")}
                  onBlur={handleBlur("businessInfo.business_registration_number")}
                  value={values.businessInfo.business_registration_number}
                  error={
                    touched.businessInfo?.business_registration_number &&
                    !!errors.businessInfo?.business_registration_number
                  }
                  outlineColor="#E2E8F0"
                  activeOutlineColor="#223794"
                  theme={{ colors: { background: "#FFFFFF" }, roundness: 12 }}
                  placeholderTextColor={"#94A3B8"}
                  textColor="#0F172A"
                />
                {touched.businessInfo?.business_registration_number &&
                  errors.businessInfo?.business_registration_number && (
                    <HelperText type="error" style={{color: "red"}}>
                      {errors.businessInfo.business_registration_number}
                    </HelperText>
                  )}

                <View style={styles.imageUploader}>
                  <TouchableOpacity style={styles.uploadContainer} onPress={() => handleMultipleImagePicker({ setFieldValue, values })}>
                    <TouchableOpacity
                      style={styles.uploadButton}
                      onPress={() => handleMultipleImagePicker({ setFieldValue, values })}
                    >
                      <UploadIcon />
                    </TouchableOpacity>
                    <Text style={styles.uploadText}>
                      {`${t("accountDetails.CurrentUploadReg")}`}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Image Preview */}
                <View style={styles.imagePreviewContainer}>
                  {previewImages?.length > 0 && (
                    <View style={[styles.imageWrapper, values.primaryImage === 0 && styles.primaryImage]}>
                      <FastImage
                        source={{ uri: previewImages[0].imagePath }}
                        style={styles.image}
                        resizeMode="contain"
                      />
                      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteImage(0, previewImages[0].id, setFieldValue, values)}>
                        <DeleteAdminIcon />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Newsletter Subscription Checkbox */}
                <View style={styles.checkboxRow}>
                  <CheckBox
                    value={values.registerNewsletter}
                    onValueChange={(val) =>
                      setFieldValue("registerNewsletter", val)
                    }
                    tintColors={{ true: "#223794", false: "#CBD5E1" }}
                  />
                  <Text style={styles.checkboxLabel}>
                    {t("registrationPage.registerNewsletter")}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleSubmit()}
                  disabled={isSubmitting}
                  style={[styles.button, isSubmitting && { backgroundColor: '#1E2E7B' }]}
                >
                  {isSubmitting ? (
                    <View style={styles.buttoncontainer}>
                      <ActivityIndicator size="small" color="#fff" />
                      <Text style={styles.buttontext}>{t("registrationPage.CreateAccount")}...</Text>
                    </View>
                  ) : (
                    <Text style={{ color: '#fff', fontSize: isTablet ? 17 : 15, fontWeight: "700" }}>
                      {t("registrationPage.CreateAccount")}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.separatorContainer}>
                  <View style={styles.line} />
                  <Text style={styles.orText}>Or</Text>
                  <View style={styles.line} />
                </View>

                  <TouchableOpacity style={{marginBottom: 10}} onPress={() =>
                    //@ts-ignore
                    navigation.navigate("Login")}>
                    <Text style={styles.registerText}>
                      {t("registrationPage.AlreadyHaveAnAccount")}{" "}
                      <Text style={styles.createOneText}>{t("registrationPage.SignIn")}</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </LinearGradient>
        )}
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
         onPress={() => {
           setShowModal(false);
           //@ts-ignore
           navigation.navigate("Login");
         }}
         style={styles.successButton}
       >
         <Text style={styles.successButtonText}>{t("popupmessage.GoToLogin")}</Text>
       </TouchableOpacity>
     </View>
   </View>
 </Modal>

</>
  );
};

export default Register;
