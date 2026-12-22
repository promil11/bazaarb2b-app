import AsyncStorage from "@react-native-async-storage/async-storage";
import { IMAGE_BASE_URL } from "@envModule";
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/core";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Badge } from "react-native-elements";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import LanguagePickerModal from "../../components/LanguagePickerModal/LanguagePickerModal.tsx";
import { redirectToPlayStore } from "../../constants/common.constants.ts";
import { logout } from "../../redux/slices/authSlice.tsx";
import { resetOrderList } from "../../redux/slices/order/orderSlice.tsx";
import {
  resetProduct,
  setBrandsChecked,
  setCategoryFilter,
} from "../../redux/slices/productSlice/productSlice.tsx";
import {
  getResetPasswordEmail,
  setComeFromAdminPanel,
} from "../../redux/slices/userSlice/userSlice.tsx";
import { RootState } from "../../redux/store.ts";
import ApiService from "../../services/ApiService.tsx";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { resolveUserImageUrl } from "../../Util/resolveUserImageUrl";
import { isJsonValid } from "../../Util/Utilities.tsx";
import styles from "./index.ts";

const ChevronRight = ({ color = "#94A3B8" }: { color?: string }) => (
  <Svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M9 18l6-6-6-6" />
  </Svg>
);

const Profile = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [user, setUser] = useState<any>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const reduxUser: any = useSelector((state: RootState) => state?.user?.user);
  const { needUpdateVersion, versionUpdateType }: any = useSelector(
    (state: RootState) => state?.version,
  );
  const comeFromAdminPanel = useSelector(
    (state: RootState) => state.user.comeFromAdminPanel,
  );
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(60);

  const fetchGetUserData = useCallback(async () => {
    if (session && session?.user?.accessToken) {
      const userId = session?.userDetails?.userId || "";
      const config = {
        accessToken: session?.user?.accessToken,
      };
      const fetchedUser: any = await getUserData(userId, config);
      if (fetchedUser) {
        setUser(fetchedUser);
      }
    }
  }, [session?.user?.accessToken, session?.userDetails?.userId]);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
      fetchGetUserData();
    }, [resetHeader, fetchGetUserData]),
  );

  useEffect(() => {
    fetchGetUserData();
  }, [fetchGetUserData]);

  const avatarUri = resolveUserImageUrl(
    reduxUser?.userImage || user?.userImage || session?.userDetails?.userImage,
    IMAGE_BASE_URL,
  );

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUri]);

  const getUserInitials = (name: any) => {
    if (!name || typeof name !== "string") return "U";
    const initials = name.trim().split(/\s+/).filter(Boolean);
    if (initials.length === 0) return "U";
    if (initials.length === 1) return initials[0][0].toUpperCase();
    return (initials[0][0] + initials[1][0]).toUpperCase();
  };

  const handleLogout = () => {
    //@ts-ignore
    dispatch(resetOrderList());
    //@ts-ignore
    dispatch(resetProduct());
    dispatch(setCategoryFilter(null));
    dispatch(setBrandsChecked(null));
    dispatch(logout());
  };

  const handleNavigation = (screen: string, random?: any) => {
    navigation.navigate(screen, { random });
  };

  const getResetEmail = async () => {
    const config = {
      accessToken: session?.user?.accessToken,
    };

    //@ts-ignore
    await dispatch(getResetPasswordEmail({ emailRouteIdentifier: false, config }))
      .unwrap()
      .then((res: any) => {
        if (res.status == 1) {
          toast.show(`${t("toast.EmailResetPasswordLink")}.`, {
            type: "info",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green",
          });
        }
      })
      .catch(() => {
        toast.show(`${t("toast.SomethingWentWrongWithTheEmail")}.`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green",
        });
      });
  };

  const displayName = user?.name
    ? `${user.name}${user?.last_name ? ` ${user.last_name}` : ""}`
    : session?.user?.name || "User";

  const companyName = user?.companyName || "";
  const userEmail = user?.email || "";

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
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: headerHeight },
        ]}
      >
        <View style={styles.profileSection}>
          {/* Executive Light Profile Identity Card */}
          <TouchableOpacity
            activeOpacity={comeFromAdminPanel ? 1 : 0.88}
            disabled={comeFromAdminPanel}
            onPress={() =>
              handleNavigation("AccountDetails", {
                randomValue: Math.random(),
              })
            }
            style={styles.profileHeaderCard}
          >
            <View style={styles.cardAccentBar} />
            <View style={styles.profileHeaderInner}>
              <View style={styles.initialsCircle}>
                {avatarUri && !avatarError ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <Text style={styles.initialsText}>
                    {getUserInitials(displayName)}
                  </Text>
                )}
                <View style={styles.activeStatus} />
              </View>

              <View style={styles.profileTextContainer}>
                <Text style={styles.userName} numberOfLines={1}>
                  {displayName}
                </Text>
                {companyName ? (
                  <Text style={styles.userCompany} numberOfLines={1}>
                    {companyName}
                  </Text>
                ) : null}
                {userEmail ? (
                  <Text style={styles.userEmail} numberOfLines={1}>
                    {userEmail}
                  </Text>
                ) : null}
                {session?.user?.roleName ? (
                  <View style={styles.roleBadge}>
                    <View style={styles.roleDot} />
                    <Text style={styles.roleText}>
                      {session?.user?.roleName}
                    </Text>
                  </View>
                ) : null}
              </View>

              {!comeFromAdminPanel && (
                <View style={styles.profileEditPill}>
                  <ChevronRight color="#223794" />
                </View>
              )}
            </View>
          </TouchableOpacity>

          {/* Quick Actions */}
          {!comeFromAdminPanel && (
            <>
              <Text style={styles.sectionLabel}>
                {t("common.userDashboard.DASHBOARD")}
              </Text>
              <View style={styles.quickActionsRow}>
                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.quickActionTile}
                  onPress={() => handleNavigation("Dashboard")}
                >
                  <View
                    style={[
                      styles.quickActionIcon,
                      { backgroundColor: "#EEF2FF", borderColor: "#E0E7FF" },
                    ]}
                  >
                    <Svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#223794"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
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
                  <View
                    style={[
                      styles.quickActionIcon,
                      { backgroundColor: "#ECFDF5", borderColor: "#D1FAE5" },
                    ]}
                  >
                    <Svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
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
                  onPress={() =>
                    handleNavigation("Orders", Math.random())
                  }
                >
                  <View
                    style={[
                      styles.quickActionIcon,
                      { backgroundColor: "#FFFBEB", borderColor: "#FEF3C7" },
                    ]}
                  >
                    <Svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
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
            </>
          )}

          {/* Preferences & Info */}
          <Text style={styles.sectionLabel}>
            {t("common.navbar.dropdown.settings")}
          </Text>
          <View style={styles.menuCard}>
            {!comeFromAdminPanel && (
              <>
                <Pressable
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed,
                  ]}
                  onPress={() => getResetEmail()}
                >
                  <View style={styles.menuItemLeft}>
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: "#EEF2FF" },
                      ]}
                    >
                      <Svg
                        width={17}
                        height={17}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#223794"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </Svg>
                    </View>
                    <Text style={styles.menuItemText} numberOfLines={1}>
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
                pressed && styles.menuItemPressed,
              ]}
              onPress={() => setLanguageModalVisible(true)}
            >
              <View style={styles.menuItemLeft}>
                <View
                  style={[styles.menuIconBox, { backgroundColor: "#F0F9FF" }]}
                >
                  <Svg
                    width={17}
                    height={17}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Circle cx="12" cy="12" r="10" />
                    <Path d="M2 12h20" />
                    <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText} numberOfLines={1}>
                  {t("common.userDashboard.TRANSLATE")}
                </Text>
              </View>
              <ChevronRight />
            </Pressable>
            <View style={styles.menuSeparator} />

            <Pressable
              style={({ pressed }) => [
                styles.menuItem,
                pressed && styles.menuItemPressed,
              ]}
              onPress={() => handleNavigation("Impressum", Math.random())}
            >
              <View style={styles.menuItemLeft}>
                <View
                  style={[styles.menuIconBox, { backgroundColor: "#F5F3FF" }]}
                >
                  <Svg
                    width={17}
                    height={17}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6D28D9"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <Path d="M14 2v6h6" />
                    <Path d="M16 13H8M16 17H8M10 9H8" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText} numberOfLines={1}>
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
                    pressed && styles.menuItemPressed,
                  ]}
                  onPress={() => {
                    AsyncStorage.setItem("setToolTip", "true");
                    redirectToPlayStore();
                  }}
                >
                  <View style={styles.menuItemLeft}>
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: "#ECFDF5" },
                      ]}
                    >
                      <Svg
                        width={17}
                        height={17}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <Path d="M7 10l5 5 5-5" />
                        <Path d="M12 15V3" />
                      </Svg>
                    </View>
                    <Text style={styles.menuItemText} numberOfLines={1}>
                      {t("common.navbar.updateNow")}
                    </Text>
                    <Badge
                      status={
                        versionUpdateType?.settingSlug === "minor-update"
                          ? "warning"
                          : "error"
                      }
                      containerStyle={{ marginLeft: 6 }}
                    />
                  </View>
                  <ChevronRight />
                </Pressable>
              </>
            )}
          </View>

          {/* Session Actions */}
          <Text style={styles.sectionLabel}>
            {t("common.userDashboard.ACCOUNT_DETAILS")}
          </Text>
          <View style={styles.menuCard}>
            <Pressable
              style={({ pressed }) => [
                styles.menuItem,
                pressed && styles.menuItemPressed,
              ]}
              onPress={() => {
                dispatch(setComeFromAdminPanel(false));
                handleLogout();
              }}
            >
              <View style={styles.menuItemLeft}>
                <View
                  style={[styles.menuIconBox, { backgroundColor: "#F1F5F9" }]}
                >
                  <Svg
                    width={17}
                    height={17}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <Path d="M16 17l5-5-5-5" />
                    <Path d="M21 12H9" />
                  </Svg>
                </View>
                <Text style={styles.menuItemText} numberOfLines={1}>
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
                    pressed && styles.menuItemDangerPressed,
                  ]}
                  onPress={() =>
                    handleNavigation("AccountDelete", Math.random())
                  }
                >
                  <View style={styles.menuItemLeft}>
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: "#FEF2F2" },
                      ]}
                    >
                      <Svg
                        width={17}
                        height={17}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <Path d="M3 6h18" />
                        <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </Svg>
                    </View>
                    <Text
                      style={[styles.menuItemText, { color: "#DC2626" }]}
                      numberOfLines={1}
                    >
                      {t("AccountDeletion.AccountDeletionUpperCase")}
                    </Text>
                  </View>
                  <ChevronRight color="#FCA5A5" />
                </Pressable>
              </>
            )}
          </View>

          <Text style={styles.footerBrandText}>
            Bazaar Worldwide Food GmbH
          </Text>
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
    try {
      const response = await ApiService.get(`/user/${id}`, {}, config);
      const rawText = await response?.text();
      if (!rawText || !rawText.trim()) return null;
      const resData = JSON.parse(rawText);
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
    } catch {
      return null;
    }
  }
  return null;
}
