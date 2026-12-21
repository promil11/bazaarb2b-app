import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationProp, ParamListBase, useFocusEffect, useNavigation, } from "@react-navigation/core";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import LanguagePickerModal from "../../components/LanguagePickerModal/LanguagePickerModal.tsx";
import { Badge } from "react-native-elements";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import { redirectToPlayStore } from "../../constants/common.constants.ts";
import { logout } from "../../redux/slices/authSlice.tsx";
import { resetOrderList } from "../../redux/slices/order/orderSlice.tsx";
import { resetProduct, setBrandsChecked, setCategoryFilter } from "../../redux/slices/productSlice/productSlice.tsx";
import { getResetPasswordEmail, setComeFromAdminPanel } from "../../redux/slices/userSlice/userSlice.tsx";
import { RootState } from "../../redux/store.ts";
import ApiService from "../../services/ApiService.tsx";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { isJsonValid } from "../../Util/Utilities.tsx";
import styles from "./index.ts";

const ChevronRight = ({ color = "#94A3B8" }: { color?: string }) => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 18l6-6-6-6" />
  </Svg>
);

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
    if (!name || typeof name !== "string") return "U";
    const initials = name.trim().split(/\s+/).filter(Boolean);
    if (initials.length === 0) return "U";
    if (initials.length === 1) return initials[0][0].toUpperCase();
    return (initials[0][0] + initials[1][0]).toUpperCase();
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


  const displayName = user?.name
    ? `${user.name}${user?.last_name ? ` ${user.last_name}` : ""}`
    : (session?.user?.name || "");

  return (
    <View style={[styles.container, { overflow: "hidden" }]}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <Header title={t("header.Profile")} />
      </CollapsibleHeaderOverlay>
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scrollContent, { paddingTop: headerHeight }]}
      >
        <View style={styles.profileSection}>
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileHeaderCard}
          >
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>
                {getUserInitials(user?.name || session?.user?.name)}
              </Text>
              <View style={styles.activeStatus} />
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.userName} numberOfLines={1}>{displayName}</Text>
              {user?.email ? (
                <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
              ) : null}
              {session?.user?.roleName ? (
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>
                    {session?.user?.roleName}
                  </Text>
                </View>
              ) : null}
            </View>
          </LinearGradient>

          {!comeFromAdminPanel && (
            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                activeOpacity={0.82}
                style={styles.quickActionTile}
                onPress={() => handleNavigation("Dashboard")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: "#EEF2FF" }]}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Rect x="3" y="3" width="7" height="7" rx="1.5" />
                    <Rect x="14" y="3" width="7" height="7" rx="1.5" />
                    <Rect x="3" y="14" width="7" height="7" rx="1.5" />
                    <Rect x="14" y="14" width="7" height="7" rx="1.5" />
                  </Svg>
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={1}>
                  {t("common.userDashboard.DASHBOARD")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                style={styles.quickActionTile}
                onPress={() => handleNavigation("CartScreen")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: "#ECFDF5" }]}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <Path d="M3 6h18" />
                    <Path d="M16 10a4 4 0 0 1-8 0" />
                  </Svg>
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={1}>
                  {t("common.navbar.checkout")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                style={styles.quickActionTile}
                onPress={() => { handleNavigation("Orders", { random: Math.random() }) }}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: "#FFFBEB" }]}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <Path d="M3.27 6.96L12 12.01l8.73-5.05" />
                    <Path d="M12 22.08V12" />
                  </Svg>
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={1}>
                  {t("common.userDashboard.ORDERS")}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.menuCard}>
            {!comeFromAdminPanel && (
              <>
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed
                  ]}
                  onPress={() => getResetEmail()}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.menuIconBox, { backgroundColor: "#EEF2FF" }]}>
                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </Svg>
                    </View>
                    <Text style={styles.menuItemText}>
                      {t("common.navbar.resetPassword")}
                    </Text>
                  </View>
                  <ChevronRight />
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
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIconBox, { backgroundColor: "#F0F9FF" }]}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#0284C7" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Circle cx="12" cy="12" r="10" />
                    <Path d="M2 12h20" />
                    <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText}>
                  {t("common.userDashboard.TRANSLATE")}
                </Text>
              </View>
              <ChevronRight />
            </Pressable>
            <View style={styles.menuSeparator} />

            <Pressable
              style={({ pressed }) => [
                styles.menuItem,
                pressed && styles.menuItemPressed
              ]}
              onPress={() => { handleNavigation("Impressum", { random: Math.random() }) }}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIconBox, { backgroundColor: "#F5F3FF" }]}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#6D28D9" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <Path d="M14 2v6h6" />
                    <Path d="M16 13H8M16 17H8M10 9H8" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText}>
                  {t("common.navbar.impressum")}
                </Text>
              </View>
              <ChevronRight />
            </Pressable>

            {needUpdateVersion && (
              <>
                <View style={styles.menuSeparator} />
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
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.menuIconBox, { backgroundColor: "#ECFDF5" }]}>
                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <Path d="M7 10l5 5 5-5" />
                        <Path d="M12 15V3" />
                      </Svg>
                    </View>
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
                  <ChevronRight />
                </Pressable>
              </>
            )}
          </View>

          <View style={styles.menuCard}>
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
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIconBox, { backgroundColor: "#F1F5F9" }]}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <Path d="M16 17l5-5-5-5" />
                    <Path d="M21 12H9" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText}>
                  {t("common.navbar.logout")}
                </Text>
              </View>
              <ChevronRight />
            </Pressable>

            {!comeFromAdminPanel && (
              <>
                <View style={styles.menuSeparator} />
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed
                  ]}
                  onPress={() => { handleNavigation("AccountDelete", { random: Math.random() }) }}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.menuIconBox, { backgroundColor: "#FEF2F2" }]}>
                      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <Path d="M3 6h18" />
                        <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </Svg>
                    </View>
                    <Text style={[styles.menuItemText, { color: "#EF4444" }]}>
                      {t("AccountDeletion.AccountDeletionUpperCase")}
                    </Text>
                  </View>
                  <ChevronRight color="#FCA5A5" />
                </Pressable>
              </>
            )}
          </View>
        </View>
      </ScrollView>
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
