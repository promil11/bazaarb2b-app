import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Platform, Text, TouchableOpacity, View } from "react-native";
import { Badge } from "react-native-elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Tooltip from "react-native-walkthrough-tooltip";
import { useSelector } from "react-redux";
import { windowWidth } from "../../constants/common.constants";
import { RootState } from "../../redux/store";
import { COLOURS } from "../../Util/Color";
import styles from "./index";

const BottomTabBar = ({ state, descriptors, navigation, isAdminSide, tooltipVisible, setTooltipVisible, }: any) => {
  const { t } = useTranslation();
  const { needUpdateVersion, versionUpdateType }: any = useSelector((state: RootState) => state?.version);
  const [toolTipState, setToolTipState] = useState<any>(true)
  const session = useSelector((state: RootState) => state?.auth?.session);
  const insets = useSafeAreaInsets();
  const isTablet = windowWidth >= 600
  useEffect(() => {
    const fetchLanguage = async () => {
      const toolTip: any = await AsyncStorage.getItem("setToolTip");
      if (toolTip !== null) {
        try {
          setToolTipState(JSON.parse(toolTip));
        } catch {
          setToolTipState(toolTip);
        }
      }
    };
    fetchLanguage();
  }, []);


  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {state.routes
          .filter(
            (route: any) =>
              ![
                "CartScreen",
                "Addresses",
                "Orders",
                "AccountDetails",
                "ProductDetails",
                "Dashboard",
                "ResetPassword",
                "OrderView",
                "OrderDetail",
                "OrderDetailBarCode",
                "OrderDetailLocalInvoice",
                "LanguageSelectionScreen",
                "notification",
                "UserCreate",
                "ExpiryRulesAdmin",
                "OrderCreate",
                "ProductCreate",
                "CreateExpiryRules",
                "Impressum",
                "WishListScreen"
              ].includes(route.name)
          )
          .map((route: any) => {
            const { options } = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                  ? options.title
                  : route.name;

            const routeIndex = state.routes.findIndex((r: any) => r.key === route.key);
            const isFocused = state.index === routeIndex;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const onLongPress = () => {
              navigation.emit({
                type: "tabLongPress",
                target: route.key,
              });
            };

            let iconSource;
            if (!isAdminSide) {
              if (route.name === "Home") {
                iconSource = require("../../assets/images/Home.png");
              } else if (route.name === "ShoppingWithFilterDrawer") {
                iconSource = require("../../assets/images/Shop.png");
              } else if (route.name === "Contact") {
                iconSource = require("../../assets/images/Contact.png");
              } else if (route.name === "Profile") {
                iconSource = require("../../assets/images/User.png");
              } else if (route.name === "UserAdmin") {
                iconSource = require("../../assets/images/User.png");
              } else if (route.name === "ProductAdmin") {
                iconSource = require("../../assets/images/product.png");
              } else if (route.name === "OrderAdmin") {
                iconSource = require("../../assets/images/order.png");
              } else if (route.name === "DashboardAdmin") {
                iconSource = require("../../assets/images/dashboard.png");
              } else if (route.name === "BackTo") {
                iconSource = require("../../assets/images/backTo.png");
              }
            }

            return (
              <TouchableOpacity
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                testID={options.tabBarTestID}
                onPress={onPress}
                onLongPress={onLongPress}
                style={[styles.tabItem, isFocused ? styles.activeTab : null]}
              >
                {isFocused && <View style={styles.activeIndicator} />}
                {(route.name === "Profile" || route.name === "SettingUpdate") && needUpdateVersion && toolTipState && session?.user?.accessToken ? (
                  <Tooltip
                    isVisible={tooltipVisible}
                    content={<Text style={{ color: "#545353" }}>{t("common.latestVersionMsg")}!</Text>}
                    placement="top"
                    onClose={() => {
                      setTooltipVisible(false)
                      AsyncStorage.setItem("setToolTip", JSON.stringify(false))
                    }
                    }
                  >
                    <View style={{ alignItems: "center" }}>
                      <Image
                        source={iconSource}
                        style={[
                          styles.icon,
                          {
                            tintColor: isFocused ? COLOURS.blue : "#94A3B8",
                            transform: [{ scale: isFocused ? 1.1 : 1.0 }],
                          },
                        ]}
                      />
                      <Badge
                        status={
                          versionUpdateType?.settingSlug === "minor-update"
                            ? "warning"
                            : "error"
                        }
                        containerStyle={{
                          position: "absolute",
                          top: -7,
                          right: 0,
                        }}
                      />
                      <Text
                        style={{
                          color: isFocused ? COLOURS.blue : "#64748B",
                          fontSize: isTablet ? 14 : 12,
                          fontWeight: isFocused ? "600" : "500",
                          marginTop: 4,
                        }}
                      >
                        {label}
                      </Text>
                    </View>

                  </Tooltip>
                ) : (
                  <View style={{ alignItems: "center" }}>
                    <View>
                      <Image
                        source={iconSource}
                        style={[
                          styles.icon,
                          {
                            tintColor: isFocused ? COLOURS.blue : "#94A3B8",
                            transform: [{ scale: isFocused ? 1.1 : 1.0 }],
                          },
                        ]}
                      />
                      {route.name === "Profile" && needUpdateVersion && <Badge
                        status={
                          versionUpdateType?.settingSlug === "minor-update"
                            ? "warning"
                            : "error"
                        }
                        containerStyle={{
                          position: "absolute",
                          top: -7,
                          right: -7,
                        }}
                      />}
                    </View>
                    <Text
                      style={{
                        color: isFocused ? COLOURS.blue : "#64748B",
                        fontSize: isTablet ? 14 : 12,
                        fontWeight: isFocused ? "600" : "500",
                        marginTop: 4,
                      }}
                    >
                      {label}
                    </Text>
                  </View>)}
              </TouchableOpacity>
            );
          })}
      </View>
    </View>
  );
};

export default BottomTabBar;

