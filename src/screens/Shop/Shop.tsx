import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Animated, Image, LayoutChangeEvent, ScrollView, TouchableOpacity, View, useWindowDimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Text } from "react-native-paper";
import Svg, { Path } from "react-native-svg";
import { Toast, useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { COLOURS } from "../../Util/Color.ts";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { baseDecryptIt, baseEncryptIt, useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import GridIcon from "../../components/Icons/Grid/GridIcon.tsx";
import GridUnselectIcon from "../../components/Icons/GridIcon/GridUnselectIcon.tsx";
import ListIcon from "../../components/Icons/List/ListIcon.tsx";
import ListUnselectedIcon from "../../components/Icons/List/ListUnselectedIcon.tsx";
import WishListIcon from "../../components/Icons/WishList/WishListIcon.tsx";
import ProductList from "../../components/ProductList/ProductList";
import { usePullToRefresh } from "../../components/PullToRefresh/usePullToRefresh";
import Search from "../../components/SearchBar/Search";
import { windowWidth } from "../../constants/common.constants.ts";
import { getBrandsFilterList } from "../../redux/slices/brand/brandSlice.tsx";
import { getCartListing } from "../../redux/slices/cart/cartSlice.tsx";
import { getProductList, isFromWishList, resetProduct, setBrandsChecked, setCategoryFilter, setExpiredDiscountedChecked, setHalalChecked, setNewProductChecked, setProductsOnSaleChecked } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import { previousRouteRef } from "../../services/NavigationService.tsx";
import styles from "./index.ts";

const Shop = () => {
  // const insets = useSafeAreaInsets();
  const toast = useToast();
  const route = useRoute();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch: AppDispatch = useDispatch();
  const flatListRef = useFlatListScrollToTopOnFocus();
  const [selectedView, setSelectedView] = useState("grid");
  const session = useSelector((state: RootState) => state?.auth?.session);
  const isAuthenticated = Boolean(
    session &&
    session?.user?.status === "authenticated" &&
    session?.user?.accessToken,
  );
  let { brandFilterList }: any = useSelector((state: RootState) => state?.brand);
  const { netConnection, loading } = useSelector((state: RootState) => state?.auth);
  const { parentCategoryList }: any = useSelector((state: RootState) => state?.category);
  const { seachedQuery, categoryFilter, brandsChecked, productsOnSaleChecked, productCount, expiredDiscountedChecked, newProductChecked, halalChecked, productLoading }: any = useSelector((state: RootState) => state.product);
  const { isProductSaleShow = false, isExpiryProductShow = false, isNewProductShow = false }: any = route?.params || {};
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const [isNavigateFromWishList, setIsNavigateFromWishList] = useState(false)
  const [isWishListLoading, setIsWishListLoading] = useState(false)
  const [isReloading, setIsReloading] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const [subHeaderHeight, setSubHeaderHeight] = useState(52);
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(64);
  const onSubHeaderLayout = useCallback((e: LayoutChangeEvent) => {
    const measured = Math.round(e.nativeEvent.layout.height);
    if (measured > 0) {
      setSubHeaderHeight((prev) => (prev !== measured ? measured : prev));
    }
  }, []);
  const { isLanguageSelected } = useSelector(
    (state: RootState) =>
      state?.translate
  );
  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLang = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch (parseError) {
            setCurrentLanguage(currentLang); // Store as a plain string
          }
        }
      } catch (error) {

      }
    };
    fetchLanguage()
  }, [isLanguageSelected])

  useFocusEffect(
    useCallback(() => {
      resetHeader();
      if (!isAuthenticated) {
        dispatch(setCategoryFilter(null));
        dispatch(setBrandsChecked(null));
      } else if (previousRouteRef.current?.name === 'WishListScreen') {
        setIsNavigateFromWishList(true);
        dispatch(isFromWishList(true));
      }
    }, [isAuthenticated, resetHeader])
  );

  useEffect(() => {
    resetHeader();
  }, [
    categoryFilter,
    brandsChecked,
    productsOnSaleChecked,
    expiredDiscountedChecked,
    newProductChecked,
    halalChecked,
    seachedQuery,
    resetHeader,
  ]);

  const [selectedBrands, setSelectedBrands] = useState(() => {
    if (Array.isArray(brandsChecked) && brandsChecked.length > 0) {
      return brandsChecked.map((str: any) => {
        let decryptedData = baseDecryptIt(str);
        //@ts-ignore
        let data = parseInt(decryptedData, 10);
        return isNaN(data) ? null : data;
      });
    } else if (typeof brandsChecked === 'string' && brandsChecked.length > 0) {
      return brandsChecked.split("-").map((str: any) => {
        let decryptedData = baseDecryptIt(str);
        //@ts-ignore
        let data = parseInt(decryptedData, 10);
        return isNaN(data) ? null : data;
      });
    } else {
      return [];
    }
  });

  useEffect(() => {
    if (netConnection) {
      if (session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        dispatch(getCartListing(config));
      }
    }
  }, [netConnection])


  useEffect(() => {
    if (Array.isArray(brandsChecked) && brandsChecked.length > 0) {
      setSelectedBrands(
        brandsChecked.map((str: any) => {
          let decryptedData = baseDecryptIt(str);
          //@ts-ignore
          let data = parseInt(decryptedData, 10);
          return isNaN(data) ? null : data;
        })
      );
    } else if (typeof brandsChecked === 'string' && brandsChecked.length > 0) {
      setSelectedBrands(
        brandsChecked.split("-").map((str: any) => {
          let decryptedData = baseDecryptIt(str);
          //@ts-ignore
          let data = parseInt(decryptedData, 10);
          return isNaN(data) ? null : data;
        })
      );
    } else {
      setSelectedBrands([]);
    }
  }, [brandsChecked]);

  const fetchBrandList = async () => {
    const token = await getAccessToken();
    //@ts-ignore
    const config = { accessToken: JSON.parse(token) };
    try {
      //@ts-ignore
      dispatch(getBrandsFilterList({ config }));
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const selectedCategories = useMemo(() => {
    if (!categoryFilter) return [];

    return categoryFilter.includes("%2B")
      ? categoryFilter.split("%2B")
      : [categoryFilter];
  }, [categoryFilter]);

  const flattenCategories = (categories: any) => {
    let result: any = [];
    categories.forEach((category: any) => {
      result.push(category);
      if (category.children && category.children.length > 0) {
        result = result.concat(flattenCategories(category.children));
      }
    });
    return result;
  };

  const flattenedCategories = useMemo(
    () => flattenCategories(parentCategoryList),
    [parentCategoryList]
  );

  const filteredCategories = useMemo(() => {
    return selectedCategories.map((slug: any) => {
      const match = flattenedCategories.find(
        (category: any) => category.categorySlug === slug
      );
      return match || { categorySlug: slug, name: slug, id: slug };
    });
  }, [selectedCategories, flattenedCategories]);

  const activeFilterCount =
    (filteredCategories?.length || 0) +
    (selectedBrands?.filter(Boolean)?.length || 0) +
    (productsOnSaleChecked ? 1 : 0) +
    (expiredDiscountedChecked ? 1 : 0) +
    (newProductChecked ? 1 : 0) +
    (halalChecked ? 1 : 0);

  const handleRemoveCategory = (slugToRemove: any) => {
    const updatedCategories = selectedCategories.filter(
      (slug: any) => slug !== slugToRemove
    );
    const updatedCategoryFilter = updatedCategories.join("%2B");
    dispatch(setCategoryFilter(updatedCategoryFilter));

    // Check directly with updatedCategoryFilter
    if (!updatedCategoryFilter.includes("%2B")) {
      fetchBrandList();
    }
    triggerFilterRefresh();
  };

  const handleLogin = () => {
    try {
      //@ts-ignore
      navigation.navigate("Login");
    } catch (error) {
      Toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const onRefresh = useCallback(async () => {
    const config = { accessToken: session?.user?.accessToken };
    const requestData = {
      config,
      page: 1,
      orderListBy: "availability",
      q: seachedQuery || "",
      category: categoryFilter || "",
      shopPage: true,
      salesFilter: productsOnSaleChecked,
      expiryFilter: expiredDiscountedChecked,
      newProductFilter: newProductChecked,
      halalFilter: halalChecked,
      userId: session?.user?.userId,
      session: session,
      langParam: currentLanguage,
      ...(brandsChecked && { brands: brandsChecked }),
    };
    await dispatch(getProductList(requestData));
  }, [dispatch, session, seachedQuery, categoryFilter, brandsChecked, productsOnSaleChecked, expiredDiscountedChecked, newProductChecked, halalChecked, currentLanguage]);

  const {
    refreshing,
    handleRefresh,
    webContainerProps,
    composeOnScroll,
    pullIndicator,
  } = usePullToRefresh({
    onRefresh,
    progressViewOffset: headerHeight + subHeaderHeight,
  });

  const [filterRefreshTick, setFilterRefreshTick] = useState(0);
  const triggerFilterRefresh = useCallback(() => {
    setFilterRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (filterRefreshTick > 0) {
      handleRefresh();
    }
  }, [filterRefreshTick, handleRefresh]);

  const handleRemoveBrand = (brandId: number) => {
    const updatedBrands = selectedBrands.filter((id) => id !== brandId);

    // Encrypt updated brands and dispatch the change
    const encrypt = updatedBrands.map((brand) => baseEncryptIt(brand)).join("-");

    setSelectedBrands(updatedBrands);
    dispatch(setBrandsChecked(encrypt));  // Ensuring brandsChecked remains a string like "Ng-MTA"
    triggerFilterRefresh();
  };

  const fetchProducts = async (page = 1) => {
    const config = { accessToken: session?.user?.accessToken };
    const requestData = {
      config,
      page: 1,
      q: seachedQuery,
      orderListBy: "availability",
      category: categoryFilter || "",
      shopPage: true,
      salesFilter: productsOnSaleChecked,
      expiryFilter: expiredDiscountedChecked,
      newProductFilter: newProductChecked,
      halalFilter: halalChecked,
      session: session,
      userId: session?.user?.userId,
      langParam: currentLanguage,
      ...(brandsChecked && { brands: brandsChecked }),
    };

    dispatch(setCategoryFilter(categoryFilter || ""));
    //@ts-ignore
    dispatch(resetProduct());
    setIsWishListLoading(true);
    try {
      await dispatch(getProductList(requestData));
      setIsNavigateFromWishList(false);
    } catch (err) {
    } finally {
      setIsWishListLoading(false);
    }
  };
  useEffect(() => {
    isAuthenticated && (isProductSaleShow || isExpiryProductShow || isNewProductShow || isNavigateFromWishList) && fetchProducts()
  }, [isAuthenticated, isProductSaleShow, isExpiryProductShow, isNewProductShow, isNavigateFromWishList])

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
          style={styles.headerGradient}
        >
          <Search
            showArrow={true}
            showMenu={false}
            searchShow={false}
            //@ts-ignore
            onScreenChange={() => navigation.navigate("Home")}
          />
        </LinearGradient>

        <View style={styles.restrictedWrapper}>
          <View style={styles.restrictedCard}>
            <View style={styles.restrictedTopRow}>
              <View style={styles.restrictedIconSquircle}>
                <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z"
                    stroke="#223794"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Path
                    d="M3 6H21"
                    stroke="#223794"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Path
                    d="M15 11C15 12.6569 13.6569 14 12 14C10.3431 14 9 12.6569 9 11"
                    stroke="#223794"
                    strokeWidth={1.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <View style={styles.restrictedBadge}>
                <Text style={styles.restrictedBadgeText}>B2B ACCESS</Text>
              </View>
            </View>

            <Text style={styles.restrictedTitle}>
              {t("common.NeedLoggIn")} Products.
            </Text>
            <Text style={styles.restrictedSubtitle}>
              {t("loginPage.loginMsg")}
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.restrictedLoginBtn}
              onPress={handleLogin}
            >
              <Text style={styles.restrictedLoginBtnText}>
                {t("loginPage.Login")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.restrictedHomeBtn}
              //@ts-ignore
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={styles.restrictedHomeBtnText}>
                {t("common.backToHome") || "Back to Home"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }


  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.stickyHeaderContainer,
          { transform: [{ translateY: headerTranslateY }] },
        ]}
      >
        <Animated.View
          onLayout={onHeaderLayout}
          style={{ opacity: headerOpacity }}
        >
          <LinearGradient
            colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
            style={styles.headerGradient}
          >
            <Search
              showArrow={true}
              showMenu={false}
              shopVariant={true}
              //@ts-ignore
              onScreenChange={() => navigation.navigate("Home")}
            />
          </LinearGradient>
        </Animated.View>

        <View style={styles.stickySubBar} onLayout={onSubHeaderLayout}>
          <View style={styles.stickySubBarInner}>
            <View style={styles.filterBar}>
              <TouchableOpacity
                onPress={() => {
                  navigation.dispatch(DrawerActions.openDrawer());
                }}
                activeOpacity={0.85}
                style={[
                  styles.categoryFilterBtn,
                  activeFilterCount > 0 && styles.categoryFilterBtnActive,
                ]}
              >
                <Image
                  source={require("../../assets/images/filter.png")}
                  style={[
                    styles.imageFilter,
                    activeFilterCount > 0 && { tintColor: "#FFFFFF" },
                  ]}
                />
                <Text
                  style={[
                    styles.categoryFilterText,
                    activeFilterCount > 0 && { color: "#FFFFFF" },
                  ]}
                >
                  {t("adminMenu.orderSection.createProductForm.Category")}
                </Text>
                {activeFilterCount > 0 && (
                  <View style={styles.filterCountBadge}>
                    <Text style={styles.filterCountBadgeText}>{activeFilterCount}</Text>
                  </View>
                )}
              </TouchableOpacity>

              <View style={styles.gridDesign}>
                <TouchableOpacity
                  style={[
                    styles.viewToggleButton,
                    selectedView === "grid" && styles.viewToggleButtonActive,
                  ]}
                  onPress={() => { setSelectedView("grid") }}
                >
                  {selectedView === "grid" ? <GridIcon /> : <GridUnselectIcon />}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.viewToggleButton,
                    selectedView === "list" && styles.viewToggleButtonActive,
                  ]}
                  onPress={() => { setSelectedView("list") }}
                >
                  {selectedView === "list" ? <ListIcon /> : <ListUnselectedIcon />}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.selectedFiltersWrapper}>
              {!!(filteredCategories?.length || selectedBrands?.length || productsOnSaleChecked || expiredDiscountedChecked || newProductChecked || halalChecked) ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.selectedFiltersScroll}
                >
                  {filteredCategories.map((category: any) => (
                    <View key={category.id} style={styles.filterPill}>
                      <Text style={styles.filterPillText}>
                        {category.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleRemoveCategory(category.categorySlug)}
                        style={styles.filterPillClose}
                      >
                        <Text style={styles.filterPillCloseText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  {selectedBrands.map((brandId: any) => {
                    const brand = brandFilterList.find((item: any) => item.brand.id === brandId);
                    if (!brand) return null;
                    return (
                      <View key={brandId} style={styles.filterPill}>
                        <Text style={styles.filterPillText}>
                          {brand.brand.name}
                        </Text>
                        <TouchableOpacity
                          onPress={() => handleRemoveBrand(brandId)}
                          style={styles.filterPillClose}
                        >
                          <Text style={styles.filterPillCloseText}>×</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })}

                  {productsOnSaleChecked && (
                    <View style={styles.filterPill}>
                      <Text style={styles.filterPillText}>On Sale</Text>
                      <TouchableOpacity
                        onPress={() => {
                          dispatch(setProductsOnSaleChecked(!productsOnSaleChecked));
                          triggerFilterRefresh();
                        }}
                        style={styles.filterPillClose}
                      >
                        <Text style={styles.filterPillCloseText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {expiredDiscountedChecked && (
                    <View style={styles.filterPill}>
                      <Text style={styles.filterPillText}>
                        {t("landingPage.shoppingPage.sidebar.ExpiredDiscounted")}
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          dispatch(setExpiredDiscountedChecked(!expiredDiscountedChecked));
                          triggerFilterRefresh();
                        }}
                        style={styles.filterPillClose}
                      >
                        <Text style={styles.filterPillCloseText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {newProductChecked && (
                    <View style={styles.filterPill}>
                      <Text style={styles.filterPillText}>
                        {t("landingPage.shoppingPage.sidebar.NewProducts")}
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          dispatch(setNewProductChecked(!newProductChecked));
                          triggerFilterRefresh();
                        }}
                        style={styles.filterPillClose}
                      >
                        <Text style={styles.filterPillCloseText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {halalChecked && (
                    <View style={styles.filterPill}>
                      <Text style={styles.filterPillText}>
                        {t("landingPage.shoppingPage.sidebar.HalalProduct")}
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          dispatch(setHalalChecked(!halalChecked));
                          triggerFilterRefresh();
                        }}
                        style={styles.filterPillClose}
                      >
                        <Text style={styles.filterPillCloseText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </ScrollView>
              ) : null}
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={styles.contentWrapper}>
        <View style={{ flex: 1 }} {...webContainerProps}>
          {pullIndicator}
          {isWishListLoading ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingTop: headerHeight + subHeaderHeight,
              }}
            >
              <ActivityIndicator size="large" color={COLOURS.blue} />
            </View>
          ) : (
            <ProductList
              selectedView={selectedView}
              sortByRecent_AvailabilityValue="availability"
              refreshing={refreshing}
              onRefresh={handleRefresh}
              flatListRef={flatListRef}
              onScroll={composeOnScroll(onScroll)}
              scrollEventThrottle={16}
              extraTopPadding={headerHeight + subHeaderHeight}
              listHeaderComponent={
                !(loading || productLoading) ? (
                  <View style={[styles.resultsBar, { paddingHorizontal: 4, marginTop: 8 }]}>
                    <View style={styles.resultsPill}>
                      <Text style={[styles.resultsText, { fontSize: isTablet ? 13 : 12 }]}>
                        {`${t("common.Showing")} ${productCount} ${t("common.Results")}`}
                      </Text>
                    </View>
                  </View>
                ) : null
              }
            />
          )}
        </View>
      </View>
      {session?.user?.role == 0 && <TouchableOpacity style={styles.addButton} onPress={() => {
        //@ts-ignore
        navigation.navigate("WishListScreen")
      }}>
        <View style={styles.addButtonText}>
          <WishListIcon width={26} height={26} />
        </View>
      </TouchableOpacity>
      }
    </View>
  );
};

export default React.memo(Shop);
