import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Image,
  LayoutChangeEvent,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Badge } from "react-native-elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import Tooltip from "react-native-walkthrough-tooltip";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { COLOURS } from "../../Util/Color";
import styles from "./index";

const HIDDEN_ROUTES = [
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
  "WishListScreen",
];

const getTabIconSource = (routeName: string, isAdminSide: boolean) => {
  if (isAdminSide) return undefined;
  switch (routeName) {
    case "ProductAdmin":
      return require("../../assets/images/product.png");
    case "OrderAdmin":
      return require("../../assets/images/order.png");
    case "DashboardAdmin":
      return require("../../assets/images/dashboard.png");
    case "BackTo":
      return require("../../assets/images/backTo.png");
    case "UserAdmin":
      return require("../../assets/images/User.png");
    default:
      return undefined;
  }
};

const TabVectorIcon = ({
  routeName,
  isFocused,
  size,
}: {
  routeName: string;
  isFocused: boolean;
  size: number;
}) => {
  const stroke = isFocused ? COLOURS.blue : "#64748B";
  const fill = isFocused ? "rgba(34, 55, 148, 0.14)" : "none";

  switch (routeName) {
    case "Home":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z"
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "ShoppingWithFilterDrawer":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 8h14l1 12.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20.5L5 8z"
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "Contact":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "Profile":
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx={12}
            cy={8}
            r={4}
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
          />
          <Path
            d="M4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.1 : 1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
    default:
      return null;
  }
};

