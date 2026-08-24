import AsyncStorage from "@react-native-async-storage/async-storage";
import CheckBox from "@react-native-community/checkbox";
import { DrawerActions } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import FastImage from "react-native-fast-image";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { windowHeight, windowWidth } from "../../constants/common.constants.ts";
import { getBrandsFilterList } from "../../redux/slices/brand/brandSlice.tsx";
import { getParentCategoryListing } from "../../redux/slices/category/categorySlice.tsx";
import { getProductList, resetFilters, resetProduct, setBrandsChecked, setCategoryFilter, setExpiredDiscountedChecked, setHalalChecked, setNewProductChecked, setPage, setProductsOnSaleChecked } from "../../redux/slices/productSlice/productSlice.tsx";
import { RootState } from "../../redux/store.ts";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { COLOURS } from "../../Util/Color.ts";
import { baseDecryptIt, baseEncryptIt } from "../../Util/Utilities.tsx";
import BackArrow from "../BackArrow/BackArrow.tsx";
import CategoryName from "../CategoryName/CategoryName.tsx";
import CustomButton from "../CustomButton/CustomButton.tsx";
import styles from "./index.ts";
// import { useSafeAreaInsets } from "react-native-safe-area-context";

const FilterDrawer = ({ navigation }: any) => {
  const toast = useToast();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const [clickedCategory, setClickedCategory] = useState("");
  const [selectedTab, setSelectedTab] = useState("Kategorien");
  const [changeBrandValue, setChangeBrandValue] = useState(false)
  const [changeCategoryValue, setChangeCategoryValue] = useState(false)
  const session = useSelector((state: RootState) => state?.auth?.session);
  let { brandFilterList }: any = useSelector((state: RootState) => state?.brand);
  const { parentCategoryList }: any = useSelector((state: RootState) => state?.category);
  const { categoryFilter, brandsChecked, productsOnSaleChecked, productCount, seachedQuery, expiredDiscountedChecked, newProductChecked, halalChecked } = useSelector((state: RootState) => state.product);
  const [selectedCountProduct, setSelectedCountProduct] = useState(productCount)
  // const insets = useSafeAreaInsets();
  const headerHeight = 80;
  const footerHeight = 70;
  const isDarkMode = scheme === 'dark';
  const scrollViewHeight = windowHeight - headerHeight - footerHeight - 150;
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
    setSelectedCountProduct(productCount)
  }, [productCount])

  useEffect(() => {
    fetchBrandList("");
    fetchCategoryList();
  }, []);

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

  const sortedBrandFilterList = [...(brandFilterList || [])].sort(
    (a, b) =>
      a.brand.name.toLowerCase().localeCompare(
        b.brand.name.toLowerCase()
      )
  );

  const sortedCategoryFilterList = [...(parentCategoryList || [])]
    .filter((cat: any) => {
      // Hide "Vapes & Snus" on iOS
      if (
        Platform.OS === "ios" &&
        cat?.name === "Vapes & Snus"
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) =>
      a.name
        .toLowerCase()
        .localeCompare(b.name.toLowerCase())
    );

  const fetchBrandList = async (category: any) => {
    const token = await getAccessToken();
    //@ts-ignore
    const config = { accessToken: JSON.parse(token) };
    try {
      //@ts-ignore
      dispatch(getBrandsFilterList({ config, category }));
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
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
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }

  };

  const handleNavigation = useCallback((tabName: any) => {
    setSelectedTab(tabName);
  }, []);

  useEffect(() => {
    fetchBrandList("");
    setClickedCategory("");
  }, [session])

  const clearFilters = useCallback((productCount: any) => {
    setSelectedCountProduct(productCount)
    fetchBrandList("");
    dispatch(resetFilters());
    //@ts-ignore
    dispatch(resetProduct());
    setClickedCategory("");
  }, [fetchBrandList, dispatch, setSelectedCountProduct, setClickedCategory]
  );
  const handleProductsOnSaleChange = useCallback((value: any) => {
    setChangeBrandValue(false)
    setChangeCategoryValue(false)
    dispatch(setHalalChecked(false));
    dispatch(setExpiredDiscountedChecked(false));
    dispatch(setNewProductChecked(false));
    dispatch(setProductsOnSaleChecked(value));
  }, [dispatch]);

  const handleHalalProductsChange = useCallback((value: any) => {
    setChangeBrandValue(false)
    setChangeCategoryValue(false)
    dispatch(setHalalChecked(value));
    dispatch(setExpiredDiscountedChecked(false));
    dispatch(setNewProductChecked(false));
    dispatch(setProductsOnSaleChecked(false));
  }, [dispatch]);

  const handleExpiredDiscountedChange = useCallback((value: any) => {
    setChangeBrandValue(false)
    setChangeCategoryValue(false)
    dispatch(setHalalChecked(false));
    dispatch(setNewProductChecked(false));
    dispatch(setProductsOnSaleChecked(false));
    dispatch(setExpiredDiscountedChecked(value))
  }, [dispatch])

  const handleNewProductChange = useCallback((value: any) => {
    setChangeBrandValue(false)
    setChangeCategoryValue(false)
    dispatch(setHalalChecked(false));
    dispatch(setProductsOnSaleChecked(false));
    dispatch(setExpiredDiscountedChecked(false))
    dispatch(setNewProductChecked(value));
  }, [dispatch])

  const handleBrandChange = useCallback((title: any) => {

    let updatedBrands;
    let brands = [];

    if (title == 0) {
      updatedBrands = [0];
      brands.push("0");
    } else {
      if (selectedBrands.includes(0)) {
        updatedBrands = selectedBrands.filter((brand: any) => brand != 0);
        let encrypt = updatedBrands.map((brand: any) => {
          return baseEncryptIt(brand);
        });
        brands.push(encrypt.join("-"));
      } else {
        updatedBrands = selectedBrands.includes(title)
          ? selectedBrands.filter((brand) => brand != title)
          : [...selectedBrands, title];

        let encrypt = updatedBrands.map((brand: any) => {
          return baseEncryptIt(brand);
        });
        brands.push(encrypt.join("-"));
      }
    }
    setChangeBrandValue(true)
    setSelectedBrands(updatedBrands);
    dispatch(setBrandsChecked(brands.join("-")));
  }, [dispatch, selectedBrands]);

  const handleCategoryChange = useCallback((category: any) => {
    category = category?.replace(/&/g, "-").replace(/\s+/g, "");

    fetchBrandList(category);
    setChangeCategoryValue(true)
    dispatch(setCategoryFilter(category));
  }, [dispatch]);


  const fetchProducts = async (page = 1) => {
    const config = { accessToken: session?.user?.accessToken };
    dispatch(setCategoryFilter(categoryFilter || ""));
    //@ts-ignore
    dispatch(resetProduct());
    dispatch(setPage(1))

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
    } catch (err) {


    }
  };

  const renderContent = useMemo(() => {
    const checkboxTintColors = {
      true: COLOURS.blue, // Checked state
      false: isDarkMode ? "#555555" : "#555555" // Unchecked state (white in dark mode, black in light mode)
    };

    const textColor = isDarkMode ? "#555555" : "#555555";

    switch (selectedTab) {
      case "On Sale":
        return (
          <View style={styles.checkboxContainer}>
            <CheckBox
              value={productsOnSaleChecked}
              onValueChange={(prev) => {
                handleProductsOnSaleChange(prev)
              }
              }
              tintColors={checkboxTintColors}
              style={{
                ...Platform.select({
                  android: {
                    borderColor: checkboxTintColors.false, borderWidth: 1
                  }
                })
              }}
            />
            <Text style={[styles.checkboxLabel, { color: textColor }]}>
              {t("landingPage.shoppingPage.sidebar.productOnSale")}
            </Text>
          </View>
        )

      case "Halal Product":
      case "Halal-Produkt":
        return (
          <View style={styles.checkboxContainer}>
            <CheckBox
              value={halalChecked}
              onValueChange={(prev) => {
                handleHalalProductsChange(prev)
              }
              }
              tintColors={checkboxTintColors}
              style={{
                ...Platform.select({
                  android: {
                    borderColor: checkboxTintColors.false, borderWidth: 1
                  }
                })
              }}
            />
            <Text style={[styles.checkboxLabel, { color: textColor }]}>
              {t("landingPage.shoppingPage.sidebar.HalalProduct")}
            </Text>
          </View>
        )

      case "New Products":
      case "Neue Produkte":
        return (
          <View style={styles.checkboxContainer}>
            <CheckBox
              value={newProductChecked}
              onValueChange={(prev) => {
                handleNewProductChange(prev)
              }
              }
              tintColors={checkboxTintColors}
              style={{
                ...Platform.select({
                  android: {
                    borderColor: checkboxTintColors.false, borderWidth: 1
                  }
                })
              }}
            />
            <Text style={[styles.checkboxLabel, { color: textColor }]}>
              {t("landingPage.shoppingPage.sidebar.NewProducts")}
            </Text>
          </View>
        )
      case "Abgelaufen/Rabattiert":
      case "Expired/Discounted":
        return (
          <View style={styles.checkboxContainer}>
            <CheckBox
              value={expiredDiscountedChecked}
              onValueChange={(prev) => handleExpiredDiscountedChange(prev)}
              tintColors={checkboxTintColors}
              style={{
                ...Platform.select({
                  android: {
                    borderColor: checkboxTintColors.false, borderWidth: 1
                  }
                })
              }}
            />
            <Text style={[styles.checkboxLabel, { color: textColor }]}>
              {t("landingPage.shoppingPage.sidebar.ExpiredDiscounted")}
            </Text>
          </View>
        )
      case "Brands":
      case "Marken":
        return (
          <View style={{ marginBottom: 100 }}>
            {sortedBrandFilterList?.map((brand: any) => (
              <View key={brand.brand.id} style={styles.checkboxContainer}>
                <CheckBox
                  //@ts-ignore
                  value={selectedBrands.includes(brand.brand.id) || false}
                  onValueChange={() => handleBrandChange(brand.brand.id)}
                  tintColors={checkboxTintColors}
                  style={{
                    ...Platform.select({
                      android: {
                        borderColor: checkboxTintColors.false, borderWidth: 1
                      }
                    })
                  }}
                />
                <Text style={[styles.checkboxLabel, { color: textColor }]}>{brand.brand.name}</Text>
              </View>
            ))}
          </View>
        );
      default:
        return (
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
    brandsChecked,
    expiredDiscountedChecked,
    brandFilterList,
    categoryFilter,
    parentCategoryList,
    handleCategoryChange,
    handleBrandChange,
    handleProductsOnSaleChange,
    handleHalalProductsChange,
    handleExpiredDiscountedChange,
    handleNewProductChange,
    clickedCategory,
  ]);

  return (
    // <View style={[styles.drawerContainer, { paddingBottom: insets.bottom, paddingTop: insets.top }]}>
    //   <View style={[styles.header, {paddingTop: insets.top}]}>
    <View style={[styles.drawerContainer]}>
      <View style={[styles.header]}>
        <BackArrow
          onCloseFilter={() => {
            (changeBrandValue || changeCategoryValue) && fetchProducts()
            navigation.dispatch(DrawerActions.closeDrawer())
          }
          }
        />
        <TouchableOpacity onPress={() => clearFilters(productCount)}>
          <Text style={styles.headerButton}>{t("common.clearFilter")}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.leftContainer}>
        {[
          t("common.categories"),
          t("landingPage.shoppingPage.sidebar.productOnSale"),
          t("landingPage.shoppingPage.sidebar.HalalProduct"),
          t("landingPage.shoppingPage.sidebar.ExpiredDiscounted"),
          t("landingPage.shoppingPage.sidebar.NewProducts"),
          t("common.brands"),
        ].map((tab) => (
          <View key={tab} style={selectedTab === tab && styles.activeItem}>
            <View style={selectedTab === tab && styles.activeItemView}>
              <TouchableOpacity
                onPress={() => handleNavigation(tab)}
                style={[styles.item]}
              >
                <Text
                  style={[
                    styles.itemText,
                    selectedTab === tab && styles.activeItemText,
                  ]}
                >
                  {tab}
                </Text>

              </TouchableOpacity>
            </View>
            {(tab == "Halal Product" || tab == "Halal-Produkt") && <View style={styles.bottomRightIconContainer}>
              <FastImage
                source={require('../../assets/images/halal.png')}
                style={styles.bottomRightIcon}
              // resizeMode={FastImage.resizeMode.contain}
              />
            </View>}
          </View>
        ))}
      </View>
      <View style={[styles.rightContainer, { height: scrollViewHeight }]}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          {renderContent}
        </ScrollView>
      </View>
      <View style={styles.footer}>
        {selectedTab == "On Sale" || selectedTab == "Halal Product" || selectedTab == "Halal-Produkt" || selectedTab == 'Expired/Discounted' || selectedTab == 'Abgelaufen/Rabattiert' || selectedTab == "Brands" || selectedTab == "Marken" || selectedTab == "New Products" || selectedTab == "Neue Produkte" ? <Text style={{ color: "#000" }}>
        </Text> : <Text style={{ color: "#000", fontSize: windowWidth >= 600 ? 20 : 17 }}>
          <Text style={{ fontSize: windowWidth >= 600 ? 23 : 18, color: COLOURS.blue }}>{selectedCountProduct}</Text> {t("common.productFound")}
        </Text>
        }
        <CustomButton
          onPress={() => {
            fetchProducts(),
              navigation.dispatch(DrawerActions.closeDrawer());
          }}
          width={100}
        />
      </View>
    </View>
  );
};

export default React.memo(FilterDrawer);
