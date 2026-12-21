import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/core";
import React, { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import * as Animatable from "react-native-animatable";
import Svg, { Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { getBrandsFilterList } from "../../redux/slices/brand/brandSlice.tsx";
import {
  getProductList,
  resetProduct,
  setCategoryFilter,
} from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import SubcategoriesCart from "../Categories/Subcategories/SubcategoriesCart";
import styles from "./index.ts";

const HorizontalScroll = ({ categories }: any) => {
  const { t } = useTranslation();
  const toast = useToast();
  const dispatch: AppDispatch = useDispatch();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const {
    categoryFilter,
    seachedQuery,
    productsOnSaleChecked,
    expiredDiscountedChecked,
    newProductChecked,
    halalChecked,
  } = useSelector((state: RootState) => state.product);

  const fetchBrandList = async (category: any) => {
    const token = await getAccessToken();
    //@ts-ignore
    const config = { accessToken: JSON.parse(token) };
    try {
      //@ts-ignore
      dispatch(getBrandsFilterList({ config, category }));
    } catch (error) {
      toast?.show?.(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  useEffect(() => {
    if (!session?.user?.status || session?.user?.status) {
      setSelectedCategory(null);
    } else if (categoryFilter !== selectedCategory) {
      setSelectedCategory(categoryFilter);
    }
  }, [categoryFilter, session?.user?.status]);

  const handleCatFilter = async ({ index, category }: any) => {
    await fetchBrandList(category.categorySlug);
    await fetchProducts(category);
    setSelectedCategory(category.categorySlug);
    dispatch(setCategoryFilter(category.categorySlug));
    navigation.navigate("ShoppingWithFilterDrawer");
  };

  const fetchProducts = async (categoriesArg: any) => {
    const config = { accessToken: session?.user?.accessToken };
    const category = categoriesArg.categorySlug ? categoriesArg.categorySlug : "";
    dispatch(setCategoryFilter(category));
    //@ts-ignore
    dispatch(resetProduct());
    try {
      //@ts-ignore
      dispatch(
        getProductList({
          config,
          page: 1,
          category,
          shopPage: true,
          q: seachedQuery,
          session,
          userId: session?.user?.userId,
          orderListBy: "availability",
          salesFilter: productsOnSaleChecked,
          expiryFilter: expiredDiscountedChecked,
          newProductFilter: newProductChecked,
          halalFilter: halalChecked,
        }),
      )
        .unwrap()
        .then(() => {})
        .catch(() => {});
    } catch {}
  };

  const { width } = useWindowDimensions();
  const cardWidth = width >= 900 ? 108 : width >= 600 ? 96 : 84;

  const visibleCategories =
    categories?.filter((cat: any) => {
      if (Platform.OS === "ios" && cat?.name === "Vapes & Snus") {
        return false;
      }
      return cat?.productsCount > 0;
    }) || [];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.horizontalScrollContent}
    >
      {visibleCategories.map((category: any, index: any) => (
        <Animatable.View
          animation="fadeInRight"
          duration={320}
          delay={Math.min(index * 35, 250)}
          style={[styles.scrollItem, { width: cardWidth }]}
          key={category?.id || index}
        >
          <Pressable
            style={({ pressed }) => [
              styles.category,
              pressed ? styles.pressedStyle : null,
            ]}
            onPress={() => handleCatFilter({ index, category })}
          >
            <SubcategoriesCart
              category={category}
              selectedCategory={selectedCategory}
              index={index}
            />
          </Pressable>
        </Animatable.View>
      ))}

      {visibleCategories.length > 0 && (
        <View style={[styles.scrollItem, { width: cardWidth, marginRight: 0 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.category,
              pressed ? styles.pressedStyle : null,
            ]}
            onPress={() => navigation.navigate("ShoppingWithFilterDrawer")}
          >
            <View style={styles.viewAllTile}>
              <View style={styles.viewAllIconBox}>
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  <Rect x="3" y="3" width="7" height="7" rx="2" fill="#223794" />
                  <Rect
                    x="14"
                    y="3"
                    width="7"
                    height="7"
                    rx="2"
                    fill="#223794"
                    opacity={0.55}
                  />
                  <Rect
                    x="3"
                    y="14"
                    width="7"
                    height="7"
                    rx="2"
                    fill="#223794"
                    opacity={0.55}
                  />
                  <Rect x="14" y="14" width="7" height="7" rx="2" fill="#223794" />
                </Svg>
              </View>
              <Text style={styles.viewAllLabel} numberOfLines={2}>
                {t("common.ViewAll")}
              </Text>
            </View>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
};

export default memo(HorizontalScroll);
