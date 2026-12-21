import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/core";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import Svg, { Path } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { getParentCategoryListing } from "../../redux/slices/category/categorySlice.tsx";
import { RootState } from "../../redux/store";
import HorizontalScroll from "../HorizontalScroll/HorizontalScroll.tsx";
import styles from "./index.ts";

const TopCategoriesComponent = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [loading, setLoading] = useState(true); // Track loading state
  const {session, netConnection} = useSelector((state: RootState) => state?.auth);
  const { parentCategoryList }: any = useSelector((state: RootState) => state?.category);
  
  useEffect(() => {
    netConnection && fetchCategoryList();
  }, [netConnection]);

  const fetchCategoryList = async () => {
    const config = { accessToken: session?.user?.accessToken };
    try {
      //@ts-ignore
      dispatch(getParentCategoryListing({ config })).unwrap().then((res: any) => {
        res?.status == 1 && setLoading(false); // Stop loading when data is fetched
      })
    } catch (error) {
      toast?.show?.(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
      setLoading(false); // Stop loading in case of error
    }
  };

  // Memoize categories to ensure stable reference
  const memoizedCategories = useMemo(() => parentCategoryList, [parentCategoryList]);

  // Skeleton loader (Blinkit 4x2 grid)
  const renderSkeleton = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonContainer}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <View key={idx} style={styles.skeletonItemWrapper}>
            <View style={styles.skeletonItem} />
            <View style={styles.skeletonLabel} />
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topCategoriesTitle}>
        <Text style={styles.textStyle}>
          {t("landingPage.categorySection.top_Categories")}
        </Text>
        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.seeAllBtn}
          onPress={() => navigation.navigate("ShoppingWithFilterDrawer")}
        >
          <Text style={styles.seeAllText}>{t("common.ViewAll")}</Text>
          <Svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#223794"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M5 12h14M12 5l7 7-7 7" />
          </Svg>
        </TouchableOpacity>
      </View>
      <View style={styles.topCategoriesSlider}>
        {loading ? renderSkeleton() : <HorizontalScroll categories={memoizedCategories}/>}
      </View>
    </View>
  );
};

export default TopCategoriesComponent;
