import AsyncStorage from "@react-native-async-storage/async-storage";
import CheckBox from "@react-native-community/checkbox";
import { DrawerActions } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { COLOURS } from "../../Util/Color.ts";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { baseDecryptIt, baseEncryptIt } from "../../Util/Utilities.tsx";
import { getBrandsFilterList } from "../../redux/slices/brand/brandSlice.tsx";
import { getParentCategoryListing } from "../../redux/slices/category/categorySlice.tsx";
import {
  getProductList,
  resetFilters,
  resetProduct,
  setBrandsChecked,
  setCategoryFilter,
  setExpiredDiscountedChecked,
  setHalalChecked,
  setNewProductChecked,
  setPage,
  setProductsOnSaleChecked,
} from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import CategoryName from "../CategoryName/CategoryName.tsx";
import styles from "./index.ts";

type FilterTabKey =
  | "categories"
  | "onSale"
  | "halal"
  | "expired"
  | "newProducts"
  | "brands";

const BackArrowSvg = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M12 19L5 12L12 5"
      stroke="#0F172A"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ResetSvg = ({ color = "#223794" }: { color?: string }) => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 12a9 9 0 1 0 3-6.7L3 8"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 3v5h5"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SearchSvg = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Circle
      cx={11}
      cy={11}
      r={7}
      stroke="#64748B"
      strokeWidth={2}
    />
    <Path
      d="M20 20L16.2 16.2"
      stroke="#64748B"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const CheckSvg = ({ color = "#FFFFFF" }: { color?: string }) => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SidebarTabIcon = ({
  tabKey,
  isSelected,
}: {
  tabKey: FilterTabKey;
  isSelected: boolean;
}) => {
  const color = isSelected ? "#223794" : "#64748B";
  switch (tabKey) {
    case "categories":
      return (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Rect x={3} y={3} width={8} height={8} rx={2} stroke={color} strokeWidth={2} />
          <Rect x={13} y={3} width={8} height={8} rx={2} stroke={color} strokeWidth={2} />
          <Rect x={3} y={13} width={8} height={8} rx={2} stroke={color} strokeWidth={2} />
          <Rect x={13} y={13} width={8} height={8} rx={2} stroke={color} strokeWidth={2} />
        </Svg>
      );
    case "onSale":
      return (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={7} cy={7} r={1.5} fill={color} />
        </Svg>
      );
    case "halal":
      return (
        <FastImage
          source={require("../../assets/images/halal.png")}
          style={styles.halalMiniIcon}
          resizeMode="contain"
        />
      );
    case "expired":
      return (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
          <Path
            d="M12 7v5l3 2"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "newProducts":
      return (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "brands":
      return (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={9} r={6} stroke={color} strokeWidth={2} />
          <Path
            d="M8.5 14.5L7 21l5-2.5L17 21l-1.5-6.5"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
};

const AnimatedFilterSidebarTab = ({
  tabKey,
  label,
  isSelected,
  hasActiveFilter,
  activeCount,
  onPress,
}: {
  tabKey: FilterTabKey;
  label: string;
  isSelected: boolean;
  hasActiveFilter: boolean;
  activeCount?: number;
  onPress: () => void;
}) => {
  const selectAnim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    Animated.spring(selectAnim, {
      toValue: isSelected ? 1 : 0,
      friction: 8,
      tension: 140,
      useNativeDriver: useNative,
    }).start();
  }, [isSelected, selectAnim, useNative]);

  const accentScaleY = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 1],
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(pressAnim, {
          toValue: 0.96,
          friction: 8,
          tension: 200,
          useNativeDriver: useNative,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(pressAnim, {
          toValue: 1,
          friction: 7,
          tension: 150,
          useNativeDriver: useNative,
        }).start();
      }}
    >
      <Animated.View
        style={[
          styles.item,
          isSelected && styles.activeItem,
          { transform: [{ scale: pressAnim }] },
        ]}
      >
        <Animated.View
          style={[
            styles.activeAccentBar,
            {
              opacity: selectAnim,
              transform: [{ scaleY: accentScaleY }],
            },
          ]}
        />
        <View style={styles.tabContentCol}>
          <View style={styles.tabTopRow}>
            <View
              style={[
                styles.tabIconBox,
                !isSelected && styles.tabIconBoxInactive,
              ]}
            >
              <SidebarTabIcon tabKey={tabKey} isSelected={isSelected} />
            </View>
            {activeCount && activeCount > 0 ? (
              <View style={styles.tabCountPill}>
                <Text style={styles.tabCountPillText}>{activeCount}</Text>
              </View>
            ) : hasActiveFilter ? (
              <View style={styles.activeDot} />
            ) : null}
          </View>
          <View style={styles.tabLabelRow}>
            <Text
              style={[styles.itemText, isSelected && styles.activeItemText]}
              numberOfLines={2}
            >
              {label}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
};

const AnimatedToggleCard = ({
  checked,
  label,
  subtitle,
  badgeBg,
  icon,
  onToggle,
}: {
  checked: boolean;
  label: string;
  subtitle: string;
  badgeBg: string;
  icon: React.ReactNode;
  onToggle: (nextVal: boolean) => void;
}) => {
  const switchAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    Animated.spring(switchAnim, {
      toValue: checked ? 1 : 0,
      friction: 8,
      tension: 150,
      useNativeDriver: false,
    }).start();
  }, [checked, switchAnim]);

  const thumbTranslateX = switchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const trackBg = switchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#CBD5E1", "#223794"],
  });

  return (
    <Pressable
      onPress={() => onToggle(!checked)}
      onPressIn={() => {
        Animated.spring(pressAnim, {
          toValue: 0.98,
          friction: 8,
          tension: 200,
          useNativeDriver: useNative,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(pressAnim, {
          toValue: 1,
          friction: 7,
          tension: 160,
          useNativeDriver: useNative,
        }).start();
      }}
    >
      <Animated.View
        style={[
          styles.toggleCard,
          checked && styles.toggleCardActive,
          { transform: [{ scale: pressAnim }] },
        ]}
      >
        <View style={styles.toggleCardLeft}>
          <View style={[styles.toggleIconBadge, { backgroundColor: badgeBg }]}>
            {icon}
          </View>
          <View style={styles.toggleTextCol}>
            <Text
              style={[styles.toggleTitle, checked && styles.toggleTitleActive]}
              numberOfLines={2}
            >
              {label}
            </Text>
          </View>
        </View>

        <Animated.View style={[styles.switchTrack, { backgroundColor: trackBg }]}>
          <Animated.View
            style={[
              styles.switchThumb,
              { transform: [{ translateX: thumbTranslateX }] },
            ]}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const FilterDrawer = ({ navigation }: any) => {
  const toast = useToast();
  const dispatch: AppDispatch = useDispatch();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const [clickedCategory, setClickedCategory] = useState("");
  const [selectedTab, setSelectedTab] = useState<FilterTabKey>("categories");
  const [drawerSearchQuery, setDrawerSearchQuery] = useState("");
  const [changeBrandValue, setChangeBrandValue] = useState(false);
  const [changeCategoryValue, setChangeCategoryValue] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { brandFilterList }: any = useSelector((state: RootState) => state?.brand);
  const { parentCategoryList }: any = useSelector(
    (state: RootState) => state?.category,
  );
  const {
    categoryFilter,
    brandsChecked,
    productsOnSaleChecked,
    productCount,
    seachedQuery,
    expiredDiscountedChecked,
    newProductChecked,
    halalChecked,
  } = useSelector((state: RootState) => state.product);
  const [selectedCountProduct, setSelectedCountProduct] = useState(productCount);
  const isDarkMode = scheme === "dark";
  const [currentLanguage, setCurrentLanguage] = useState("de");
  const { isLanguageSelected } = useSelector(
    (state: RootState) => state?.translate,
  );

  const panelAnim = useRef(new Animated.Value(1)).current;
  const applyScaleAnim = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const currentLang = await AsyncStorage.getItem("language");
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch {
            setCurrentLanguage(currentLang);
          }
        }
      } catch { }
    };
    fetchLanguage();
  }, [isLanguageSelected]);

  const [selectedBrands, setSelectedBrands] = useState(() => {
    if (Array.isArray(brandsChecked) && brandsChecked.length > 0) {
      return brandsChecked.map((str: any) => {
        const decryptedData = baseDecryptIt(str);
        //@ts-ignore
        const data = parseInt(decryptedData, 10);
        return isNaN(data) ? null : data;
      });
    } else if (typeof brandsChecked === "string" && brandsChecked.length > 0) {
      return brandsChecked.split("-").map((str: any) => {
        const decryptedData = baseDecryptIt(str);
        //@ts-ignore
        const data = parseInt(decryptedData, 10);
        return isNaN(data) ? null : data;
      });
    } else {
      return [];
    }
  });

  useEffect(() => {
    setSelectedCountProduct(productCount);
  }, [productCount]);

  useEffect(() => {
    fetchBrandList("");
    fetchCategoryList();
  }, []);

  useEffect(() => {
    if (Array.isArray(brandsChecked) && brandsChecked.length > 0) {
      setSelectedBrands(
        brandsChecked.map((str: any) => {
          const decryptedData = baseDecryptIt(str);
          //@ts-ignore
          const data = parseInt(decryptedData, 10);
          return isNaN(data) ? null : data;
        }),
      );
    } else if (typeof brandsChecked === "string" && brandsChecked.length > 0) {
      setSelectedBrands(
        brandsChecked.split("-").map((str: any) => {
          const decryptedData = baseDecryptIt(str);
          //@ts-ignore
          const data = parseInt(decryptedData, 10);
          return isNaN(data) ? null : data;
        }),
      );
    } else {
      setSelectedBrands([]);
    }
  }, [brandsChecked]);

  const sortedBrandFilterList = useMemo(() => {
    const normalized = drawerSearchQuery.trim().toLowerCase();
    return [...(brandFilterList || [])]
      .filter((item: any) =>
        normalized
          ? item?.brand?.name?.toLowerCase().includes(normalized)
          : true,
      )
      .sort((a, b) =>
        a.brand.name.toLowerCase().localeCompare(b.brand.name.toLowerCase()),
      );
  }, [brandFilterList, drawerSearchQuery]);

  const sortedCategoryFilterList = useMemo(() => {
    const normalized = drawerSearchQuery.trim().toLowerCase();
    return [...(parentCategoryList || [])]
      .filter((cat: any) => {
        if (Platform.OS === "ios" && cat?.name === "Vapes & Snus") {
          return false;
        }
        if (!normalized) return true;
        const parentMatch = cat?.name?.toLowerCase().includes(normalized);
        const childMatch = cat?.children?.some((child: any) =>
          child?.name?.toLowerCase().includes(normalized),
        );
        return parentMatch || childMatch;
      })
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  }, [parentCategoryList, drawerSearchQuery]);

  const fetchBrandList = async (category: any) => {
    const token = await getAccessToken();
    //@ts-ignore
    const config = { accessToken: JSON.parse(token) };
    try {
      //@ts-ignore
      dispatch(getBrandsFilterList({ config, category }));
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const fetchCategoryList = async () => {
    const token = await getAccessToken();
    //@ts-ignore
    const config = { accessToken: JSON.parse(token) };
    try {
      //@ts-ignore
      dispatch(getParentCategoryListing({ config }));
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const handleNavigation = useCallback(
    (tabKey: FilterTabKey) => {
      if (tabKey === selectedTab) return;
      setSelectedTab(tabKey);
      setDrawerSearchQuery("");
      panelAnim.setValue(0);
      Animated.spring(panelAnim, {
        toValue: 1,
        friction: 9,
        tension: 140,
        useNativeDriver: useNative,
      }).start();
    },
    [selectedTab, panelAnim, useNative],
  );

  useEffect(() => {
    fetchBrandList("");
    setClickedCategory("");
  }, [session]);

  const clearFilters = useCallback(
    (countVal: any) => {
      setSelectedCountProduct(countVal);
      setDrawerSearchQuery("");
      fetchBrandList("");
      dispatch(resetFilters());
      //@ts-ignore
      dispatch(resetProduct());
      setClickedCategory("");
    },
    [dispatch],
  );

  const handleProductsOnSaleChange = useCallback(
    (value: any) => {
      setChangeBrandValue(false);
      setChangeCategoryValue(false);
      dispatch(setHalalChecked(false));
      dispatch(setExpiredDiscountedChecked(false));
      dispatch(setNewProductChecked(false));
      dispatch(setProductsOnSaleChecked(value));
    },
    [dispatch],
  );

  const handleHalalProductsChange = useCallback(
    (value: any) => {
      setChangeBrandValue(false);
      setChangeCategoryValue(false);
      dispatch(setHalalChecked(value));
      dispatch(setExpiredDiscountedChecked(false));
      dispatch(setNewProductChecked(false));
      dispatch(setProductsOnSaleChecked(false));
    },
    [dispatch],
  );

  const handleExpiredDiscountedChange = useCallback(
    (value: any) => {
      setChangeBrandValue(false);
      setChangeCategoryValue(false);
      dispatch(setHalalChecked(false));
      dispatch(setNewProductChecked(false));
      dispatch(setProductsOnSaleChecked(false));
      dispatch(setExpiredDiscountedChecked(value));
    },
    [dispatch],
  );

  const handleNewProductChange = useCallback(
    (value: any) => {
      setChangeBrandValue(false);
      setChangeCategoryValue(false);
      dispatch(setHalalChecked(false));
      dispatch(setProductsOnSaleChecked(false));
      dispatch(setExpiredDiscountedChecked(false));
      dispatch(setNewProductChecked(value));
    },
    [dispatch],
  );

  const handleBrandChange = useCallback(
    (title: any) => {
      let updatedBrands;
      const brands = [];

      if (title == 0) {
        updatedBrands = [0];
        brands.push("0");
      } else {
        if (selectedBrands.includes(0)) {
          updatedBrands = selectedBrands.filter((brand: any) => brand != 0);
          const encrypt = updatedBrands.map((brand: any) => baseEncryptIt(brand));
          brands.push(encrypt.join("-"));
        } else {
          updatedBrands = selectedBrands.includes(title)
            ? selectedBrands.filter((brand) => brand != title)
            : [...selectedBrands, title];

          const encrypt = updatedBrands.map((brand: any) => baseEncryptIt(brand));
          brands.push(encrypt.join("-"));
        }
      }
      setChangeBrandValue(true);
      setSelectedBrands(updatedBrands);
      dispatch(setBrandsChecked(brands.join("-")));
    },
    [dispatch, selectedBrands],
  );

  const handleCategoryChange = useCallback(
    (category: any) => {
      category = category?.replace(/&/g, "-").replace(/\s+/g, "");
      fetchBrandList(category);
      setChangeCategoryValue(true);
      dispatch(setCategoryFilter(category));
    },
    [dispatch],
  );

  const fetchProducts = async () => {
    const config = { accessToken: session?.user?.accessToken };
    dispatch(setCategoryFilter(categoryFilter || ""));
    //@ts-ignore
    dispatch(resetProduct());
    dispatch(setPage(1));

    const requestData = {
      config,
      page: 1,
      q: seachedQuery || "",
      category: categoryFilter || "",
      shopPage: true,
      orderListBy: "availability",
      salesFilter: productsOnSaleChecked,
      halalFilter: halalChecked,
      expiryFilter: expiredDiscountedChecked,
      newProductFilter: newProductChecked,
      userId: session?.user?.userId,
      session: session,
      langParam: currentLanguage,
      ...(brandsChecked && { brands: brandsChecked }),
    };
    try {
      //@ts-ignore
      dispatch(getProductList(requestData));
    } catch { }
  };

  const renderBrandCard = ({
    checked,
    label,
    onToggle,
    keyValue,
  }: {
    checked: boolean;
    label: string;
    onToggle: (nextVal: boolean) => void;
    keyValue?: string | number;
  }) => {
    const checkboxTintColors = {
      true: COLOURS.blue,
      false: isDarkMode ? "#94A3B8" : "#CBD5E1",
    };
    return (
      <TouchableOpacity
        key={keyValue}
        activeOpacity={0.8}
        onPress={() => onToggle(!checked)}
        style={[styles.optionCardRow, checked && styles.optionCardRowActive]}
      >
        <CheckBox
          value={Boolean(checked)}
          onValueChange={(nextVal: boolean) => onToggle(nextVal)}
          tintColors={checkboxTintColors}
        />
        <Text
          style={[
            styles.checkboxLabel,
            checked && styles.checkboxLabelActive,
          ]}
          numberOfLines={2}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const validSelectedBrands = useMemo(
    () => selectedBrands.filter((id: any) => id !== null && id !== undefined),
    [selectedBrands],
  );

  const activeFilterCount =
    (categoryFilter ? 1 : 0) +
    (productsOnSaleChecked ? 1 : 0) +
    (halalChecked ? 1 : 0) +
    (expiredDiscountedChecked ? 1 : 0) +
    (newProductChecked ? 1 : 0) +
    validSelectedBrands.length;

  const renderContent = useMemo(() => {
    switch (selectedTab) {
      case "onSale":
        return (
          <View style={styles.rightListPad}>
            <AnimatedToggleCard
              checked={Boolean(productsOnSaleChecked)}
              label={t("landingPage.shoppingPage.sidebar.productOnSale")}
              subtitle="Browse promotional items with special B2B pricing"
              badgeBg="#FEF2F2"
              icon={
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"
                    stroke="#DC2626"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Circle cx={7} cy={7} r={1.5} fill="#DC2626" />
                </Svg>
              }
              onToggle={handleProductsOnSaleChange}
            />
          </View>
        );

      case "halal":
        return (
          <View style={styles.rightListPad}>
            <AnimatedToggleCard
              checked={Boolean(halalChecked)}
              label={t("landingPage.shoppingPage.sidebar.HalalProduct")}
              subtitle="Show verified Halal certified products only"
              badgeBg="#ECFDF5"
              icon={
                <FastImage
                  source={require("../../assets/images/halal.png")}
                  style={{ width: 22, height: 22 }}
                  resizeMode="contain"
                />
              }
              onToggle={handleHalalProductsChange}
            />
          </View>
        );

      case "newProducts":
        return (
          <View style={styles.rightListPad}>
            <AnimatedToggleCard
              checked={Boolean(newProductChecked)}
              label={t("landingPage.shoppingPage.sidebar.NewProducts")}
              subtitle="Discover the newest arrivals added to the catalog"
              badgeBg="#EEF2FF"
              icon={
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3z"
                    stroke="#223794"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </Svg>
              }
              onToggle={handleNewProductChange}
            />
          </View>
        );

      case "expired":
        return (
          <View style={styles.rightListPad}>
            <AnimatedToggleCard
              checked={Boolean(expiredDiscountedChecked)}
              label={t("landingPage.shoppingPage.sidebar.ExpiredDiscounted")}
              subtitle="Short-dated stock & clearance markdown offers"
              badgeBg="#FFF7ED"
              icon={
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Circle cx={12} cy={12} r={9} stroke="#EA580C" strokeWidth={2} />
                  <Path
                    d="M12 7v5l3 2"
                    stroke="#EA580C"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              }
              onToggle={handleExpiredDiscountedChange}
            />
          </View>
        );

      case "brands":
        return (
          <View style={{ paddingBottom: 20 }}>
            {validSelectedBrands.length > 0 && (
              <View style={styles.brandSummaryBar}>
                <Text style={styles.brandSummaryText}>
                  {validSelectedBrands.length} selected
                </Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => {
                    setSelectedBrands([]);
                    setChangeBrandValue(true);
                    dispatch(setBrandsChecked(null));
                  }}
                >
                  <Text style={styles.brandResetText}>Clear brands</Text>
                </TouchableOpacity>
              </View>
            )}
            {sortedBrandFilterList.length === 0 ? (
              <View style={styles.emptyStateCard}>
                <Text style={styles.emptyStateTitle}>No brands found</Text>
                <Text style={styles.emptyStateSubtitle}>
                  Try another search term or clear your search.
                </Text>
              </View>
            ) : (
              <View style={styles.rightListPad}>
                {sortedBrandFilterList.map((brand: any) =>
                  renderBrandCard({
                    keyValue: brand.brand.id,
                    checked: selectedBrands.includes(brand.brand.id),
                    label: brand.brand.name,
                    onToggle: () => handleBrandChange(brand.brand.id),
                  }),
                )}
              </View>
            )}
          </View>
        );

      default:
        return sortedCategoryFilterList.length === 0 ? (
          <View style={styles.emptyStateCard}>
            <Text style={styles.emptyStateTitle}>No categories found</Text>
            <Text style={styles.emptyStateSubtitle}>
              Try another keyword to find a product category.
            </Text>
          </View>
        ) : (
          <CategoryName
            category={categoryFilter}
            filterName={sortedCategoryFilterList}
            onCategoryChange={handleCategoryChange}
            setClickedCategory={setClickedCategory}
            clickedCategory={clickedCategory}
            setSelectedCountProduct={setSelectedCountProduct}
          />
        );
    }
  }, [
    selectedTab,
    productsOnSaleChecked,
    halalChecked,
    newProductChecked,
    expiredDiscountedChecked,
    sortedBrandFilterList,
    sortedCategoryFilterList,
    categoryFilter,
    selectedBrands,
    validSelectedBrands,
    handleCategoryChange,
    handleBrandChange,
    handleProductsOnSaleChange,
    handleHalalProductsChange,
    handleExpiredDiscountedChange,
    handleNewProductChange,
    clickedCategory,
    dispatch,
    t,
  ]);

  const filterTabs: Array<{
    key: FilterTabKey;
    label: string;
    hasActiveFilter: boolean;
    activeCount?: number;
  }> = [
      {
        key: "categories",
        label: t("common.categories"),
        hasActiveFilter: Boolean(categoryFilter),
        activeCount: categoryFilter ? 1 : 0,
      },
      {
        key: "onSale",
        label: t("landingPage.shoppingPage.sidebar.productOnSale"),
        hasActiveFilter: Boolean(productsOnSaleChecked),
      },
      {
        key: "halal",
        label: t("landingPage.shoppingPage.sidebar.HalalProduct"),
        hasActiveFilter: Boolean(halalChecked),
      },
      {
        key: "expired",
        label: t("landingPage.shoppingPage.sidebar.ExpiredDiscounted"),
        hasActiveFilter: Boolean(expiredDiscountedChecked),
      },
      {
        key: "newProducts",
        label: t("landingPage.shoppingPage.sidebar.NewProducts"),
        hasActiveFilter: Boolean(newProductChecked),
      },
      {
        key: "brands",
        label: t("common.brands"),
        hasActiveFilter: validSelectedBrands.length > 0,
        activeCount: validSelectedBrands.length,
      },
    ];

  const activeTabLabel =
    filterTabs.find((tab) => tab.key === selectedTab)?.label ||
    t("common.categories");

  const showSearchInput =
    selectedTab === "categories" || selectedTab === "brands";

  const panelTranslateY = panelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  });

  const panelOpacity = panelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 1],
  });

  return (
    <View style={styles.drawerContainer}>
      <LinearGradient
        colors={["#EEF2FF", "#F8FAFC", "#FFFFFF"]}
        style={[
          styles.headerGradient,
          { paddingTop: Math.max(insets.top, 4) },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.backIconPill}
              onPress={() => {
                (changeBrandValue || changeCategoryValue) && fetchProducts();
                navigation.dispatch(DrawerActions.closeDrawer());
              }}
            >
              <BackArrowSvg />
            </TouchableOpacity>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>
                {"Filters"}
              </Text>
              {activeFilterCount > 0 && (
                <View style={styles.activeCountBadge}>
                  <Text style={styles.activeCountBadgeText}>
                    {activeFilterCount}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={activeFilterCount === 0}
            onPress={() => clearFilters(productCount)}
            style={[
              styles.clearFilterPill,
              activeFilterCount === 0 && styles.clearFilterPillMuted,
            ]}
          >
            <ResetSvg color={activeFilterCount === 0 ? "#94A3B8" : "#223794"} />
            <Text
              style={[
                styles.headerButton,
                activeFilterCount === 0 && styles.headerButtonMuted,
              ]}
            >
              {t("common.clearFilter")}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.bodySplit}>
        <View style={styles.leftContainer}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {filterTabs.map((tab) => (
              <AnimatedFilterSidebarTab
                key={tab.key}
                tabKey={tab.key}
                label={tab.label}
                isSelected={selectedTab === tab.key}
                hasActiveFilter={tab.hasActiveFilter}
                activeCount={tab.activeCount}
                onPress={() => handleNavigation(tab.key)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.rightContainer}>
          <View style={styles.rightSectionHeader}>
            <Text style={styles.rightSectionTitle} numberOfLines={1}>
              {activeTabLabel}
            </Text>
            {selectedTab === "categories" && (
              <Text style={styles.rightSectionMeta}>
                {sortedCategoryFilterList.length}
              </Text>
            )}
            {selectedTab === "brands" && (
              <Text style={styles.rightSectionMeta}>
                {sortedBrandFilterList.length}
              </Text>
            )}
          </View>

          {showSearchInput && (
            <View style={styles.searchBoxWrap}>
              <View style={styles.searchBox}>
                <SearchSvg />
                <TextInput
                  value={drawerSearchQuery}
                  onChangeText={setDrawerSearchQuery}
                  placeholder={
                    selectedTab === "categories"
                      ? `${t("common.categories")}...`
                      : `${t("common.brands")}...`
                  }
                  placeholderTextColor="#94A3B8"
                  style={styles.searchInput}
                />
                {drawerSearchQuery.length > 0 && (
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => setDrawerSearchQuery("")}
                    style={styles.searchClearBtn}
                  >
                    <Text style={styles.searchClearText}>×</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          <ScrollView
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View
              style={{
                opacity: panelOpacity,
                transform: [{ translateY: panelTranslateY }],
              }}
            >
              {renderContent}
            </Animated.View>
          </ScrollView>
        </View>
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <View style={styles.footerCountCol}>
          <View style={styles.footerCountRow}>
            <Text style={styles.footerCountNumber}>
              {selectedCountProduct ?? productCount ?? 0}
            </Text>
            <Text style={styles.footerCountLabel} numberOfLines={1}>
              {t("common.productFound")}
            </Text>
          </View>
          {activeFilterCount > 0 && (
            <Text style={styles.footerActiveSummary} numberOfLines={1}>
              {activeFilterCount}{" "}
              {activeFilterCount === 1 ? "filter active" : "filters active"}
            </Text>
          )}
        </View>

        <Pressable
          onPress={() => {
            fetchProducts();
            navigation.dispatch(DrawerActions.closeDrawer());
          }}
          onPressIn={() => {
            Animated.spring(applyScaleAnim, {
              toValue: 0.95,
              friction: 8,
              tension: 200,
              useNativeDriver: useNative,
            }).start();
          }}
          onPressOut={() => {
            Animated.spring(applyScaleAnim, {
              toValue: 1,
              friction: 6,
              tension: 150,
              useNativeDriver: useNative,
            }).start();
          }}
        >
          <Animated.View
            style={[
              styles.applyPrimaryButton,
              { transform: [{ scale: applyScaleAnim }] },
            ]}
          >
            <LinearGradient
              colors={["#2B45B5", "#223794", "#182972"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.applyPrimaryGradient}
            >
              <CheckSvg color="#FFFFFF" />
              <Text style={styles.applyPrimaryText}>{t("common.apply")}</Text>
              {activeFilterCount > 0 && (
                <View style={styles.applyCountPill}>
                  <Text style={styles.applyCountPillText}>
                    {activeFilterCount}
                  </Text>
                </View>
              )}
            </LinearGradient>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
};

export default React.memo(FilterDrawer);
