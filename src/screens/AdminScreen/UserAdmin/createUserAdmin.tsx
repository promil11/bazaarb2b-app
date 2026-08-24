import { IMAGE_BASE_URL } from "@envModule";
import CheckBox from "@react-native-community/checkbox";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import { Formik } from "formik";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View, useColorScheme } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
import Dialog from "react-native-dialog";
import DocumentPicker from "react-native-document-picker";
import { Dropdown } from "react-native-element-dropdown";
import FastImage from "react-native-fast-image";
import { Button, HelperText, Provider as PaperProvider, TextInput } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import styles from ".";
import AdminAddressBoxs from "../../../components/AdminAddressBoxs/AdminAddressBoxs";
import Header from "../../../components/AppHeader/Header";
import CrossIcon from "../../../components/Icons/Cross/CrossIcon";
import { windowWidth } from "../../../constants/common.constants";
import { addAddress, getAddressListing, updateAddress } from "../../../redux/slices/address/addressSlice";
import { getCategoryList } from "../../../redux/slices/category/categorySlice";
import { getRoleList } from "../../../redux/slices/role/roleSlice";
import { getUsersDetails, getUsersListing, resetUser } from "../../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../../redux/store";
import ApiService from "../../../services/ApiService";
import { COLOURS } from "../../../Util/Color";
import { generateRandomPassword, isValidJSON, roles, useScrollViewScrollToTopOnFocus, userStatus } from "../../../Util/Utilities";

