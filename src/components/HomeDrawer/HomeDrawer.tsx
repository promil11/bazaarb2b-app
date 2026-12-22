import { IMAGE_BASE_URL } from "@envModule";
import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/core";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useDispatch, useSelector } from "react-redux";
import { getUsersDetails } from "../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { resolveUserImageUrl } from "../../Util/resolveUserImageUrl";
import AccountDrawerIcon from "../Icons/AccountDrawer/AccountDrawer.tsx";
import AddressDrawerIcon from "../Icons/AddressDrawer/AddressDrawer.tsx";
import CrossIcon from "../Icons/Cross/CrossIcon.tsx";
import DashBoardIcon from "../Icons/DashBoard/DashBoardIcon.tsx";
import OrderIcon from "../Icons/Order/Order.tsx";
import ProductIcon from "../Icons/Product/ProductIcon.tsx";
import TranslateIcon from "../Icons/Translate/Translate.tsx";
import LanguagePickerModal from "../LanguagePickerModal/LanguagePickerModal.tsx";
import styles from "./index.ts";

const ChevronRightIcon = ({ active = false }: { active?: boolean }) => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18L15 12L9 6"
      stroke={active ? "#223794" : "#94A3B8"}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const HomeDrawer = (props: any) => {
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const reduxUser: any = useSelector((state: RootState) => state?.user?.user);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Get the active route from the navigation state
  const activeRoute = props.state?.routeNames[props.state?.index] ?? "";

  const isAuthenticated = Boolean(
    session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken,
  );

  useEffect(() => {
    const userId = session?.userDetails?.userId;
    if (isAuthenticated && userId && !reduxUser?.userImage) {
      dispatch(
        getUsersDetails({
          config: { accessToken: session?.user?.accessToken },
          userId,
        }),
      );
    }
  }, [isAuthenticated, session?.user?.accessToken, session?.userDetails?.userId, reduxUser?.userImage, dispatch]);

  const avatarUri = resolveUserImageUrl(
    reduxUser?.userImage || session?.userDetails?.userImage,
    IMAGE_BASE_URL,
  );

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUri]);
  const canShowCustomerMenu =
    isAuthenticated &&
    session?.user?.role !== 1 &&
    session?.user?.role !== 2 &&
    session?.user?.role !== 3 &&
    session?.user?.role !== 5;

  const handleNavigation = (screen: string, random?: any) => {
    props.navigation.navigate(screen, {
      screen: "Home",
      random: random,
    });
  };

  const displayName = session?.userDetails?.firstName
    ? `${session.userDetails.firstName} ${session.userDetails.lastName || ""}`.trim()
    : session?.user?.name || t("common.user");

  const avatarInitial = session?.userDetails?.firstName
    ? session.userDetails.firstName.charAt(0).toUpperCase()
    : session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : "U";

  const roleLabel = session?.user?.roleName || "Kunde";

  const menuItems = [
    {
      key: "Dashboard",
      route: "Dashboard",
      label: t("common.userDashboard.DASHBOARD"),
      icon: <DashBoardIcon />,
      onPress: () => handleNavigation("Dashboard"),
    },
    {
      key: "Orders",
      route: "Orders",
      label: t("common.userDashboard.ORDERS"),
      icon: <OrderIcon />,
      onPress: () => handleNavigation("Orders", { random: Math.random() }),
    },
    {
      key: "Addresses",
      route: "Addresses",
      label: t("common.userDashboard.ADDRESSES"),
      icon: <AddressDrawerIcon />,
      onPress: () => handleNavigation("Addresses"),
    },
    {
      key: "AccountDetails",
      route: "AccountDetails",
      label: t("common.userDashboard.ACCOUNT_DETAILS"),
      icon: <AccountDrawerIcon />,
      onPress: () => handleNavigation("AccountDetails", { randomValue: Math.random() }),
    },
    {
      key: "RequestProduct",
      route: "RequestProduct",
      label: t("common.userDashboard.PRODUCT_REQUEST"),
      icon: <ProductIcon />,
      onPress: () => handleNavigation("RequestProduct"),
    },
    {
      key: "LanguageSelectionScreen",
      route: "LanguageSelectionScreen",
      label: t("common.userDashboard.TRANSLATE"),
      icon: <TranslateIcon />,
      onPress: () => setLanguageModalVisible(true),
    },
  ];

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.drawerInner}>
        <View style={styles.drawerHeaderBar}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              props.navigation.closeDrawer?.();
              navigation.navigate("Home");
            }}
            style={styles.logoFrame}
          >
            <Image
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <Pressable
            onPress={() => props.navigation.closeDrawer()}
            style={({ pressed }) => [
              styles.buttonCross,
              pressed ? styles.pressedStyleCross : null,
            ]}
          >
            <View style={styles.crossScale}>
              <CrossIcon />
            </View>
          </Pressable>
        </View>

        {isAuthenticated && (
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.userInfoCard}
          >
            <View style={styles.avatarCircle}>
              {avatarUri && !avatarError ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <Text style={styles.avatarText}>{avatarInitial}</Text>
              )}
            </View>
            <View style={styles.userInfoTextContainer}>
              <Text style={styles.userNameText} numberOfLines={1}>
                {displayName}
              </Text>
              <View style={styles.userRoleBadge}>
                <Text style={styles.userRoleText} numberOfLines={1}>
                  {roleLabel}
                </Text>
              </View>
            </View>
          </LinearGradient>
        )}

        {canShowCustomerMenu ? (
          <View style={styles.menuSectionCard}>
            {menuItems.map((item, idx) => {
              const isActive = activeRoute === item.route;
              const isLast = idx === menuItems.length - 1;
              return (
                <Pressable
                  key={item.key}
                  style={({ pressed }) => [
                    styles.drawerItem,
                    isActive && styles.activeDrawerItem,
                    !isLast && styles.drawerItemBorder,
                    pressed ? styles.pressedStyleItem : null,
                  ]}
                  onPress={item.onPress}
                >
                  <View style={styles.drawerItemLeft}>
                    <View
                      style={[
                        styles.drawerIconBadge,
                        isActive && styles.activeIconBadge,
                      ]}
                    >
                      {item.icon}
                    </View>
                    <Text
                      style={[
                        styles.drawerItemLabel,
                        isActive && styles.activeDrawerLabel,
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </View>
                  <ChevronRightIcon active={isActive} />
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.guestSection}>
            <View style={styles.emptyStateContainer}>
              <LinearGradient
                colors={["#1E2F8A", "#223794", "#3B5BDB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.guestIllustrationCircle}
              >
                <Image
                  source={require("../../assets/images/homeDrawer.png")}
                  style={styles.placeholderImage}
                  resizeMode="contain"
                />
              </LinearGradient>
              <Text style={styles.emptyStateTitle}>
                {t("loginPage.loginMsg")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.loginButton}
                onPress={() => props.navigation.navigate("Login")}
              >
                <Text style={styles.loginButtonText}>
                  {t("loginPage.LogIn")}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.guestLanguageCard}>
              <Pressable
                style={({ pressed }) => [
                  styles.drawerItem,
                  pressed ? styles.pressedStyleItem : null,
                ]}
                onPress={() => setLanguageModalVisible(true)}
              >
                <View style={styles.drawerItemLeft}>
                  <View style={styles.drawerIconBadge}>
                    <TranslateIcon />
                  </View>
                  <Text style={styles.drawerItemLabel} numberOfLines={1}>
                    {t("common.userDashboard.TRANSLATE")}
                  </Text>
                </View>
                <ChevronRightIcon />
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <LanguagePickerModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
      />
    </DrawerContentScrollView>
  );
};

export default HomeDrawer;
