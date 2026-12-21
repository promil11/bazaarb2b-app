import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, Image, Platform, RefreshControl, Text, View, TouchableOpacity, useWindowDimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Svg, { Circle, Path } from "react-native-svg";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { useDispatch, useSelector } from "react-redux";
import { getProductList } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import ProductItem from "../ProductItem/ProductItem.tsx";
import styles from "./index.ts";

const ProductListComponent = ({
  count,
  selectedView = "grid",
  sortByRecent_AvailabilityValue,
  refreshing,
  onRefresh,
  flatListRef,
  onScroll,
  scrollEventThrottle = 16,
  extraTopPadding = 0,
  listHeaderComponent,
}: any) => {
  const { t } = useTranslation()
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<any>();
  const [loadingMore, setLoadingMore] = useState(false);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const { productList, loading, productLoading, seachedQuery, categoryFilter, hasMore, brandsChecked, newProductChecked, productsOnSaleChecked, expiredDiscountedChecked, page, halalChecked } = useSelector((state: RootState) => state.product);

  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const numColumns = selectedView === "grid" ? (width >= 960 ? 4 : isTablet ? 3 : 2) : 1;
  const containerWidth = Math.min(width, 1120) - 24;
  const cardWidth = selectedView === "grid"
    ? Math.floor((containerWidth - numColumns * 12) / numColumns)
    : containerWidth - 8;

  // Refs used by the stable viewability callback to avoid stale closures
  const hasMoreRef = useRef(hasMore);
  const isLoadingRef = useRef(loadingMore || loading || productLoading || !netConnection);
  const productListLengthRef = useRef(productList.length);
  const fetchProductListRef = useRef<() => void>(() => {});
  const lastFetchedCountRef = useRef(0);
  const countRef = useRef(count);

  useEffect(() => { hasMoreRef.current = hasMore; }, [hasMore]);
  useEffect(() => { isLoadingRef.current = loadingMore || loading || productLoading || !netConnection; }, [loadingMore, loading, productLoading, netConnection]);
  useEffect(() => { productListLengthRef.current = productList.length; }, [productList.length]);
  useEffect(() => { countRef.current = count; }, [count]);
  useEffect(() => {
    if (productList.length <= lastFetchedCountRef.current) lastFetchedCountRef.current = 0;
  }, [productList.length]);

  // Fires when user crosses 50% of loaded items → prefetch next page
  const viewabilityConfigCallbackPairs = useRef([
    {
      viewabilityConfig: { itemVisiblePercentThreshold: 30 },
      onViewableItemsChanged: ({ viewableItems }: any) => {
        if (!viewableItems?.length) return;
        if (countRef.current) return; // preview mode — no pagination
        if (!hasMoreRef.current || isLoadingRef.current) return;

        const totalLoaded = productListLengthRef.current;
        if (totalLoaded < 2) return;

        const lastVisibleIndex = viewableItems[viewableItems.length - 1]?.index ?? 0;
        const halfwayIndex = Math.floor(totalLoaded / 2) - 1;

        if (lastVisibleIndex >= halfwayIndex && lastFetchedCountRef.current < totalLoaded) {
          lastFetchedCountRef.current = totalLoaded;
          fetchProductListRef.current();
        }
      },
    },
  ]);

  const fetchProductList = useCallback(
    async (resetPage = false) => {
      try {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const currentPage = resetPage ? 1 : page;

        const requestData: any = {
          config,
          page: currentPage,
          orderListBy: sortByRecent_AvailabilityValue,
          q: seachedQuery || "",
          category: categoryFilter,
          shopPage: true,
          newProductFilter: newProductChecked,
          halalFilter: halalChecked,
          salesFilter: productsOnSaleChecked,
          expiryFilter: expiredDiscountedChecked,
          session: session,
          userId: session?.user?.userId,
        };

        if (brandsChecked) {
          //@ts-ignore
          requestData.brands = brandsChecked;
        }

        setLoadingMore(true);
        const result = await dispatch(
          getProductList(requestData)
        ).unwrap();

        // API responded but returned a non-success status — no new products
        // were added, so reset the guard to allow a retry on next scroll.
        if (result?.status !== 1) {
          lastFetchedCountRef.current = 0;
        }
      } catch (error) {
        // Network failure or rejected thunk — reset the guard so the user
        // can retry by scrolling instead of being permanently blocked.
        lastFetchedCountRef.current = 0;
      } finally {
        setLoadingMore(false);
      }

    },
    [dispatch, page, session, seachedQuery, categoryFilter, sortByRecent_AvailabilityValue, brandsChecked, productsOnSaleChecked, expiredDiscountedChecked, newProductChecked, halalChecked]
  );

  // Keep the ref in sync so the stable viewability callback always calls the latest version.
  // Sync update (not useEffect) ensures the ref is current before any native callback fires.
  fetchProductListRef.current = fetchProductList;

  const keyExtractor = useCallback((item: any) => {
  return item.id?.toString();
}, []);

  const renderItem = useCallback(
    ({ item }: any) => {
      if (item.empty) {
        return <View style={[styles.item, styles.itemInvisible]} />;
      }
      return (
        <ProductItem
          item={item}
          session={session}
          viewType={selectedView}
          cardWidth={cardWidth}
        />
      );
    },
    [selectedView, session, cardWidth]
  );

  const renderSkeletonGrid = () => (
    <SkeletonPlaceholder>
      <View style={[styles.skeletonCard, { width: cardWidth }]}>
        <View style={[styles.skeletonImage, { width: Math.max(80, cardWidth - 20) }]} />
        <View style={[styles.skeletonText, { width: Math.max(60, cardWidth - 20) }]} />
        <View style={[styles.skeletonTextShort, { width: Math.max(40, cardWidth - 50) }]} />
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
            id: `blank-${limitedData.length}-${numberOfElementsLastRow}`,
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
  const formattedData = useMemo(
    () => formatData(productList, numColumns),
    [productList, numColumns]
  );

  const shouldShowAllProductsFetched =
    !hasMore &&
    !loading &&
    !productLoading &&
    !loadingMore &&
    !count &&
    productList?.length > 0;
  return (
    <View style={{ flex: 1, marginHorizontal: 12 }}>
      <FlatList
        ref={flatListRef}
        key={`${selectedView}-${numColumns}`}
        data={formattedData}
        numColumns={numColumns}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={
          productLoading || loading || !netConnection || loadingMore ? (
            selectedView === "grid" ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {Array(4)
                  .fill(null)
                  .map((_, index) => (
                    <View key={index} style={{ flexDirection: "row" }}>
                      {Array.from({ length: numColumns }).map((__, colIdx) => (
                        <React.Fragment key={colIdx}>{renderSkeletonGrid()}</React.Fragment>
                      ))}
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
          ) : netConnection ? (
            <View style={styles.notFoundContainer}>
              <View style={styles.notFoundIconContainer}>
                <Svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="#223794" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <Circle cx="11" cy="11" r="8" />
                  <Path d="M21 21l-4.35-4.35" />
                </Svg>
              </View>
              <Text style={styles.notFoundTitle}>
                {t("productRequest.noProductsFoundTitle")}
              </Text>
              {session?.user?.role !== 2 && (
                <>
                  <Text style={styles.notFoundDesc}>
                    {t("productRequest.noProductsFoundDesc")}
                  </Text>
                  <TouchableOpacity
                    style={styles.notFoundButton}
                    onPress={() => navigation.navigate("RequestProduct")}
                  >
                    <Text style={styles.notFoundButtonText}>
                      {t("productRequest.buttonText")}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : null
        } //@ts-ignore
        ListHeaderComponent={listHeaderComponent || null}
        contentContainerStyle={[
          session?.user?.accessToken ? styles.flatListStyleToken : null,
          extraTopPadding > 0 ? { paddingTop: extraTopPadding } : null,
        ]}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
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
          ) : shouldShowAllProductsFetched ? (
            <View style={styles.footerDoneContainer}>
              <Image
                source={require("../../assets/images/noProductFound.webp")}
                style={styles.footerDoneImage}
              />
              <Text style={styles.footerDoneText}>{t("common.AllProductsFetched")}</Text>
            </View>
          ) : null
        }

        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs.current}
        initialNumToRender={20}
        maxToRenderPerBatch={10}
        removeClippedSubviews={true}
        windowSize={15}
        refreshControl={
          Platform.OS !== "web" ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#223794"]}
              tintColor="#223794"
              progressBackgroundColor="#FFFFFF"
              progressViewOffset={extraTopPadding}
            />
          ) : undefined
        }
      />
    </View>
  );
};

export default ProductListComponent;
