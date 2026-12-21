import { useIsFocused, useNavigation, useRoute } from "@react-navigation/core";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  LayoutChangeEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import ProductItem from "../../components/ProductItem/ProductItem.tsx";
import { usePullToRefresh } from "../../components/PullToRefresh/usePullToRefresh";
import Search from "../../components/SearchBar/Search.tsx";
import { getAllWishlistProducts } from "../../redux/slices/productSlice/productSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities.tsx";
import styles from "./index.ts";

const WishListScreen = ({ count, selectedView = "grid" }: any) => {
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [loadingMore, setLoadingMore] = useState(false);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const { wishlistProduct, loading } = useSelector((state: RootState) => state.product);
  const navigation = useNavigation<any>();
  const { name: currentRouteName } = useRoute();
  const isFocused = useIsFocused();
  const flatListRef = useFlatListScrollToTopOnFocus();
  const { width: liveWidth } = useWindowDimensions();
  const [subHeaderHeight, setSubHeaderHeight] = useState(50);
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(66);

  const onSubHeaderLayout = useCallback((e: LayoutChangeEvent) => {
    const measured = Math.round(e.nativeEvent.layout.height);
    if (measured > 0) {
      setSubHeaderHeight((prev) => (prev !== measured ? measured : prev));
    }
  }, []);

  const numColumns = liveWidth >= 900 ? 4 : liveWidth >= 600 ? 3 : 2;
  const horizontalPadding = 20;
  const cardHorizontalMargin = 12; // matches ProductItem styles.card margin: 6 on each side
  const containerWidth = Math.min(liveWidth, 1140) - horizontalPadding;
  const cardWidth = Math.floor(
    (containerWidth - numColumns * cardHorizontalMargin) / numColumns,
  );

  const getAllWishListProducts = useCallback(async () => {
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
        await dispatch(
          getAllWishlistProducts({ config, userId: session?.user?.userId }),
        ).unwrap();
      }
    } catch {
    } finally {
      setLoadingMore(false);
    }
  }, [dispatch, session]);

  const {
    refreshControl,
    webContainerProps,
    composeOnScroll,
    pullIndicator,
  } = usePullToRefresh({
    onRefresh: getAllWishListProducts,
    progressViewOffset: headerHeight + subHeaderHeight,
  });

  useEffect(() => {
    if (isFocused) {
      resetHeader();
    }
    if (isFocused && netConnection) {
      getAllWishListProducts();
    }
  }, [isFocused, netConnection, resetHeader]);

  const displayedData = useMemo(() => {
    const list = Array.isArray(wishlistProduct) ? wishlistProduct : [];
    return count ? list.slice(0, count) : list;
  }, [wishlistProduct, count]);

  const keyExtractor = useCallback((item: any, index: number) => {
    return item.id ? String(item.id) : `wishlist-${index}`;
  }, []);

  const renderItem = useCallback(
    ({ item }: any) => (
      <ProductItem
        item={item}
        session={session}
        viewType={selectedView}
        currentRouteName={currentRouteName}
        cardWidth={selectedView === "grid" ? cardWidth : undefined}
      />
    ),
    [selectedView, session, currentRouteName, cardWidth],
  );

  const renderSkeletonGrid = () => (
    <View style={{ paddingTop: 8 }}>
      {Array(2)
        .fill(null)
        .map((_, rowIdx) => (
          <View key={rowIdx} style={styles.skeletonRow}>
            {Array(numColumns)
              .fill(null)
              .map((__, colIdx) => (
                <View
                  key={colIdx}
                  style={[styles.skeletonCard, { width: cardWidth }]}
                >
                  <View style={styles.skeletonImage} />
                  <View style={styles.skeletonText} />
                  <View style={styles.skeletonTextShort} />
                </View>
              ))}
          </View>
        ))}
    </View>
  );

  return (
    <View style={styles.containerMain}>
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
          <View style={styles.topHeaderBar}>
            <View style={styles.searchContainer}>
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
          </View>
        </Animated.View>

        <View style={styles.stickySubBar} onLayout={onSubHeaderLayout}>
          <View style={styles.stickySubBarInner}>
            <View style={styles.titleBar}>
              <View style={styles.titleLeft}>
                <Text style={styles.screenTitle}>
                  {t("adminMenu.wishlist") || "Wishlist"}
                </Text>
                {displayedData.length > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{displayedData.length}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={styles.bodyWrapper} {...webContainerProps}>
        {pullIndicator}
        {displayedData.length === 0 && !loading && netConnection ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            onScroll={composeOnScroll(onScroll)}
            scrollEventThrottle={16}
            refreshControl={refreshControl}
            contentContainerStyle={[
              styles.containerNotFound,
              { flexGrow: 1, paddingTop: headerHeight + subHeaderHeight + 32 },
            ]}
          >
            <View style={styles.emptyCard}>
              <View style={styles.emptyImageHalo}>
                <FastImage
                  source={require("../../assets/images/noProductFound.webp")}
                  style={styles.image}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.text}>
                {t("common.NoWishListProductFound")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.shopNowButton}
                onPress={() => navigation.navigate("ShoppingWithFilterDrawer")}
              >
                <Text style={styles.shopNowButtonText}>
                  {t("common.ShopNow") || "Shop Now"}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        ) : (
          <FlatList
            showsVerticalScrollIndicator={false}
            key={`${selectedView}-${numColumns}`}
            ref={flatListRef}
            data={displayedData}
            numColumns={selectedView === "grid" ? numColumns : 1}
            columnWrapperStyle={
              selectedView === "grid" && numColumns > 1
                ? { justifyContent: "flex-start" }
                : undefined
            }
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={
              loading || !netConnection ? (
                renderSkeletonGrid()
              ) : (
                <View style={styles.containerNotFound}>
                  <View style={styles.emptyCard}>
                    <View style={styles.emptyImageHalo}>
                      <FastImage
                        source={require("../../assets/images/noProductFound.webp")}
                        style={styles.image}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.text}>
                      {t("common.NoWishListProductFound")}
                    </Text>
                  </View>
                </View>
              )
            }
            onScroll={composeOnScroll(onScroll)}
            scrollEventThrottle={16}
            contentContainerStyle={[
              session?.user?.accessToken
                ? styles.flatListStyleToken
                : { paddingBottom: 24 },
              { paddingTop: headerHeight + subHeaderHeight + 4 },
            ]}
            ListFooterComponent={
              loadingMore && !count ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#223794" />
                </View>
              ) : null
            }
            onEndReachedThreshold={0.3}
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={7}
            removeClippedSubviews={true}
            refreshControl={refreshControl}
          />
        )}
      </View>
    </View>
  );
};

export default WishListScreen;
