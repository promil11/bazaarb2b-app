import { IMAGE_BASE_URL } from "@envModule";
import { resolveUserImageUrl } from "../../Util/resolveUserImageUrl";
import { useFocusEffect } from "@react-navigation/native";
import { Formik } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import DocumentPicker from "react-native-document-picker";
import FastImage from "react-native-fast-image";
import { Button, HelperText, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import styles from ".";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay";
import Header from "../../components/AppHeader/Header";
import { windowWidth } from "../../constants/common.constants";
import { getUsersDetails } from "../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../redux/store";
import ApiService from "../../services/ApiService";
import { COLOURS } from "../../Util/Color";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { useScrollViewScrollToTopOnFocus } from "../../Util/Utilities";
import { getUserData } from "./AccountDetails";

const AccountPage = ({ userData, navigation }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [editUserData, setEditUserData] = useState<any>({});
  const [loadingSubmit, setLoadingSubmit] = useState(false);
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
  const [imageUrl, setImageUrl] = useState<any>(
    userData && userData?.userImage ? `${IMAGE_BASE_URL}/${userData?.userImage || "images/default-pro.jpg"}` : null
  );  
  const session = useSelector((state: RootState) => state?.auth?.session);

  const isTablet = windowWidth >= 600
  
  //comment: this is initial values of Account page form 
  const initialValues = {
    name: userData && userData?.name ? userData?.name : "",
    last_name: userData && userData?.last_name ? userData?.last_name : "",
    email: userData && userData?.email ? userData?.email : "",
    vat_id:
      userData && userData?.businessInfo?.vat_id
        ? userData?.businessInfo?.vat_id
        : "",
    business_registration_number:
      userData && userData?.businessInfo?.business_registration_number
        ? userData?.businessInfo?.business_registration_number
        : "",
    userImage: userData && userData?.userImage ? userData?.userImage : "",
    companyName: userData && userData?.companyName ?  userData?.companyName  : ""
  };

  // comment: Validation schema for validation inputs in form field
  const validationSchema = Yup.object().shape({
    name: Yup.string().required(t("validation.Required")),
    last_name: Yup.string().required(t("validation.Required")),
    email: Yup.string()
      .email(t("validation.CorrectEmail"))
      .required(t("validation.Required")),
    vat_id: Yup.string().required(t("validation.Required")),
  });

  //comment: this functionality is using for remove uploaded user picture(Image) 
  const handleRemoveFile = (setFieldValue: any) => {
    setImageUrl(null);
    setFieldValue("userImage", "");
  };

  //comment: this functionality is using for upload user picture(Image) 
  const handleDocumentPicker = async (setFieldValue: any) => {
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.images],
        copyTo: "cachesDirectory",
      });
      const pickedFile = res[0];
      const normalizedUri = Platform.OS === "ios"
        ? decodeURI(pickedFile.fileCopyUri || pickedFile.uri)
        : pickedFile.uri;
      const normalizedFile = {
        ...pickedFile,
        uri: normalizedUri,
      };
      setImageUrl(normalizedFile);
      setFieldValue("userImage", normalizedFile);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        
      } else {
        
        throw err;
      }
    }
  };



  //comment: handle function for submit values filled in input field after 2 sec to clicked on submit button
  const executeHandleSubmit = async(formValues: any) => {
    setLoadingSubmit(true);
    let businessInfo = {
      business_registration_number: formValues.business_registration_number,
      vat_id: formValues.vat_id,
    };
    try {
      if (formValues.userImage) {
        const formdata = new FormData();
        const imgVal = formValues.userImage;
        if (Platform.OS === "web") {
          if (typeof File !== "undefined" && imgVal instanceof File) {
            formdata.append("userImage", imgVal, imgVal.name);
          } else if (typeof File !== "undefined" && imgVal?.file instanceof File) {
            formdata.append("userImage", imgVal.file, imgVal.name || imgVal.file.name);
          } else if (imgVal?.uri && typeof imgVal.uri === "string" && imgVal.uri.startsWith("blob:")) {
            const blobRes = await fetch(imgVal.uri);
            const blob = await blobRes.blob();
            formdata.append("userImage", blob, imgVal.name || "profile.jpg");
          } else if (typeof imgVal === "string") {
            formdata.append("userImage", imgVal);
          }
        } else {
          formdata.append("userImage", imgVal);
        }
        formdata.append("name", formValues.name ? formValues.name : "");
        formdata.append(
          "last_name",
          formValues.last_name ? formValues.last_name : ""
        );
        formdata.append(
          "email",
          formValues.email ? formValues.email?.toLowerCase() : ""
        );
        formdata.append(
          "businessInfo",
          businessInfo ? JSON.stringify(businessInfo) : ""
        );
        formdata.append(
          "companyName",
          formValues.companyName ? formValues.companyName : ""
        );
        const url = `/user-data-update/${userData?.id ? userData?.id : ""}`;
        const response = await ApiService.upload(url, formdata, {
          method: "PUT",
          accessToken: session?.user?.accessToken,
        });
        const data = await response?.json();
        if (response?.ok && data?.status === 1) {
          const userId = userData?.id || "";
          const config = {
            accessToken: session?.user?.accessToken,
          };
          dispatch(getUsersDetails({ config, userId: userId }));
          await getUserData(userId, config).then((user: any) => {
            setEditUserData({
              ...user,
              vat_id:
                user && user?.businessInfo?.vat_id
                  ? user?.businessInfo?.vat_id
                  : "",
              business_registration_number:
                user && user?.businessInfo?.business_registration_number
                  ? user?.businessInfo?.business_registration_number
                  : "",
            });
            setImageUrl(resolveUserImageUrl(user?.userImage, IMAGE_BASE_URL) || "");
          });
          navigation.navigate("Home");
          toast.show(`${t("popupmessage.ProfileUpdatedSuccessfully")}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
         
          return;
        }
        if (data?.message && data?.status === 0) {
          toast.show(`${data?.message}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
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
          businessInfo: JSON.stringify(businessInfo),
        };
        const url = `/user-data-update/${userData?.id ? userData?.id : ""}`;
        const config = {
          accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        const response = await ApiService.put(url, formValues, config);
        const resData = await response?.json();
        if (response?.ok && resData.status === 1) {
          const userId = userData?.id || "";
          const config = {
            accessToken: session?.user?.accessToken,
          };
          dispatch(getUsersDetails({ config, userId: userId }));
          await getUserData(userId, config).then((user: any) => {
            setEditUserData({
              ...user,
              vat_id:
                user && user?.businessInfo?.vat_id
                  ? user?.businessInfo?.vat_id
                  : "",
              business_registration_number:
                user && user?.businessInfo?.business_registration_number
                  ? user?.businessInfo?.business_registration_number
                  : "",
            });
            setImageUrl(resolveUserImageUrl(user?.userImage, IMAGE_BASE_URL) || "");
          });
          navigation.navigate("Home");
          toast.show(`${t("popupmessage.ProfileUpdatedSuccessfully")}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
       
        }
        if (resData?.message && resData?.status === 0) {
          toast.show(`${resData?.message}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      }
    } catch (error: any) {
      toast.show(`${error?.message || error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  //comment: handle function for submit values filled in input field 
  const handleSubmit = async (formValues: any) => {
    setLoadingSubmit(true);
    try {
      setTimeout(() => {
        executeHandleSubmit(formValues);
      }, 2000);
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
      setLoadingSubmit(false);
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
    <Formik
      initialValues={
        editUserData &&
        editUserData?.id != null &&
        editUserData?.id != "undefined"
          ? editUserData
          : initialValues
      }
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({
        handleChange,
        handleBlur,
        setFieldValue,
        handleSubmit,
        values,
        isSubmitting,
        errors,
        touched,
      }: any) => {

        return (
          <View style={{ flex: 1, height: "100%", backgroundColor: "#F8FAFC", overflow: "hidden" }}>
            <CollapsibleHeaderOverlay
              headerTranslateY={headerTranslateY}
              headerOpacity={headerOpacity}
              onLayout={onHeaderLayout}
            >
              <Header title={t("header.AccountDetails")} />
            </CollapsibleHeaderOverlay>
            <ScrollView
              style={styles.container}
              ref={scrollViewRefForScrolling}
              showsVerticalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              contentContainerStyle={{ paddingTop: headerHeight }}
            >
              <View style={styles.contentContainer}>
                <View style={styles.detailsCard}>
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.Firstname")}{" "}
                      <Text style={{ color: "red" }}>*</Text>
                    </Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("name")}
                      onBlur={handleBlur("name")}
                      value={values.name}
                      error={touched.name && errors.name}
                      contentStyle={{ paddingLeft: 10 }}
                      textColor="#000"
                    />
                    {touched.name && errors.name && (
                      <HelperText
                        style={styles.helperErrorText}
                        type="error"
                        visible={touched.name && !!errors.name}
                      >
                        {errors?.name}
                      </HelperText>
                    )}
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.Lastname")}{" "}
                      <Text style={{ color: "red" }}>*</Text>
                    </Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("last_name")}
                      onBlur={handleBlur("last_name")}
                      value={values.last_name}
                      error={touched.last_name && errors.last_name}
                      contentStyle={{ paddingLeft: 10 }}
                      textColor="#000"
                    />
                    {touched.last_name && errors.last_name && (
                      <HelperText
                        style={styles.helperErrorText}
                        type="error"
                        visible={touched.last_name && !!errors.last_name}
                      >
                        {errors?.last_name}
                      </HelperText>
                    )}
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.Emailaddress")}{" "}
                      <Text style={{ color: "red" }}>*</Text>
                    </Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#F1F5F9", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("email")}
                      onBlur={handleBlur("email")}
                      value={values.email}
                      error={touched.email && errors.email}
                      contentStyle={{ paddingLeft: 10 }}
                      textColor="#64748B"
                      editable={false}
                    />
                    {touched.email && errors.email && (
                      <HelperText
                        style={styles.helperErrorText}
                        type="error"
                        visible={touched.email && !!errors.email}
                      >
                        {errors?.email}
                      </HelperText>
                    )}
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>{t("accountDetails.Business")}</Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("business_registration_number")}
                      onBlur={handleBlur("business_registration_number")}
                      value={values.business_registration_number}
                      error={
                        touched.business_registration_number &&
                        errors.business_registration_number
                      }
                      contentStyle={{ paddingLeft: 10 }}
                      textColor="#000"
                    />
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.vat")}{" "}
                      <Text style={{ color: "red" }}>*</Text>
                    </Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("vat_id")}
                      onBlur={handleBlur("vat_id")}
                      value={values.vat_id}
                      error={touched.vat_id && errors.vat_id}
                      contentStyle={{ paddingLeft: 10 }}
                      textColor="#000"
                    />
                    {touched.vat_id && errors.vat_id && (
                      <HelperText
                        style={styles.helperErrorText}
                        type="error"
                        visible={touched.vat_id && !!errors.vat_id}
                      >
                        {errors?.vat_id}
                      </HelperText>
                    )}
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.companyDetails")}{" "}
                    </Text>
                    <TextInput
                      label=""
                      mode="outlined"
                      style={styles.input}
                      outlineColor="#E2E8F0"
                      activeOutlineColor="#223794"
                      theme={{ colors: { background: "#FFFFFF", primary: "#223794" }, roundness: 12 }}
                      onChangeText={handleChange("companyName")}
                      onBlur={handleBlur("companyName")}
                      value={values.companyName}
                      contentStyle={{ paddingLeft: 10 }}
                      error={touched.companyName && errors.companyName}
                      textColor="#000"
                    />
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>
                      {t("accountDetails.CurrentUpload")}
                    </Text>
                    <View style={styles.uploadContainer}>
                      <TouchableOpacity
                        style={styles.uploadButton}
                        onPress={() => handleDocumentPicker(setFieldValue)}
                      >
                        <Text style={styles.uploadButtonText}>
                          {t("accountDetails.upload")}
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.uploadText} numberOfLines={1}>
                        {imageUrl ? imageUrl.name || "File Uploaded" : `${t("adminMenu.userSection.createUserForm.NoFileChosen")}`}
                      </Text>
                    </View>
                  </View>

                  {imageUrl ? (
                    <View style={styles.imageContainer}>
                      <FastImage
                        source={{
                          uri:
                            (typeof imageUrl === "string"
                              ? resolveUserImageUrl(imageUrl, IMAGE_BASE_URL)
                              : imageUrl?.uri) ||
                            resolveUserImageUrl(values.userImage, IMAGE_BASE_URL) ||
                            `${IMAGE_BASE_URL}/images/default-pro.jpg`,
                        }}
                        style={styles.image}
                        resizeMode="contain"
                      />
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => handleRemoveFile(setFieldValue)}
                      >
                        <Text style={styles.removeButtonText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    values?.userImage && (
                      <View style={styles.imageContainer}>
                        <FastImage
                          source={{
                            uri: `${IMAGE_BASE_URL}/${values?.userImage || "images/default-pro.jpg"}`,
                          }}
                          style={styles.image}
                          resizeMode="contain"
                        />
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => handleRemoveFile(setFieldValue)}
                        >
                          <Text style={styles.removeButtonText}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    )
                  )}

                  <Button
                    mode="contained"
                    //@ts-ignore
                    onPress={handleSubmit}
                    style={[{
                      backgroundColor: "#223794",
                      borderRadius: 12,
                      height: 48,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginVertical: 12,
                      shadowColor: "#223794",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 4,
                      elevation: 2,
                    }, isKeyboardVisible ? {...Platform.select({
                      ios: {
                        marginBottom: 320
                      }
                    })} : {}]}
                    loading={loadingSubmit}
                    disabled={loadingSubmit}
                    textColor="#fff"
                  >
                    <Text style={{ color: '#fff', fontSize: isTablet ? 16 : 15, fontWeight: "700" }}>
                      {t("accountDetails.button")}
                    </Text>
                  </Button>
                </View>
              </View>
            </ScrollView>
          </View>
        );
      }}
    </Formik>
  );
};

export default AccountPage;
