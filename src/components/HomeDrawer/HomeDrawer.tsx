import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/core";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Pressable, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import AccountDrawerIcon from "../Icons/AccountDrawer/AccountDrawer.tsx";
import AddressDrawerIcon from "../Icons/AddressDrawer/AddressDrawer.tsx";
import CrossIcon from "../Icons/Cross/CrossIcon.tsx";
import DashBoardIcon from "../Icons/DashBoard/DashBoardIcon.tsx";
import LanguagePickerModal from "../LanguagePickerModal/LanguagePickerModal.tsx";
import OrderIcon from "../Icons/Order/Order.tsx";
import TranslateIcon from "../Icons/Translate/Translate.tsx";
import ProductIcon from "../Icons/Product/ProductIcon.tsx";
import styles from "./index.ts";


const HomeDrawer = (props: any) => {
  const { t } = useTranslation();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);

  // Get the active route from the navigation state
  const activeRoute = props.state?.routeNames[props.state?.index] ?? "";

  const handleNavigation = (screen: string, random?: any) => {
    props.navigation.navigate(screen, {
      screen: "Home",
      random: random
    });

  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={{top: 0}}>
        <View style={styles.closeIconContainer}>
          <Pressable onPress={() => props.navigation.closeDrawer()}  style={({ pressed }) => [
            styles.buttonCross,
            pressed ? styles.pressedStyleCross : null,
          ]}>
          <View style={styles.iconWrapper}>
            <CrossIcon />
          </View>
          </Pressable>
        </View>
        <View style={styles.logoContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Home")}
          >
            <Image
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.logo}
            />
          </TouchableOpacity>
        </View>
        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && (
            <View style={styles.userInfoCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {session?.userDetails?.firstName
                    ? session.userDetails.firstName.charAt(0).toUpperCase()
                    : session?.user?.name
                    ? session.user.name.charAt(0).toUpperCase()
                    : "U"}
                </Text>
              </View>
              <View style={styles.userInfoTextContainer}>
                <Text style={styles.userNameText}>
                  {session?.userDetails?.firstName
                    ? `${session.userDetails.firstName} ${session.userDetails.lastName || ""}`.trim()
                    : session?.user?.name || t("common.user")}
                </Text>
                <Text style={styles.userRoleBadge}>
                  {session?.user?.roleName || "Kunde"}
                </Text>
              </View>
            </View>
          )}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken &&
          (session?.user?.role !== 1 && session?.user?.role !== 2 && session?.user?.role !== 3 && session?.user?.role !== 5) ? (
          <View style={{ marginTop: 8 }}>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "Dashboard" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => handleNavigation("Dashboard")}
            >
              <DashBoardIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "Dashboard" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.DASHBOARD")}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "Orders" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => { handleNavigation("Orders", { random: Math.random() }) }}
            >
              <OrderIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "Orders" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.ORDERS")}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "Addresses" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => handleNavigation("Addresses")}
            >
              <AddressDrawerIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "Addresses" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.ADDRESSES")}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "AccountDetails" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => handleNavigation("AccountDetails", {randomValue: Math.random()})}
            >
              <AccountDrawerIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "AccountDetails" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.ACCOUNT_DETAILS")}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "RequestProduct" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => handleNavigation("RequestProduct")}
            >
              <ProductIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "RequestProduct" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.PRODUCT_REQUEST")}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.drawerItem,
                activeRoute === "LanguageSelectionScreen" && styles.activeDrawerItem,
                pressed ? styles.pressedStyleItem : null,
              ]}
              onPress={() => setLanguageModalVisible(true)}
            >
              <TranslateIcon />
              <Text
                style={[
                  styles.drawerItemLabel,
                  activeRoute === "LanguageSelectionScreen" && styles.activeDrawerLabel,
                ]}
              >
                {t("common.userDashboard.TRANSLATE")}
              </Text>
            </Pressable>
          </View>
        )  : (
          <View style={styles.emptyStateContainer}>
            <View>
              <Image
                source={require("../../assets/images/homeDrawer.png")}
                style={styles.placeholderImage}
              />
              <Image
                source={require("../../assets/images/LoginBack.png")}
                style={styles.placeholderImageBack}
              />
            </View>
            <Text style={styles.emptyStateTitle}>
              {t("loginPage.loginMsg")}
            </Text>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => props.navigation.navigate("Login")}
            >
              <Text style={styles.loginButtonText}>{t("loginPage.LogIn")}</Text>
            </TouchableOpacity>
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