const AnimatedTabItem = ({
  route,
  label,
  options,
  isFocused,
  onPress,
  onLongPress,
  iconSource,
  isTablet,
  showUpdateBadge,
  showTooltip,
  tooltipVisible,
  onCloseTooltip,
  tooltipText,
  badgeStatus,
}: any) => {
  const focusAnim = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const prevFocusedRef = useRef(isFocused);
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    Animated.spring(focusAnim, {
      toValue: isFocused ? 1 : 0,
      friction: 7,
      tension: 140,
      useNativeDriver: useNative,
    }).start();

    if (isFocused && !prevFocusedRef.current) {
      rippleAnim.setValue(0);
      Animated.timing(rippleAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: useNative,
      }).start();
    }
    prevFocusedRef.current = isFocused;
  }, [isFocused, focusAnim, rippleAnim, useNative]);

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.9,
      friction: 8,
      tension: 200,
      useNativeDriver: useNative,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      friction: 6,
      tension: 150,
      useNativeDriver: useNative,
    }).start();
  };

  const iconScale = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const iconTranslateY = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -2],
  });

  const labelTranslateY = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -0.5],
  });

  const haloScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 1.45],
  });

  const haloOpacity = rippleAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.45, 0],
  });

  const vectorIcon = (
    <TabVectorIcon
      routeName={route.name}
      isFocused={isFocused}
      size={isTablet ? 22 : 20}
    />
  );

  const iconContent = (
    <Animated.View
      style={[
        styles.tabContentWrap,
        { transform: [{ scale: pressAnim }] },
      ]}
    >
      <View style={styles.iconPill}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.haloRing,
            {
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />
        <Animated.View
          style={{
            transform: [{ scale: iconScale }, { translateY: iconTranslateY }],
          }}
        >
          {iconSource ? (
            <Image
              source={iconSource}
              style={[
                styles.icon,
                { tintColor: isFocused ? COLOURS.blue : "#94A3B8" },
              ]}
            />
          ) : (
            vectorIcon
          )}
        </Animated.View>
        {showUpdateBadge && (
          <Badge
            status={badgeStatus}
            containerStyle={styles.updateBadgePos}
          />
        )}
      </View>
      <Animated.Text
        style={[
          styles.labelText,
          {
            color: isFocused ? COLOURS.blue : "#64748B",
            fontSize: isTablet ? 12.5 : 11,
            fontWeight: isFocused ? "700" : "500",
            transform: [{ translateY: labelTranslateY }],
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
    </Animated.View>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      testID={options.tabBarTestID}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.tabItem}
    >
      {showTooltip ? (
        <Tooltip
          isVisible={tooltipVisible}
          content={<Text style={{ color: "#545353" }}>{tooltipText}!</Text>}
          placement="top"
          onClose={onCloseTooltip}
        >
          {iconContent}
        </Tooltip>
      ) : (
        iconContent
      )}
    </Pressable>
  );
};

const BottomTabBar = ({
  state,
  descriptors,
  navigation,
  isAdminSide,
  tooltipVisible,
  setTooltipVisible,
}: any) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { needUpdateVersion, versionUpdateType }: any = useSelector(
    (state: RootState) => state?.version,
  );
  const [toolTipState, setToolTipState] = useState<any>(true);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { width: liveWidth } = useWindowDimensions();
  const isTablet = liveWidth >= 600;
  const [tabBarWidth, setTabBarWidth] = useState(0);
  const sliderX = useRef(new Animated.Value(0)).current;
  const hasMeasuredRef = useRef(false);
  const useNative = Platform.OS !== "web";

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

  const visibleRoutes = useMemo(
    () =>
      state.routes.filter((route: any) => !HIDDEN_ROUTES.includes(route.name)),
    [state.routes],
  );

  const activeRouteKey = state.routes[state.index]?.key;
  const activeVisibleIndex = useMemo(
    () => visibleRoutes.findIndex((r: any) => r.key === activeRouteKey),
    [visibleRoutes, activeRouteKey],
  );

  const slotWidth =
    tabBarWidth > 0 && visibleRoutes.length > 0
      ? tabBarWidth / visibleRoutes.length
      : 0;

  useEffect(() => {
    if (slotWidth <= 0 || activeVisibleIndex < 0) return;
    const targetX = activeVisibleIndex * slotWidth;
    if (!hasMeasuredRef.current) {
      sliderX.setValue(targetX);
      hasMeasuredRef.current = true;
      return;
    }
    Animated.spring(sliderX, {
      toValue: targetX,
      friction: 9,
      tension: 135,
      useNativeDriver: useNative,
    }).start();
  }, [activeVisibleIndex, slotWidth, sliderX, useNative]);

  const handleBarLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== tabBarWidth) {
      setTabBarWidth(nextWidth);
    }
  };

  const badgeStatus =
    versionUpdateType?.settingSlug === "minor-update" ? "warning" : "error";

  const isStandalonePwa =
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    (Boolean((window.navigator as any)?.standalone) ||
      window.matchMedia?.("(display-mode: standalone)")?.matches);
  const bottomPadding =
    Platform.OS === "web" && !isStandalonePwa
      ? 4
      : Math.max(insets.bottom, 2);

  return (
    <View
      style={[
        styles.tabBarContainer,
        { paddingBottom: bottomPadding },
      ]}
    >
      <View style={styles.tabBar} onLayout={handleBarLayout}>
        {slotWidth > 0 && activeVisibleIndex >= 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingSlot,
              {
                width: slotWidth,
                transform: [{ translateX: sliderX }],
              },
            ]}
          >
            <View style={styles.slidingTopIndicator} />
            <View style={styles.slidingPillBackdrop} />
          </Animated.View>
        )}

        {visibleRoutes.map((route: any) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const routeIndex = state.routes.findIndex(
            (r: any) => r.key === route.key,
          );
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

          const iconSource = getTabIconSource(route.name, isAdminSide);
          const showTooltip = Boolean(
            (route.name === "Profile" || route.name === "SettingUpdate") &&
              needUpdateVersion &&
              toolTipState &&
              session?.user?.accessToken,
          );
          const showUpdateBadge = Boolean(
            (route.name === "Profile" && needUpdateVersion) || showTooltip,
          );

          return (
            <AnimatedTabItem
              key={route.key}
              route={route}
              label={label}
              options={options}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
              iconSource={iconSource}
              isTablet={isTablet}
              showUpdateBadge={showUpdateBadge}
              showTooltip={showTooltip}
              tooltipVisible={tooltipVisible}
              tooltipText={t("common.latestVersionMsg")}
              badgeStatus={badgeStatus}
              onCloseTooltip={() => {
                setTooltipVisible(false);
                AsyncStorage.setItem("setToolTip", JSON.stringify(false));
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

export default BottomTabBar;
