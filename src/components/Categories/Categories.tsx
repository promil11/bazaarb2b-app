import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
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
      toast.show(`${error}`, {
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

  // Skeleton loader
  const renderSkeleton = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonContainer}>
        <View style={styles.skeletonItem} />
        <View style={styles.skeletonItem} />
        <View style={styles.skeletonItem} />
        <View style={styles.skeletonItem} />
      </View>
    </SkeletonPlaceholder>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topCategoriesTitle}>
        <Text style={styles.textStyle}>
          {t("landingPage.categorySection.top_Categories")}
        </Text>
      </View>
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={styles.topCategoriesSlider}
        contentContainerStyle={[styles.sliderContent, { flexDirection: 'row' }]}
      >
        {loading ? renderSkeleton() : <HorizontalScroll categories={memoizedCategories}/>}
      </ScrollView>
    </View>
  );
};

export default TopCategoriesComponent;
