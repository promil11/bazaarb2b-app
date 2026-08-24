import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/core";
import React, { memo, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import * as Animatable from 'react-native-animatable';
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { getAccessToken } from "../../Util/AsyncStorage.tsx";
import { windowWidth } from "../../constants/common.constants.ts";
import { getBrandsFilterList } from "../../redux/slices/brand/brandSlice.tsx";
import { getProductList, resetProduct, setCategoryFilter, } from "../../redux/slices/productSlice/productSlice.tsx";
import { RootState } from "../../redux/store.ts";
import SubcategoriesCart from "../Categories/Subcategories/SubcategoriesCart";
import styles from "./index.ts";
import { Platform } from "react-native";

const HorizontalScroll = ({ categories }: any) => {
  const toast = useToast();
  const dispatch = useDispatch();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { categoryFilter, seachedQuery, productsOnSaleChecked, expiredDiscountedChecked, newProductChecked, halalChecked } = useSelector((state: RootState) => state.product);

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

  const fetchProducts = async (categories: any) => {
    const config = { accessToken: session?.user?.accessToken };
    const category = categories.categorySlug ? categories.categorySlug : "";
    dispatch(setCategoryFilter(category));
    //@ts-ignore
    dispatch(resetProduct());
    try {
      //@ts-ignore
      dispatch(getProductList({ config, page: 1, category, shopPage: true, q: seachedQuery, session, userId: session?.user?.userId, orderListBy: "availability", salesFilter: productsOnSaleChecked, expiryFilter: expiredDiscountedChecked, newProductFilter: newProductChecked, halalFilter: halalChecked })).unwrap().then((res) => {
      }).catch((error: any) => {

      });
    } catch (err) {

    }
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {categories
        ?.filter((cat: any) => {
          if (
            Platform.OS === "ios" &&
            cat?.name === "Vapes & Snus"
          ) {
            return false;
          }
          return cat?.productsCount > 0;
        })?.map((category: any, index: any) => (
          <Animatable.View
            animation="pulse"
            duration={index + 1 * 2000}
            iterationCount={1} // Add infinite bounce animation
            style={{ display: "flex", flexDirection: "row" }}
            key={index}
          >
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.category,
                pressed ? styles.pressedStyle : null,
              ]}
              onPress={() => handleCatFilter({ index, category })}
            >
              <View
                style={{
                  alignItems: "center",
                  width: windowWidth >= 600 ? 90 : 72,
                }}
              >
                <SubcategoriesCart
                  category={category}
                  selectedCategory={selectedCategory}
                  index={index}
                />
              </View>
            </Pressable>
          </Animatable.View>
        ))}
    </View>
  );
};

export default memo(HorizontalScroll);