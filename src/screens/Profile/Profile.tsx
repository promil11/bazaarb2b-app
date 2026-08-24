import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationProp, ParamListBase, useNavigation, } from "@react-navigation/core";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import LanguagePickerModal from "../../components/LanguagePickerModal/LanguagePickerModal.tsx";
import { Badge } from "react-native-elements";
import { ScrollView } from "react-native-gesture-handler";
import LinearGradient from "react-native-linear-gradient";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import Header from "../../components/AppHeader/Header.tsx";
import { redirectToPlayStore } from "../../constants/common.constants.ts";
import { logout } from "../../redux/slices/authSlice.tsx";
import { resetOrderList } from "../../redux/slices/order/orderSlice.tsx";
import { resetProduct, setBrandsChecked, setCategoryFilter } from "../../redux/slices/productSlice/productSlice.tsx";
import { getResetPasswordEmail, setComeFromAdminPanel } from "../../redux/slices/userSlice/userSlice.tsx";
import { RootState } from "../../redux/store.ts";
import ApiService from "../../services/ApiService.tsx";
import { isJsonValid } from "../../Util/Utilities.tsx";
import styles from "./index.ts";

import RightArrowIcon from "../../components/Icons/RightArrow/RightArrow.tsx";

const Profile = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [user, setUser] = useState<any>(null);
  const [activeItem, setActiveItem] = useState("");
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { needUpdateVersion, versionUpdateType }: any = useSelector((state: RootState) => state?.version);
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)

  useEffect(() => {
    const fetchGetUserData = async () => {
      if (session && session?.user?.accessToken) {
        const userId = session?.userDetails?.userId || "";
        // const fetchedUser: any = await getUserData(userId);
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const fetchedUser: any = await getUserData(userId, config)
        setUser(fetchedUser);
      }
    };
    fetchGetUserData()
  }, []);


  const getUserInitials = (name: any) => {
    const initials = name?.split(" ");
    if (initials?.length === 1) return initials[0][0].toUpperCase();
    return initials[0][0].toUpperCase() + initials[1][0].toUpperCase();
  };

  const handleLogout = () => {
    //@ts-ignore
    dispatch(resetOrderList())
    //@ts-ignore
    dispatch(resetProduct())
    dispatch(setCategoryFilter(null))
    dispatch(setBrandsChecked(null))
    dispatch(logout());
  };
  const handleNavigation = (screen: string, random?: any) => {
    setActiveItem(screen);
    navigation.navigate(screen, { random: random });

  };

  const getResetEmail = async () => {
    const config = {
      accessToken: session?.user?.accessToken
    };

    //@ts-ignore
    await dispatch(getResetPasswordEmail({ emailRouteIdentifier: false, config })).unwrap().
      then((res: any) => {
        if (res.status == 1) {
          toast.show(`${t("toast.EmailResetPasswordLink")}.`, {
            type: "info",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green"
          })
        }
      }).catch((error: any) => {
        toast.show(`${t("toast.SomethingWentWrongWithTheEmail")}.`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        })
      }
      )
  }


  return (
    <View style={{ height: "100%" }}>
      <View style={styles.container}>
        <LinearGradient colors={["#F1ECFF", "#F8F9FA"]}>
          <Header title={t("header.Profile")} />
        </LinearGradient>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.profileSection}>
          <View style={styles.profileHeaderCard}>
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>
                {user?.name ? getUserInitials(user?.name) : getUserInitials(session?.user?.name)}
              </Text>
              <View style={styles.activeStatus} />
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.userName}>{user?.name || session?.user?.name}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>
                  {session?.user?.roleName}
                </Text>
              </View>
            </View>
          </View>
          <ScrollView style={styles.menu}>
            <View style={styles.menuCard}>
              {!comeFromAdminPanel && (
                <>
                  <Pressable
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.menuItemPressed
                    ]}
                    onPress={() => handleNavigation("Dashboard")}
                  >
                    <Text style={styles.menuItemText}>
                      {t("common.userDashboard.DASHBOARD")}
                    </Text>
                    <RightArrowIcon />
                  </Pressable>
                  <View style={styles.menuSeparator} />
                </>
              )}
              {!comeFromAdminPanel && (
                <>
                  <Pressable
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.menuItemPressed
                    ]}
                    onPress={() => handleNavigation("CartScreen")}
                  >
                    <Text style={styles.menuItemText}>
                      {t("common.navbar.checkout")}
                    </Text>
                    <RightArrowIcon />
                  </Pressable>
                  <View style={styles.menuSeparator} />
                </>
              )}
              {!comeFromAdminPanel && (
                <>
                  <Pressable
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.menuItemPressed
                    ]}
                    onPress={() => { handleNavigation("Orders", { random: Math.random() }) }}
                  >
                    <Text style={styles.menuItemText}>
                      {t("common.userDashboard.ORDERS")}
                    </Text>
                    <RightArrowIcon />
                  </Pressable>
                  <View style={styles.menuSeparator} />
                </>
              )}
              {!comeFromAdminPanel && (
                <>
                  <Pressable
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.menuItemPressed
                    ]}
                    onPress={() => getResetEmail()}
                  >
                    <Text style={styles.menuItemText}>
                      {t("common.navbar.resetPassword")}
                    </Text>
                    <RightArrowIcon />
                  </Pressable>
                  <View style={styles.menuSeparator} />
                </>
              )}
              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  pressed && styles.menuItemPressed
                ]}
                onPress={() => setLanguageModalVisible(true)}
              >
                <Text style={styles.menuItemText}>
                  {t("common.userDashboard.TRANSLATE")}
                </Text>
                <RightArrowIcon />
              </Pressable>
              <View style={styles.menuSeparator} />
              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  pressed && styles.menuItemPressed
                ]}
                onPress={() => { handleNavigation("Impressum", { random: Math.random() }) }}
              >
                <Text style={styles.menuItemText}>
                  {t("common.navbar.impressum")}
                </Text>
                <RightArrowIcon />
              </Pressable>
              <View style={styles.menuSeparator} />
              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  pressed && styles.menuItemPressed
                ]}
                onPress={() => {
                  dispatch(setComeFromAdminPanel(false))
                  handleLogout()
                }}
              >
                <Text style={styles.menuItemText}>
                  {t("common.navbar.logout")}
                </Text>
                <RightArrowIcon />
              </Pressable>
              <View style={styles.menuSeparator} />
              {!comeFromAdminPanel && (
                <>
                  <Pressable
                    style={({ pressed }) => [
                      styles.menuItem,
                      pressed && styles.menuItemPressed
                    ]}
                    onPress={() => { handleNavigation("AccountDelete", { random: Math.random() }) }}
                  >
                    <Text style={[styles.menuItemText, { color: "#EF4444" }]}>
                      {t("AccountDeletion.AccountDeletionUpperCase")}
                    </Text>
                    <RightArrowIcon />
                  </Pressable>
                  {needUpdateVersion && <View style={styles.menuSeparator} />}
                </>
              )}

              {needUpdateVersion && (
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed
                  ]}
                  onPress={() => {
                    AsyncStorage.setItem("setToolTip", "true")
                    redirectToPlayStore()
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.menuItemText}>
                      {t("common.navbar.updateNow")}
                    </Text>
                    <Badge
                      status={
                        versionUpdateType?.settingSlug === "minor-update" ? "warning" : "error"
                      }
                      containerStyle={{ marginLeft: 6 }}
                    />
                  </View>
                  <RightArrowIcon />
                </Pressable>
              )}
            </View>
          </ScrollView>
        </ScrollView>
      </View>
      <LanguagePickerModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
      />
    </View>
  );
};

export default Profile;


export async function getUserData(id: any, config?: any) {
  if (id !== null && id != "undefined" && id != "") {
    const response = await ApiService.get(`/user/${id}`, {}, config);
    const resData = await response?.json();
    if (resData != undefined && resData != null) {
      return {
        name: resData?.data?.firstName || "",
        last_name: resData?.data?.lastName || "",
        email: resData?.data?.email || "",
        id: resData?.data?.id || "",
        userImage: resData?.data?.userImage || "",
        businessInfo: isJsonValid(resData?.data?.businessInfo) || "",
        companyName: resData?.data?.companyName || "",
      };
    }
  }
  return null;
}
