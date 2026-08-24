import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, ScrollView, TouchableOpacity, View, Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "react-native-paper";
import { Toast, useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { COLOURS } from "../../Util/Color.ts";
import { baseDecryptIt, baseEncryptIt, useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import GridIcon from "../../components/Icons/Grid/GridIcon.tsx";
import GridUnselectIcon from "../../components/Icons/GridIcon/GridUnselectIcon.tsx";
import ListIcon from "../../components/Icons/List/ListIcon.tsx";
import ListUnselectedIcon from "../../components/Icons/List/ListUnselectedIcon.tsx";
import WishListIcon from "../../components/Icons/WishList/WishListIcon.tsx";
import LoginCartModal from "../../components/LoginModal/LoginCartModal.tsx";
import ProductList from "../../components/ProductList/ProductList";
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
  const [refreshing, setRefreshing] = useState(false);
  const [selectedView, setSelectedView] = useState("grid");
  const [modalVisible, setModalVisible] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);
  let { brandFilterList }: any = useSelector((state: RootState) => state?.brand);
  const { netConnection, loading } = useSelector((state: RootState) => state?.auth);
  const { parentCategoryList }: any = useSelector((state: RootState) => state?.category);
  const { seachedQuery, categoryFilter, brandsChecked, productsOnSaleChecked, productCount, expiredDiscountedChecked, newProductChecked, halalChecked }: any = useSelector((state: RootState) => state.product);
  const { isProductSaleShow = false, isExpiryProductShow = false, isNewProductShow = false }: any = route?.params || {};
  const isTablet = windowWidth >= 600
  const [isNavigateFromWishList, setIsNavigateFromWishList] = useState(false)
  const [isWishListLoading, setIsWishListLoading] = useState(false)
  const [isReloading, setIsReloading] = useState(false)
  const [currentLanguage, setCurrentLanguage] = useState("de")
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
      if (!(session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken)) {
        setModalVisible(true)
        dispatch(setCategoryFilter(null))
        dispatch(setBrandsChecked(null))
      }
      else if (previousRouteRef.current?.name === 'WishListScreen') {
        setIsNavigateFromWishList(true)
        dispatch(isFromWishList(true))
      }
    }, [session])
  );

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
    setRefreshing(true);
  };

  const handleLogin = () => {
    try {
      setModalVisible(false);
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

  useEffect(() => {
    if (refreshing) {
      const config = {
        accessToken: session?.user?.accessToken,
        "x-skip-log": true,
      };
      onRefresh().finally(() => setRefreshing(false)); // Ensure it always sets false after completion
    }
  }, [refreshing]);

  const onRefresh = useCallback(() => {
    return new Promise<void>((resolve) => {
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
      dispatch(getProductList(requestData))
        .then((data) => {
          resolve()
        }) // Resolve when API call is done
        .catch(() => resolve()); // Resolve even on error
    });
  }, [dispatch, session, seachedQuery, categoryFilter, brandsChecked, productsOnSaleChecked, expiredDiscountedChecked, newProductChecked, halalChecked]);

  const handleRemoveBrand = (brandId: number) => {
    const updatedBrands = selectedBrands.filter((id) => id !== brandId);

    // Encrypt updated brands and dispatch the change
    const encrypt = updatedBrands.map((brand) => baseEncryptIt(brand)).join("-");

    setSelectedBrands(updatedBrands);
    dispatch(setBrandsChecked(encrypt));  // Ensuring brandsChecked remains a string like "Ng-MTA"
    setRefreshing(true);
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
    (isProductSaleShow || isExpiryProductShow || isNewProductShow || isNavigateFromWishList) && fetchProducts()
  }, [isProductSaleShow, isExpiryProductShow, isNewProductShow, isNavigateFromWishList])


  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#F1ECFF", "#F8F9FA"]}
        style={[styles.headerGradient]}
      >
        <View style={styles.searchContainer}>
          <Search
            showArrow={true}
            showMenu={false}
            //@ts-ignore
            onScreenChange={() => navigation.navigate("Home")}
          />
        </View>
      </LinearGradient>
      <View style={styles.filterBar}>
        <View style={styles.dropdownRow}>
          <TouchableOpacity
            onPress={() => {
              navigation.dispatch(DrawerActions.openDrawer());
            }}
            style={styles.categoryFilterBtn}
          >
            <Text style={styles.categoryFilterText}>
              {t("adminMenu.orderSection.createProductForm.Category")}
            </Text>
            <Image
              source={require("../../assets/images/filter.png")}
              style={styles.imageFilter}
            />
          </TouchableOpacity>
        </View>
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
                    setRefreshing(true);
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
                    setRefreshing(true);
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
                    setRefreshing(true);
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
                    setRefreshing(true);
                  }}
                  style={styles.filterPillClose}
                >
                  <Text style={styles.filterPillCloseText}>×</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        ) : <></>}
      </View>

      <View style={{ flex: 1 }}>
        {isWishListLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLOURS.blue} />
          </View>
        ) : (
          <>
            <View style={{ marginHorizontal: 16, marginBottom: 5, }}>
              <Text style={{ textAlign: "right", fontSize: windowWidth >= 600 ? 15 : 12, color: "#88898a", lineHeight: 30 }}>
                {loading ? "" : `${t("common.Showing")} ${productCount} ${t("common.Results")}`}
              </Text>
            </View>
            <ProductList
              selectedView={selectedView}
              sortByRecent_AvailabilityValue="availability"
              refreshing={refreshing}
              onRefresh={onRefresh}
              flatListRef={flatListRef}
            />
          </>
        )}
      </View>
      {session?.user?.role == 0 && <TouchableOpacity style={styles.addButton} onPress={() => {
        //@ts-ignore
        navigation.navigate("WishListScreen")
      }}>
        <View style={styles.addButtonText}>
          <WishListIcon width={28} height={28} />
        </View>
      </TouchableOpacity>
      }

      <LoginCartModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onLogin={handleLogin}
        AccessFeature="Products"
      />
    </View>
  );
};

export default React.memo(Shop);
