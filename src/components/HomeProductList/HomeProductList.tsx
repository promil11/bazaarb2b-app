import { useIsFocused } from "@react-navigation/core";
import { NavigationProp, ParamListBase, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, TouchableOpacity, View, useWindowDimensions } from "react-native";
import { Text } from "react-native-paper";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import Svg, { Path } from "react-native-svg";
import { useDispatch, useSelector } from "react-redux";
import { windowWidth } from "../../constants/common.constants.ts";
import { getHighlightProduct, isFromWishList } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import ProductItem from "../ProductItem/ProductItem.tsx";
import styles from "./index.ts";

const HomeProductListComponent = React.memo(({ navigation, selectedView = "grid" }: any) => {
  const dispatch: AppDispatch = useDispatch();
  const nav: NavigationProp<ParamListBase> = useNavigation();
  const [loadingMore, setLoadingMore] = useState(false);
  const { session, netConnection } = useSelector((state: RootState) => state?.auth);
  const { loading, productForHeilight, isFromWishListState } = useSelector((state: RootState) => state.product);
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const numColumns = selectedView === "grid" ? (width >= 960 ? 4 : isTablet ? 3 : 2) : 1;
  const containerWidth = Math.min(width, 1120) - 20;
  const cardWidth = selectedView === "grid"
    ? Math.floor((containerWidth - numColumns * 12) / numColumns)
    : containerWidth - 8;
  const { t } = useTranslation();
  const isFocused = useIsFocused();
  const [refetchProductHighLight, setRefetchProductHighLight] = useState(productForHeilight)
  const route = useRoute();
  const [count, setCount] = useState(isTablet ? 6 : 4)

  const getHighlightProducts = async () => {
    try {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      setLoadingMore(true);
      await dispatch(
        getHighlightProduct(config)
      ).unwrap().then((res) => {
        res?.status == 1 && setRefetchProductHighLight(res?.data)
      }).catch(() => {

      }).finally(() => {
        dispatch(isFromWishList(false))
      })

    } catch (error) {

    } finally {
      setLoadingMore(false);
    }

  }

  const handleCartPress = () => {
    if (session?.user?.accessToken) {
      navigation.navigate("ProductDetailScreen");
    }
  };

  useEffect(() => {
    if (!isFocused) return;

    if (netConnection && route.name === 'Home') {
      getHighlightProducts();
    }
  }, [isFocused, netConnection, route.name]);

  const keyExtractor = (item: any, index: number) => {
    return item.id ? `${item.id}-${index}` : index.toString();
  }

  const renderItem =
    ({ item }: any) => {
      if (item.empty) {
        return <View style={[styles.item, styles.itemInvisible]} />
      }
      return (
        <ProductItem
          item={item}
          session={session}
          handleCartPress={handleCartPress}
          navigation={navigation}
          viewType={selectedView}
          removeWishlist={true}
          cardWidth={cardWidth}
        />
      );
    }

  const renderSkeletonGrid = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonCard}>
        <View style={styles.skeletonImage} />
        <View style={styles.skeletonText} />
        <View style={styles.skeletonTextShort} />
      </View>
    </SkeletonPlaceholder>
  );

  const renderSkeletonList = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonCardList}>
        <View style={styles.skeletonImageList} />
        <View style={styles.skeletonTextList} />
        <View style={styles.skeletonTextShortList} />
      </View>
    </SkeletonPlaceholder>
  );
  const formatData = useCallback(
    (limitedData: any, numColumns: any) => {
      let newLimitedData: any = [];
      if (selectedView === "grid" && limitedData) {
        const numberOfFullRows = Math.floor(limitedData?.length / numColumns);
        let numberOfElementsLastRow =
          limitedData?.length - numberOfFullRows * numColumns;
        newLimitedData = [...limitedData];
        while (
          numberOfElementsLastRow !== numColumns &&
          numberOfElementsLastRow !== 0
        ) {
          newLimitedData.push({
            id: `blank-${numberOfElementsLastRow}-${Math.random()}`,
            empty: true,
          });
          numberOfElementsLastRow++;
        }
      }

      if (newLimitedData?.length === 0) {
        newLimitedData = limitedData;
      }

      if (count) {
        newLimitedData = newLimitedData?.slice(0, count);
      }

      return newLimitedData;
    },
    [count, selectedView]
  );

  const formattedData = useMemo(
    () => formatData(refetchProductHighLight, numColumns),
    [refetchProductHighLight, numColumns]
  );

  return (
    <View style={styles.container}>

      {formattedData?.length != 0 && (
        <View style={styles.topCategoriesTitle}>
          <Text style={styles.textStyle}>
            {t("common.HightlightsProducts")}
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.seeAllBtn}
            onPress={() => nav.navigate("ShoppingWithFilterDrawer")}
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
      )}
      <View style={{ marginTop: isTablet ? 12 : 0 }}>
        <FlatList
          key={`${selectedView}-${numColumns}-${isFromWishListState}`}
          data={formattedData}
          numColumns={numColumns}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListEmptyComponent={
            loading || !netConnection ? (
              selectedView === "grid" ? (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {Array(2)
                    .fill(null)
                    .map((_, index) => (
                      <View key={index} style={{ flexDirection: "row" }}>
                        {renderSkeletonGrid()}
                        {renderSkeletonGrid()}
                        {isTablet ? renderSkeletonGrid() : <></>}
                      </View>
                    ))}
                </View>
              ) : (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {Array(6)
                    .fill(null)
                    .map((_, index) => (
                      <View key={index} style={{ flexDirection: "row" }}>
                        {renderSkeletonList()}
                      </View>
                    ))}
                </View>
              )
            ) : null
          } //@ts-ignore
          contentContainerStyle={
            session?.user?.accessToken ? styles.flatListStyleToken : null
          }
          ListFooterComponent={
            loadingMore && !count ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ActivityIndicator
                  size="large"
                  color="#0558a6"
                  style={{ marginTop: 22 }}
                />
              </View>
            ) : null
          }
          maxToRenderPerBatch={5}
          removeClippedSubviews={true}
          windowSize={10}

        />
      </View>
    </View>
  );
});

export default HomeProductListComponent;