const UserCreate = ({ route }: any) => {
  // const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useTranslation()
  const scheme = useColorScheme();
  const dispatch: AppDispatch = useDispatch();
  const [visible, setVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [initialValues, setInitialValues] = useState({});
  const scrollViewRef = useScrollViewScrollToTopOnFocus();
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newUserAddressList, setNewUserAddressList] = useState([]);
  const { user }: any = useSelector((state: RootState) => state?.user);
  const { usersList } = useSelector((state: RootState) => state?.user);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const rolesList = useSelector((state: RootState) => state?.role?.roleList);
  const categoryList = useSelector((state: RootState) => state?.category?.categoryList);
  const [showConfirmAlert, setShowConfirmAlert] = useState({ status: false, type: null });
  const [imageUrl, setImageUrl] = useState<any>(
    user && user?.userImage ? `${IMAGE_BASE_URL}/${user?.userImage || "images/default-pro.jpg"}` : null
  );
  const globalUser = session?.user?.permissionList?.includes("manage/global-access/:userId") ? true : false
  const isTablet = windowWidth >= 600
  const isDarkMode = scheme === 'dark';
  const showDialog = () => setVisible(true);
  const handleCancel = () => setVisible(false);
  const { userId, randomValue,
    setSalesFilter,
    setRoleFilter,
    setStatusFilter,
    setStdRoleType,
    setSearchParam,
    setSearchText } = route.params || {};
  let selectedUserAddressDetails = user?.userAddressDetails?.length > 0 ? user?.userAddressDetails?.[0] : null;
  const userRoleInfo = Array.isArray(user?.userRoleDet) ? user?.userRoleDet?.[0] : user?.userRoleDet;

  const [salesPeronOption, setSalesPersonOption]: any = useState([]);
  const [salesPersonsList, setSalesPersonsList] = useState<any[]>([]);


  //comment: This USeEffect is using for dispatch reducer function (getUsersDetails, getUsersListing, getCategoryList) and get store variable data
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);  // Start loading
      if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        try {
          await dispatch(getUsersDetails({ config, userId }));
          setIsLoading(false);
          await dispatch(getUsersListing({ config, showDeleted: false, orderListBy: "desc", orderListTo: "id", globalAccess: globalUser, salesPerson: true }));
          await dispatch(
            getCategoryList({
              config,
            })
          );
          try {
            const salesRes = await ApiService.get("/sales-persons-list", {}, config);
            const salesData = await salesRes.json();
            if (salesRes.ok && salesData?.status === 1) {
              setSalesPersonsList(salesData?.data || []);
            }
          } catch (e) {
            // ignore
          }
        } catch (error) {

        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchInitialData();
  }, [session?.user?.status, userId, randomValue]);

  //comment: this is initial values of create user page form at admin end
  useEffect(() => {
    const initialValues = {
      firstName: user && user?.firstName ? user?.firstName : "",
      lastName: user && user?.lastName ? user?.lastName : "",
      email: user && user?.email ? user?.email : "",
      phoneNumber: user && user?.phoneNumber ? user?.phoneNumber : "",
      companyName: user && user?.companyName ? user?.companyName : "",
      lexCustomerNumber: user && user?.lexCustomerNumber && user?.lexCustomerNumber !== "undefined"
        ? user?.lexCustomerNumber
        : "",
      documentVerified:
        user && user?.documentVerified ? !!user?.documentVerified : false,
      defaultTerm: user && user?.defaultTerm ? user?.defaultTerm : 14,
      businessInfo: {
        vat_id:
          user?.businessInfo && isValidJSON(user?.businessInfo)
            ? JSON?.parse(user?.businessInfo)?.vat_id
            : "",
        business_registration_number:
          user?.businessInfo && isValidJSON(user?.businessInfo)
            ? JSON?.parse(user?.businessInfo)?.business_registration_number
            : "",
      },
      businessInfoBusinessRegistrationNumber:
        user?.businessInfo && isValidJSON(user?.businessInfo)
          ? JSON?.parse(user?.businessInfo)?.business_registration_number
          : "",
      businessInfoVatId:
        user?.businessInfo && isValidJSON(user?.businessInfo)
          ? JSON?.parse(user?.businessInfo)?.vat_id
          : "",
      userImage: (user && user?.userImage) || "",
      roleId:
        user && typeof userRoleInfo?.id !== "undefined"
          ? {
            label: userRoleInfo?.name,
            value: userRoleInfo?.id,
          }
          : null,

      roleType:
        user && typeof userRoleInfo?.isAdmin !== "undefined"
          ? roles?.filter(
            (role) => role?.value == userRoleInfo?.isAdmin
          )?.[0]
          : session?.user?.role == 3 // Assuming user role is stored in session when logged in user is sales user
            ? roles?.filter((role) => role?.value == 0)?.[0]
            : null,

      status: user && typeof user?.status !== "undefined" ? userStatus?.find((statusValue) => statusValue?.value == user?.status) : null,
      doMailSend: false,
      createdBy:
        user?.createdBy != 0
          ? user && typeof user?.createdBy !== "undefined"
            ? salesPeronOption?.find((sales: any) => sales?.value == user?.createdBy)
            : null
          : 0,
      salesPersonId:
        user?.salesPersonId != 0
          ? user && typeof user?.salesPersonId != "undefined"
            ? (salesPersonsList || [])
              .filter((item) => item?.id != 829)
              .map((item) => ({
                label: item?.firstName + " " + item?.lastName,
                value: item?.id,
              }))
              .find((sales) => sales?.value == user?.salesPersonId)
            : null
          : 0,
      password: null,
      selectedCategories: user?.selectedCategories ? user?.selectedCategories.map((item: any) => item.categoryId) : [],

    };
    setImageUrl(user && user?.userImage ? `/${user?.userImage}` : null)
    setInitialValues(initialValues);
  }, [user, salesPeronOption]);

  const isEditPerission = session?.user?.role == 2 || session?.user?.permissionList.some(
    (p: any) =>
      (p.includes("users/user/:userId") || p.includes("/global-access/:userId")) || !userId
  )
  //comment: This UseEffect is using for dispatching resetUser reducer function
  useEffect(() => {
    return () => {
      //@ts-ignore
      dispatch(resetUser());
    };
  }, [userId]);

  //comment: This UseEffect is using for fetchRoleList by  dispatching getRoleList reducer function
  useEffect(() => {
    const fetchRoleList = async () => {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        dispatch(getRoleList({ config, isUseForList: session?.user?.roleId === 1 ? true : false })).then((res) => {
        }).catch((error) => {
          toast.show(`${t("toast.ErrorToFetchRoleList")}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        });
      }

    }
    fetchRoleList()
  }, [])

  //comment: This UseEffect is using for set state variable of sales person from userList data
  useEffect(() => {
    setSalesPersonOption(
      salesPersonsList?.length > 0
        ? salesPersonsList
          ?.map((item: any) => {
            if (globalUser) {
              if (
                item?.id == "829" ||
                item?.id == session?.userDetails?.userId ||
                item?.id == user?.createdBy
              ) {
                return {
                  label: item?.firstName + " " + item?.lastName,
                  value: item?.id,
                };
              } else {
                return null;
              }
            } else {
              return {
                label: item?.firstName + " " + item?.lastName,
                value: item?.id,
              };
            }
          })
          ?.filter((item: any) => item !== null)
          .sort((a: any, b: any) => a.label.localeCompare(b.label))
        : []
    );
  }, [selectedUserAddressDetails, user, salesPersonsList]);

  const userRoleOptions =
    rolesList?.length > 0
      ? rolesList
        ?.map((item: any, i: any) => {
          if (session?.user?.role != 2) {
            if (item?.id != 2) {
              return {
                label: item?.name,
                value: item?.id,
                isAdmin: item?.isAdmin,
              };
            }
            return null;
          } else {
            return {
              label: item?.name,
              value: item?.id,
              isAdmin: item?.isAdmin,
            };
          }
        })
        .filter((option: any) => option !== null)
        .sort((a: any, b: any) => a.label.localeCompare(b.label))
      : [];
  //comment: this functionality is using for upload user picture(Image) 
  const handleDocumentPicker = async (setFieldValue: any) => {
    try {
      const res: any = await DocumentPicker.pick({
        type: [DocumentPicker.types.images],
      });
      setSelectedFile(res[0]);
      setImageUrl(res[0])
      setFieldValue("userImage", res[0]);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        toast.show("Canceled from document picker", {
          type: "success",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        });
      } else {

        throw err;
      }
    }
  };

  //comment: this functionality is using for remove uploaded user picture(Image) 
  const handleRemoveFile = (setFieldValue: any) => {
    setImageUrl(null)
    setSelectedFile(null);
    setFieldValue("userImage", "");
  };

  // comment: Validation schema for validation inputs in form field
  const validationSchema = Yup.object().shape({
    firstName: Yup.string()
      .matches(/^[\p{L}\p{M}\p{Zs}\p{P}\p{S}\-']+$/u, t("validation.invalidCharacters", { field: t("fields.firstName") }))
      .required(t("validation.Required")),
    lastName: Yup.string()
      .matches(/^[\p{L}\p{M}\p{Zs}\p{P}\p{S}\-']+$/u, t("validation.invalidCharacters", { field: t("fields.lastName") })).
      required(t("validation.Required")),
    email: Yup.string().email().required(t("validation.Required")),
    // password: user ? null : Yup.string().required("This field is required."),
    password: Yup.string()
      .nullable() // Allows password to be null
      .test("password-length-check", t("validation.passwordMinLength", { field: t("fields.password"), length: 8 }),
        (value: any) => !value || value.length >= 8 // Only check if value exists
      ),
    phoneNumber: Yup.string()
      .matches(/^[0-9]+$/, t("validation.mustBeNumber", { field: t("fields.phoneNumber") }))
      .min(10, t("validation.minLength", { field: t("fields.phoneNumber"), length: 10 }))
      .required(t("validation.Required")),
  });
  const currentUserActionHandler = (type: any) => {
    setShowConfirmAlert({ status: true, type });
    showDialog()
  };

  //comment: This Functionality is using for confirm button which going to calling handle submit to submit user created data
  const handleYesButton = async (value: any, formvalues: any) => {
    if (value && formvalues?.password) {
      handleSubmit(formvalues, value);
      handleCancel()
    } else if (!value) {
      handleSubmit(formvalues, value);
      handleCancel()
    } else {
      toast.show(`${t("toast.PleaseSetPasswordForSendingCredentials")}`, {
        type: 'info',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  //comment: handle function for submit values filled in input field 
  const handleSubmit = async (formValues: any, value: any) => {
    formValues = {
      ...formValues,
      doMailSend: value,
    };

    let statusValue;
    if (formValues?.status?.value !== undefined) {
      statusValue = formValues?.status?.value;
    } else {
      statusValue = 1; // default value
    }
    const addressArray = newUserAddressList;
    setLoadingSubmit(true);

    if (value !== null) {
      try {
        const url = user && user?.id ? `/user/${user?.id}` : "/register";

        if (formValues.userImage) {
          const formdata: any = new FormData();

          formdata.append("userImage", formValues.userImage);
          formdata.append("lexCustomerNumber", formValues.lexCustomerNumber || "");
          formdata.append(
            "firstName",
            formValues.firstName ? formValues.firstName : ""
          );
          formdata.append(
            "lastName",
            formValues.lastName ? formValues.lastName : ""
          );
          formdata.append("email", formValues.email ? formValues.email : "");
          formdata.append(
            "phoneNumber",
            formValues.phoneNumber ? formValues.phoneNumber : ""
          );
          formdata.append(
            "salesPersonId",
            formValues.salesPersonId?.value
              ? formValues.salesPersonId?.value
              : 0,
          );
          formdata.append(
            "defaultTerm",
            formValues.defaultTerm ? formValues.defaultTerm : "",
          );
          formdata.append(
            "companyName",
            formValues.companyName ? formValues.companyName : ""
          );
          formdata.append(
            "selectedCategories",
            formValues.selectedCategories && formValues?.roleType?.value == 5
              ? formValues.selectedCategories
              : []
          );
          formdata.append(
            "documentVerified",
            formValues.documentVerified ? formValues.documentVerified : false
          );
          formdata.append(
            "password",
            formValues.password ? formValues.password : user?.password || ""
          );
          formdata.append(
            "businessInfo",
            formValues.businessInfo
              ? JSON?.stringify(formValues?.businessInfo)
              : ""
          );
          formdata.append(
            "addressDetails",
            addressArray.length > 0 ? JSON.stringify(addressArray) : JSON.stringify([])
          );
          formdata.append("status", statusValue);
          formdata.append(
            "roleId",
            formValues?.roleId ? formValues?.roleId.value : null
          );
          formdata.append("globalAccess", globalUser || false);
          user && user?.id && formdata.append("sendNotification", false);
          formdata.append("doMailSend", value);
          switch (session?.user?.role) {
            case 3: //sales persion
              formdata.append(
                "createdBy",
                globalUser
                  ? formValues?.createdBy?.value
                  : formValues?.createdBy?.value ||
                  session?.userDetails?.userId
              );
              break;
            case 2: // super admin
            case 1: // Admin
              formdata.append(
                "createdBy",
                formValues?.roleType?.value == 0
                  ? formValues?.createdBy?.value
                    ? formValues?.createdBy?.value
                    : 0
                  : 0
              );
            default:
              break;
          }
          const config = {
            accessToken: session?.user?.accessToken,
          };

          const response = await ApiService.upload(url, formdata, {
            method: user && user?.id ? "PUT" : "POST",
            accessToken: session?.user?.accessToken,
          });
          const data = await response.json();
          if (response.ok && data?.status === 1 &&
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
          ) {
            toast.show(user?.id ? t("messages.userUpdated") : t("messages.userCreated"), {
              type: 'info',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
            const config = {
              accessToken: session?.user?.accessToken,
            };
            // dispatch(getUsersListing({ config, showDeleted: false, isOrderExist: false, globalAccess: globalUser, page: 1, ps: 10 }));
            navigation.goBack()
          } else {
            toast.show(data?.error?.message, {
              type: 'info',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
          }
        } else {
          let createdBy = 0;
          switch (session?.user?.role) {
            case 3:
              createdBy = globalUser
                ? formValues?.createdBy?.value || 0
                : session?.userDetails?.userId;
              break;
            case 2: // super admin
            case 1: // Admin
              createdBy =
                formValues?.roleType?.value == 0
                  ? formValues?.createdBy?.value || 0
                  : 0;
            default:
              break;
          }

          formValues = {
            ...formValues,
            roleId: formValues?.roleId ? formValues?.roleId.value : null,
            lexCustomerNumber: formValues?.lexCustomerNumber ? formValues?.lexCustomerNumber : null,
            status: statusValue,
            doMailSend: value,
            defaultTerm: formValues?.defaultTerm || user?.defaultTerm || 14,
            globalAccess: globalUser || false,
            password: formValues?.password || user?.password || "",
            salesPersonId: formValues?.salesPersonId?.value,
            selectedCategories:
              formValues.selectedCategories && formValues?.roleType?.value == 5
                ? formValues.selectedCategories
                : [],
            businessInfo: formValues.businessInfo
              ? JSON.stringify(formValues.businessInfo)
              : "",
            addressDetails: addressArray?.length > 0 ? JSON.stringify(addressArray) : JSON.stringify([]),
            createdBy: createdBy,
            sendNotification: false,
          };
          let config;
          if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
          ) {
            config = {
              accessToken: session?.user?.accessToken,
            };
          }
          const response =
            user && user?.id
              ? await ApiService.put(url, formValues, config)
              : await ApiService.post(url, formValues, config);
          const data = await response.json();
          if (response.ok && data?.status === 1) {
            toast.show(userId ? t("messages.userUpdated") : t("messages.userCreated"), {
              type: 'info',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
            if (
              session &&
              session?.user?.status === "authenticated" &&
              session?.user?.accessToken
            ) {
              const config = {
                accessToken: session?.user?.accessToken,
              };
              if (!userId) {
                setSalesFilter({ label: "All Sales Person", value: null })
                setRoleFilter({ label: "All Roles", value: null })
                setStatusFilter({ label: "All Status", value: null })
                setStdRoleType({ label: "All User Types", value: null })
                setSearchParam("")
                setSearchText("")
              }
            }
            navigation.goBack()
          } else {
            toast.show(data?.error?.message, {
              type: 'danger',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
          }
        }
      } catch (error: any) {
        toast.show(error?.message, {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      } finally {
        setLoadingSubmit(false);
      }
    }
  };

  //comment: This Functionality is using for handle address(shipping and billing address) and set state variable to newUserAddressList
  const handleAddress = async (formValues: any) => {
    if (!user && formValues?.firstName) {
      if (formValues?.isDefault == 1) {
        const hasDefaultAddress = newUserAddressList.some(
          (address: any) =>
            address.isDefault == 1 &&
            address?.addressType === formValues.addressType
        );
        if (hasDefaultAddress) {
          setNewUserAddressList((prevList: any) =>
            prevList.map((address: any) => ({
              ...address,
              isDefault:
                address.isDefault == 1 &&
                  address.addressType === formValues.addressType
                  ? 0
                  : address.isDefault,
            }))
          );
        }
      }
      const newAddress = {
        ...formValues,
        addressUID: Math.random().toString(36).substring(2, 15)
      };
      //@ts-ignore
      setNewUserAddressList((prevList) => [...prevList, newAddress]);
    }
  };

  //comment: This Functionality is using for adding new address and dispatch reducer function (updateAddress, addAddress) then  also fetching get adddress listing of both shipping and  billing address
  const addNewAddress = async (formValues: any) => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      try {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const payload = {
          ...formValues,
          userId: userId,
        };

        dispatch(
          formValues?.id
            ? updateAddress({
              addressId: formValues?.id,
              formValues: payload,
              config,
            })
            : addAddress({ formValues: payload, config })
        )
          .unwrap()
          .then((res: any) => {
            if (res?.status == 1) {
              if (res.status === 1) {
                dispatch(getAddressListing({ config, userId: userId }))
                  .unwrap()
                  .then((res: any) => { });
              }
            }
          })
          .catch((error: any) => {
            toast.show(error?.message, {
              type: "danger",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
          });
      } catch (error: any) {
        toast.show(error?.message, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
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
    isLoading && userId ?
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color={COLOURS.blue} />
        <View>
          <Text style={{ color: "#545353", fontSize: isTablet ? 18 : 14 }}>{t("loading.PleaseWaitLoading")}...</Text>
        </View>
      </View> :

      // <View style={{ flex: 1, paddingBottom: insets.bottom, backgroundColor: '#ffffff' }}>
      <View style={{ flex: 1, backgroundColor: '#ffffff' }}>
        <Header title={userId ? `${t("adminMenu.userSection.createUserForm.EditUser")}` : `${t("adminMenu.userSection.createUserForm.CreateNewUser")}`} onScreenChange={() => navigation.goBack()} />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView style={styles.container} ref={scrollViewRef} keyboardShouldPersistTaps="handled">
            <View style={styles.contactSection}>

              <PaperProvider>

                <Formik
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={async (values: any, { setSubmitting, resetForm, setFieldValue }) => {
                    if (!!!values?.roleType) {
                      toast.show(`${t("adminMenu.userSection.createUserForm.PleaseSelectUserRoleType")}`, {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                      });
                      return;
                    } values.password
                    if (!!!values?.roleId) {
                      toast.show(`${t("adminMenu.userSection.createUserForm.PleaseSelectUserRole")}`, {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                      });
                      return;
                    }
                    if (
                      values?.roleType?.value == 0 &&
                      !values?.createdBy?.value &&
                      session?.user?.role !== 3
                    ) {
                      toast.show(`${t("adminMenu.userSection.createUserForm.PleaseSelectSalesPerson")}`, {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                      });
                      return;
                    }
                    if (values?.roleId && (user?.status === 1 || user?.status == true)) {
                      //@ts-ignore
                      await handleSubmit(values);
                    } else {
                      currentUserActionHandler("send mail");
                    }
                    setSubmitting(false);
                  }}
                  enableReinitialize
                >
                  {({
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    setFieldValue,
                    values,
                    errors,
                    touched,
                    resetForm
                  }: any) => {
                    return (

                      <>
                        {showConfirmAlert?.status ? (
                          <View>
                            <Dialog.Container visible={visible}>
                              <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
                                <CrossIcon />
                              </TouchableOpacity>
                              <Dialog.Title>{t("adminMenu.userSection.createUserForm.SendMail")}?</Dialog.Title>
                              <Dialog.Description>
                                {`${t("adminMenu.userSection.createUserForm.MailSendMsgF")} ${values?.firstName + " " + values?.lastName
                                  }  ${t("adminMenu.userSection.createUserForm.MailSendMsgS")}?`}
                              </Dialog.Description>
                              <Dialog.Button
                                label={t("adminMenu.userSection.createUserForm.SendMail")}
                                onPress={() => {
                                  handleYesButton(true, values)
                                  setShowConfirmAlert({ status: false, type: null });
                                }}
                              />
                              <Dialog.Button
                                label={t("adminMenu.userSection.createUserForm.Cancel")}
                                onPress={() => {
                                  handleYesButton(false, values)
                                  setShowConfirmAlert({ status: false, type: null });
                                }}
                              />
                            </Dialog.Container>
                          </View>
                        ) : null}

                        <View style={{ backgroundColor: "#fff", paddingHorizontal: 4 }}>
                          <Text style={styles.formSectionHeader}>
                            {t("adminMenu.userSection.createUserForm.PersonalDetails", "Personal Details")}
                          </Text>
                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.CompanyName")}</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            onChangeText={handleChange("companyName")}
                            onBlur={handleBlur("companyName")}
                            value={values.companyName}
                            //@ts-ignore
                            error={touched.companyName && errors.companyName}
                            style={styles.input}
                            placeholder={t("adminUserForm.EnterCompanyName")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"
                          />
                          {touched.companyName && errors.companyName && (
                            <HelperText
                              type="error"
                              visible={touched.companyName && !!errors.companyName}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.companyName && typeof errors.companyName === "string" && errors.companyName}
                            </HelperText>
                          )}

                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.FirstName")}</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            onChangeText={handleChange("firstName")}
                            onBlur={handleBlur("firstName")}
                            value={values.firstName}
                            //@ts-ignore
                            error={touched.firstName && errors.firstName}
                            style={styles.input}
                            placeholder={t("adminUserForm.EnterFirstName")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"
                          />
                          {touched.firstName && errors.firstName && (
                            <HelperText
                              type="error"
                              visible={touched.firstName && !!errors.firstName}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.firstName &&
                                typeof errors.firstName === "string" &&
                                errors.firstName}
                            </HelperText>
                          )}
                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.LastName")}</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            onChangeText={handleChange("lastName")}
                            onBlur={handleBlur("lastName")}
                            value={values.lastName}
                            //@ts-ignore
                            error={touched.lastName && errors.lastName}
                            style={styles.input}
                            placeholder={t("adminUserForm.EnterLastName")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"
                          />
                          {touched.lastName && errors.lastName && (
                            <HelperText
                              type="error"
                              visible={touched.lastName && !!errors.lastName}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.lastName &&
                                typeof errors.lastName === "string" &&
                                errors.lastName}
                            </HelperText>
                          )}

                          <Text style={styles.label}>E-Mail</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            keyboardType="email-address"
                            onChangeText={handleChange("email")}
                            onBlur={handleBlur("email")}
                            value={values.email}
                            //@ts-ignore
                            error={touched.email && errors.email}
                            style={styles.input}
                            placeholder={t("adminUserForm.EnterEmail")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"
                            disabled={userId ? true : false}
                          />
                          {touched.email && errors.email && (
                            <HelperText
                              type="error"
                              visible={touched.email && !!errors.email}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.email &&
                                typeof errors.email === "string" &&
                                errors.email}
                            </HelperText>
                          )}

                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.PhoneNumber")}</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            keyboardType="phone-pad"
                            onChangeText={handleChange("phoneNumber")}
                            onBlur={handleBlur("phoneNumber")}
                            value={values.phoneNumber}
                            //@ts-ignore
                            error={touched.phoneNumber && errors.phoneNumber}
                            style={styles.input}
                            placeholder={t("adminUserForm.EnterPhone")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"
                          />
                          {touched.phoneNumber && errors.phoneNumber && (
                            <HelperText
                              type="error"
                              visible={touched.phoneNumber && !!errors.phoneNumber}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.phoneNumber &&
                                typeof errors.phoneNumber === "string" &&
                                errors.phoneNumber}
                            </HelperText>
                          )}

                          <Text style={styles.formSectionHeader}>
                            {t("adminMenu.userSection.createUserForm.AccountStatus", "Account & Status")}
                          </Text>

                          {user && userId != session?.userDetails?.userId ? (
                            <>
                              <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.SelectStatus")}</Text>
                              <Dropdown
                                style={styles.dropdownStyle}
                                data={userStatus}
                                labelField="label"
                                valueField="value"
                                placeholder={t("adminUserForm.SelectStatus")}
                                value={values?.status}
                                onChange={(item: any) => {
                                  setFieldValue("status", item);
                                }}
                                autoScroll={false}
                                disable={userId == session?.userDetails?.userId}
                                placeholderStyle={{ color: "#858383" }}
                                itemTextStyle={{ color: "#858383" }}
                                selectedTextStyle={{ color: "#858383" }}
                              />
                            </>
                          ) : (
                            ""
                          )}
                          {user && session?.user?.role === 2 && (
                            <>
                              <Text style={styles.label}>ID-Lex Office</Text>
                              <TextInput
                                label=""
                                mode="outlined"
                                keyboardType="phone-pad"
                                onChangeText={handleChange("lexCustomerNumber")}
                                onBlur={handleBlur("lexCustomerNumber")}
                                value={values.lexCustomerNumber}
                                //@ts-ignore
                                error={touched.lexCustomerNumber && errors.lexCustomerNumber}
                                style={styles.input}
                                placeholder="Enter user's lexCustomerNumber"
                                placeholderTextColor={"#969595"}
                                textColor="#474646"
                                disabled={user?.lexCustomerNumber && user?.lexCustomerNumber !== "undefined" ? true : false}
                              />
                            </>)}

                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.Password")}</Text>
                          <View style={styles.passwordContainer}>
                            <View>
                              <TextInput
                                label=""
                                mode="outlined"
                                activeOutlineColor="#3B82F6"
                                outlineColor="#E2E8F0"
                                secureTextEntry={false}
                                onChangeText={handleChange("password")}
                                onBlur={handleBlur("password")}
                                value={values.password}
                                //@ts-ignore
                                error={touched.password && errors.password}
                                style={[styles.input, styles.passwordInput]}
                                placeholder={t("adminUserForm.Enterpassword")}
                                placeholderTextColor={"#969595"}
                                textColor="#474646"
                              />
                              {touched.password && errors.password && (
                                <HelperText
                                  type="error"
                                  visible={touched.password && !!errors.password}
                                  style={{ marginTop: -10, width: windowWidth * 0.44, color: "red" }}
                                >
                                  {touched.password &&
                                    typeof errors.password === "string" &&
                                    errors.password}
                                </HelperText>
                              )}
                            </View>
                            <View>
                              <TouchableOpacity
                                onPress={() => {
                                  setFieldValue("password", generateRandomPassword());
                                }}
                                style={styles.generateButton}
                              >
                                <Text style={styles.generateButtonText}>{t("adminMenu.userSection.createUserForm.PasswordGenerator")}</Text>
                              </TouchableOpacity>
                            </View>
                          </View>

                          <Text style={styles.formSectionHeader}>
                            {t("adminMenu.userSection.createUserForm.RolePermissions", "Roles & Permissions")}
                          </Text>

                          {(userId != session?.userDetails?.userId || globalUser) && (
                            <>
                              {session?.user?.role !== 3 && (<><Text style={styles.label}>{t("adminMenu.userSection.createUserForm.RoleType")}</Text>
                                <Dropdown
                                  style={styles.dropdownStyle}
                                  data={
                                    session?.user?.role == 2
                                      ? roles
                                      : roles.filter((key) => key?.value != 1)
                                  }
                                  labelField="label"
                                  valueField="value"
                                  placeholder={t("adminUserForm.SelectRoleType")}
                                  value={values?.roleType}
                                  onChange={(item: any) => {
                                    setFieldValue("roleType", item);
                                    setFieldValue("roleId", "");
                                    setFieldValue("createdBy", "");
                                  }}
                                  autoScroll={false}
                                  disable={userId && user?.status == true
                                    ? true
                                    : false ||
                                    userId == session?.userDetails?.userId ||
                                    userRoleInfo?.isAdmin == 5}
                                  placeholderStyle={{ color: "#858383" }}
                                  itemTextStyle={{ color: "#858383" }}
                                  selectedTextStyle={{ color: "#858383" }}
                                /></>)}


                              <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.UserRoles")}</Text>
                              <Dropdown
                                disable={userId == session?.userDetails?.userId || userRoleInfo?.isAdmin == 5}
                                style={styles.dropdownStyle}
                                data={
                                  typeof values.roleType !== null
                                    ? userRoleOptions.filter(
                                      (role: any) => role?.isAdmin === values?.roleType?.value
                                    ).sort((a: any, b: any) => a.label.localeCompare(b.label))
                                    : []
                                }
                                autoScroll={false}
                                labelField="label"
                                valueField="value"
                                placeholder={t("adminUserForm.SelectRoleRole")}
                                value={values?.roleId}
                                onChange={(item: any) => {
                                  setFieldValue("roleId", item);
                                }}
                                placeholderStyle={{ color: "#858383" }}
                                itemTextStyle={{ color: "#858383" }}
                                selectedTextStyle={{ color: "#858383" }}
                              />
                            </>
                          )}


                          {values?.roleType?.value == 5 && <View style={{ width: '100%', borderWidth: 2, borderColor: COLOURS.blue, padding: 16 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#333' }}>
                              {t("common.SelectCategory")}
                            </Text>
                            <Text style={{ color: '#991b1b', marginHorizontal: 8, marginBottom: 16, textAlign: 'center' }}>
                              {t("common.SelectCategoryMessage")}
                            </Text>

                            <FlatList
                              nestedScrollEnabled={true}
                              initialNumToRender={10} // Only render 10 items initially
                              windowSize={5} // Adjust to control preloading around the current view
                              maxToRenderPerBatch={5} // Render max 5 items per scroll batch
                              data={categoryList}
                              keyExtractor={(item: any) => item?.id.toString()}
                              style={{ maxHeight: 320 }}
                              contentContainerStyle={{ flexGrow: 1 }}
                              numColumns={2} // Use 2 columns for grid layout
                              renderItem={({ item, index }) => (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8, flex: 1, marginLeft: 5 }}>
                                  {/* Checkbox */}
                                  <CheckBox
                                    value={values?.selectedCategories?.includes(item?.id)}
                                    onValueChange={(checked: any) => {
                                      const isChecked = checked;
                                      const updatedCategories = isChecked
                                        ? [...values?.selectedCategories, item?.id] // Add to selected list
                                        : values?.selectedCategories?.filter(
                                          (id: any) => id !== item?.id
                                        ); // Remove from selected list

                                      setFieldValue(
                                        "selectedCategories",
                                        updatedCategories
                                      ); // Update form state
                                    }}
                                    tintColors={{
                                      true: isDarkMode ? COLOURS.blue : COLOURS.blue, // Green for dark mode, blue for light mode
                                      false: isDarkMode ? "#555555" : "#555555", // White for dark mode, gray for light mode
                                    }}
                                  />
                                  {/* Name beside checkbox */}
                                  <TouchableOpacity >
                                    <Text style={{ fontSize: 16, color: '#333', fontWeight: 'bold', width: windowWidth * 0.32, marginLeft: 5 }}>{item?.name}</Text>
                                  </TouchableOpacity>
                                </View>
                              )}
                            />
                          </View>}


                          {(values?.roleType?.value == 0 && session?.user?.role != 3) ||
                            (values?.roleType?.value == 0 && globalUser) ? (
                            <>
                              <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.SalesPerson")}</Text>
                              <Dropdown
                                key={values?.createdBy}
                                style={styles.dropdownStyle}
                                data={
                                  salesPeronOption
                                }
                                autoScroll={false}
                                labelField="label"
                                valueField="value"
                                placeholder={t("adminUserForm.SelectSalesPerson")}
                                value={values?.createdBy}
                                onChange={(item: any) => {
                                  setFieldValue("createdBy", item);
                                }}
                                placeholderStyle={{ color: "#858383" }}
                                itemTextStyle={{ color: "#858383" }}
                                selectedTextStyle={{ color: "#858383" }}
                                disable={!isEditPerission}
                              />
                            </>
                          ) : (
                            ""
                          )}

                          {user?.createdBy == 829 &&
                            session?.user?.role == 2 &&
                            userRoleInfo?.isAdmin == 0 && (
                              <>
                                <Text style={styles.label}>Upselling Opportunites</Text>
                                <Dropdown
                                  key={values?.salesPersonId}
                                  style={styles.dropdownStyle}
                                  data={(salesPersonsList || [])
                                    .filter((item) => item?.id != 829)
                                    .map((item) => ({
                                      label: item?.firstName + " " + item?.lastName,
                                      value: item?.id,
                                    }))
                                    .sort((a, b) => a.label.localeCompare(b.label))}
                                  autoScroll={false}
                                  labelField="label"
                                  valueField="value"
                                  placeholder={t("adminUserForm.SelectSalesPerson")}
                                  value={values?.salesPersonId}
                                  onChange={(item: any) => {
                                    setFieldValue("salesPersonId", item);
                                  }}
                                  placeholderStyle={{ color: "#858383" }}
                                  itemTextStyle={{ color: "#858383" }}
                                  selectedTextStyle={{ color: "#858383" }}
                                  disable={!isEditPerission}
                                />
                              </>
                            )}

                          {/* //ADDRESS// */}
                          <Text style={styles.formSectionHeader}>
                            {t("adminMenu.userSection.createUserForm.AddressDetails", "Address Details")}
                          </Text>

                          <View style={styles.mainAddressContainer}>
                            <AdminAddressBoxs
                              handleAddress={handleAddress}
                              handleSubmit={addNewAddress}
                              newUserAddressList={newUserAddressList}
                              setNewUserAddressList={setNewUserAddressList}
                              setShowAddressModal={setShowAddressModal}
                              adminPannel={true}
                              userPage={true}
                              modifyAddressAlert={false}
                              userId={userId}
                              showAddressModal={showAddressModal}
                            />

                          </View>

                          <Text style={styles.formSectionHeader}>
                            {t("adminMenu.userSection.createUserForm.BusinessVerification", "Business & Verification")}
                          </Text>

                          <View style={styles.fieldContainer}>
                            <View>
                              <Text style={styles.label}>
                                {t("adminMenu.userSection.createUserForm.BusinessRegistrationCertificate")}
                              </Text>
                            </View>
                            <View style={styles.uploadContainer}>
                              <TouchableOpacity
                                style={styles.uploadButton}
                                onPress={() => handleDocumentPicker(setFieldValue)}
                              >
                                <Text style={styles.uploadButtonText}>
                                  {t("adminMenu.userSection.createUserForm.UploadCertificate")}
                                </Text>
                              </TouchableOpacity>
                              <Text style={styles.uploadText}>
                                {selectedFile || imageUrl ? "" : `${t("adminMenu.userSection.createUserForm.NoFileChosen")}`}
                              </Text>
                            </View>
                          </View>

                          {imageUrl ? (
                            <View style={styles.imageContainer}>
                              <FastImage
                                source={{ uri: imageUrl?.uri || `${IMAGE_BASE_URL}/${values.userImage || "images/default-pro.jpg"}` }}
                                style={styles.image}
                                resizeMode="contain"
                              />
                              <TouchableOpacity
                                style={styles.removeButton}
                                onPress={() => handleRemoveFile(setFieldValue)}
                              >
                                <Text style={styles.removeButtonText}>X</Text>
                              </TouchableOpacity>
                            </View>
                          ) : (

                            values?.userImage && (
                              <View style={styles.imageContainer}>
                                <FastImage
                                  source={{
                                    uri: `${IMAGE_BASE_URL}/${userId}/${values.userImage}`,
                                  }}
                                  style={styles.image}
                                  resizeMode="contain"
                                />
                                <TouchableOpacity
                                  style={styles.removeButton}
                                  onPress={() => handleRemoveFile(setFieldValue)}
                                >
                                  <Text style={styles.removeButtonText}>X</Text>
                                </TouchableOpacity>
                              </View>
                            )
                          )}
                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.VAT-ID")}*</Text>
                          <TextInput
                            label=""
                            mode="outlined"
                            activeOutlineColor="#3B82F6"
                            outlineColor="#E2E8F0"
                            onChangeText={handleChange("businessInfo.vat_id")}
                            onBlur={handleBlur("businessInfo.vat_id")}
                            value={values.businessInfo?.vat_id}
                            //@ts-ignore
                            error={touched.businessInfo?.vat_id && errors.businessInfo?.vat_id}
                            style={styles.input}
                            placeholder={t("adminUserForm.VAT-ID")}
                            placeholderTextColor={"#969595"}
                            textColor="#474646"

                          />
                          {touched.businessInfo?.vat_id && errors.businessInfo?.vat_id && (
                            <HelperText
                              type="error"
                              visible={touched.businessInfo?.vat_id && !!errors.businessInfo?.vat_id}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.businessInfo?.vat_id &&
                                typeof errors.businessInfo?.vat_id === "string" &&
                                errors.businessInfo?.vat_id}
                            </HelperText>
                          )}

                          <Text style={styles.label}>Default Payment Term</Text>

                          <TextInput
                            label=""
                            mode="outlined"
                            activeOutlineColor="#3B82F6"
                            outlineColor="#E2E8F0"
                            onChangeText={handleChange("defaultTerm")}
                            onBlur={handleBlur("defaultTerm")}
                            value={values.defaultTerm?.toString()}
                            placeholder="Enter default term"
                            placeholderTextColor={"#969595"}
                            style={styles.input}
                            textColor="#474646"
                            disabled={!isEditPerission}
                          />

                          <Text style={styles.label}>{t("adminMenu.userSection.createUserForm.BusinessRegistrationNumber")}</Text>

                          <TextInput
                            label=""
                            mode="outlined"
                            activeOutlineColor="#3B82F6"
                            outlineColor="#E2E8F0"
                            onChangeText={handleChange("businessInfo.business_registration_number")}
                            onBlur={handleBlur("businessInfo.business_registration_number")}
                            value={values.businessInfo?.business_registration_number}
                            //@ts-ignore
                            error={
                              touched.businessInfo?.business_registration_number &&
                              errors.businessInfo?.business_registration_number
                            }
                            placeholder={t("adminUserForm.BusinessRegistrationNumber")}
                            placeholderTextColor={"#969595"}
                            style={styles.input}
                            textColor="#474646"
                          />
                          {touched.businessInfo?.business_registration_number && errors.businessInfo?.business_registration_number && (
                            <HelperText
                              type="error"
                              visible={touched.businessInfo?.business_registration_number && !!errors.businessInfo?.business_registration_number}
                              style={{ marginTop: -10, color: "red" }}
                            >
                              {touched.businessInfo?.business_registration_number &&
                                typeof errors.businessInfo?.business_registration_number === "string" &&
                                errors.businessInfo?.business_registration_number}
                            </HelperText>
                          )}

                          <View style={[styles.buttonContainer, isKeyboardVisible ? {
                            ...Platform.select({
                              ios: {
                                marginBottom: 120
                              }, android: {
                                marginBottom: 100
                              }
                            })
                          } : {}]}>
                            <Button
                              mode="outlined"
                              onPress={() => navigation.goBack()}
                              style={[styles.button, { borderRadius: 5 }]}
                              textColor={COLOURS.blue}
                            >
                              <Text style={{ fontSize: isTablet ? 17 : 14 }}>{t("adminMenu.userSection.createUserForm.Cancel")}</Text>
                            </Button>
                            <Button
                              mode="contained"
                              //@ts-ignore
                              onPress={handleSubmit}
                              style={[styles.createbutton, { borderRadius: 5 }]}
                              loading={loadingSubmit}
                              disabled={loadingSubmit}
                              textColor="#fff"
                            >
                              <Text style={{ fontSize: isTablet ? 17 : 14, color: "#fff" }}>{userId ? `${t("adminMenu.userSection.createUserForm.UserUpdate")}` : `${t("adminMenu.userSection.createUserForm.UserCreate")}`}</Text>
                            </Button>
                          </View>
                          <View style={{ marginBottom: 250 }}></View>
                        </View >
                      </>
                    )
                  }}

                </Formik>
              </PaperProvider>
            </View>
          </ScrollView >
        </KeyboardAvoidingView>
      </View >
  );
};



export default UserCreate;
