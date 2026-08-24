import { useIsFocused, useNavigation, useRoute } from "@react-navigation/core";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, RefreshControl, View, Platform } from "react-native";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "react-native-paper";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { useDispatch, useSelector } from "react-redux";
import Search from "../../components/SearchBar/Search.tsx";
import { windowWidth } from "../../constants/common.constants.ts";
import { getAllWishlistProducts } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities.tsx";
import styles from "./index.ts";
import WishListProduct from "./WishLIstProduct/WishListProduct.tsx";

const WishListScreen = ({ count, selectedView = "grid" }: any) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation()
  const dispatch: AppDispatch = useDispatch();
  const [loadingMore, setLoadingMore] = useState(false);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const { wishlistProduct, loading } = useSelector((state: RootState) => state.product);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const { name: currentRouteName } = useRoute();
  const isFocused = useIsFocused();
  const flatListRef = useFlatListScrollToTopOnFocus();
  const onRefresh = useCallback(() => {
    return new Promise<void>((resolve) => {
      getAllWishListProducts().finally(() => setRefreshing(false));
    });
  }, [dispatch, session]);

  const isTablet = windowWidth >= 600
  const getAllWishListProducts = useCallback(
    async () => {
      try {
        if (
          session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken
        ) {
          const config = {
            accessToken: session?.user?.accessToken,
            "x-skip-log": true,
          };
          dispatch(getAllWishlistProducts({ config, userId: session?.user?.userId })).unwrap().then((result) => {
          });
        }
      } catch (error) {
      } finally {
        setLoadingMore(false);
      }

    },
    [dispatch]
  );

  useEffect(() => {
    if (isFocused && netConnection) {
      getAllWishListProducts();
    }
  }, [isFocused, netConnection]);

  const keyExtractor = useCallback((item: any, index: number) => {
    return item.id ? String(item.id) : `empty-${index}`;
  }, []);

  const renderItem = useCallback(
    ({ item }: any) => {
      if (item.empty) {
        return <View style={[styles.item, styles.itemInvisible]} />;
      }
      return (
        <WishListProduct
          item={item}
          session={session}
          viewType={selectedView}
          currentRouteName={currentRouteName}
        />
      );
    },
    [selectedView, session]
  );

  const renderSkeletonGrid = () => (
    <SkeletonPlaceholder>
      <View style={styles.skeletonCard}>
        <View style={styles.skeletonImage} />
        <View style={styles.skeletonText} />
        <View style={styles.skeletonTextShort} />
      </View>
    </SkeletonPlaceholder>
  );

  const formatData = useCallback(
    (limitedData: any, numColumns: any) => {
      let newLimitedData: any = [];
      if (selectedView === "grid") {
        const numberOfFullRows = Math.floor(limitedData?.length / numColumns);
        let numberOfElementsLastRow =
          limitedData?.length - numberOfFullRows * numColumns;
        newLimitedData = [...limitedData];
        while (
          numberOfElementsLastRow !== numColumns &&
          numberOfElementsLastRow !== 0
        ) {
          newLimitedData.push({
            id: `blank-${numberOfElementsLastRow}`,
            empty: true,
          });
          numberOfElementsLastRow++;
        }
      }

      if (newLimitedData?.length === 0) {
        newLimitedData = limitedData;
      }

      if (count) {
        newLimitedData = newLimitedData.slice(0, count);
      }

      return newLimitedData;
    },
    [count, selectedView]
  );
  const numColumns = isTablet ? 3 : 2;
  const formattedData = useMemo(
    () => formatData(wishlistProduct, numColumns),
    [wishlistProduct, numColumns]
  );

  return (
    // <View style={[styles.containerMain, {paddingBottom: insets.bottom}]}>
    //   <LinearGradient
    //     colors={["#F1ECFF", "#FFFFFF"]}
    //     style={[styles.headerGradient, { paddingTop: insets.top}]}
    //   >
    <View style={[styles.containerMain]}>
      <LinearGradient
        colors={["#F1ECFF", "#FFFFFF"]}
        style={[styles.headerGradient]}
      >
        <View
          style={styles.searchContainer}
        >
          <Search
            showArrow={true}
            showMenu={false}
            searchShow={false}
            showTitle={true}
            isWishlistScreen={true}
            //@ts-ignore
            onScreenChange={() => navigation.goBack()}
          />
        </View>
      </LinearGradient>
      <View style={{ marginHorizontal: 16 }}>
        {wishlistProduct.length === 0 && !loading && netConnection ? (
          <View style={[styles.containerNotFound, { marginTop: 200 }]}>
            <FastImage
              source={require("../../assets/images/noProductFound.webp")}
              style={styles.image}
              resizeMode="contain"
            />
            <Text style={[styles.text, { height: 30 }]}>{t("common.NoWishListProductFound")}</Text>
          </View>
        ) : (
          <FlatList
            showsVerticalScrollIndicator={false}
            key={selectedView}
            ref={flatListRef}
            data={formattedData}
            numColumns={numColumns}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={
              loading || !netConnection ? (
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
                        {renderSkeletonGrid()}
                        {renderSkeletonGrid()}
                        {isTablet ? renderSkeletonGrid() : <></>}
                      </View>
                    ))}
                </View>
              ) : <View style={[styles.containerNotFound]}>
                <FastImage
                  source={require("../../assets/images/noProductFound.webp")}
                  style={styles.image}
                  resizeMode="contain"
                />
                <Text style={[styles.text]}>{t("common.NoWishListProductFound")}</Text>
              </View>
            } //@ts-ignore
            // contentContainerStyle={
            //   session?.user?.accessToken ? [styles.flatListStyleToken, { paddingBottom: 100 + insets.bottom }] : { paddingBottom: insets.bottom }
            // }
            contentContainerStyle={
              session?.user?.accessToken ? [styles.flatListStyleToken] : { paddingBottom: 0 }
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
            onEndReachedThreshold={0.3}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={7}
            removeClippedSubviews={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}  // Use parent's refreshing state
                onRefresh={onRefresh}     // Trigger parent's refresh logic
              />
            }
          />
        )}
      </View>
    </View>
  );
};

export default WishListScreen;
