import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  LayoutChangeEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import Svg, { Path } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import OrderItem from "../../components/OrderItem/OrderItem";
import { usePullToRefresh } from "../../components/PullToRefresh/usePullToRefresh";
import Search from "../../components/SearchBar/Search";
import { getOrderList } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import styles from "./index";

const SortIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 15L12 20L17 15M7 9L12 4L17 9"
      stroke="#223794"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const Orders = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const dispatch: AppDispatch = useDispatch();
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const hasMore = useSelector((state: RootState) => state.order.hasMore);
  const { orderList, loading } = useSelector((state: RootState) => state.order);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);

  const flatListRef = useFlatListScrollToTopOnFocus();
  const [subHeaderHeight, setSubHeaderHeight] = useState(96);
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

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  useEffect(() => {
    resetHeader();
  }, [statusFilter, sortOrder, resetHeader]);

  const fetchOrderList = async () => {
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        const config = { accessToken: session?.user?.accessToken };
        await dispatch(
          getOrderList({
            config,
            page: page,
            orderListBy: "desc",
            orderListTo: "id",
          }),
        );
      }
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green",
      });
    }
  };

  const reStartOrder = () => {
    fetchOrderList();
  };

  useEffect(() => {
    netConnection && reStartOrder();
  }, [netConnection]);

  //comment: this UseEffect is using for fetch Order List
  useEffect(() => {
    fetchOrderList();
  }, [page]);

  //comment: This Functionality is using for filter order List according to selected status filter
  const filteredOrderList = React.useMemo(() => {
    let filteredList = [...orderList];
    if (statusFilter) {
      filteredList = filteredList.filter(
        (order: any) => order.statusName === statusFilter,
      );
    }
    return filteredList.sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  }, [orderList, sortOrder, statusFilter]);

  const handleToggleSort = useCallback(() => {
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  }, []);

  //comment: This Functionality is using for load more order data list if hasMore value is true
  const handleLoadMore = () => {
    if (hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  const refreshOrders = useCallback(async () => {
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        setPage(1);
        const config = { accessToken: session?.user?.accessToken };
        await dispatch(
          getOrderList({
            config,
            page: 1,
            orderListBy: "desc",
            orderListTo: "id",
          }),
        );
      }
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green",
      });
    }
  }, [dispatch, session, toast]);

  const {
    refreshControl,
    webContainerProps,
    composeOnScroll,
    pullIndicator,
  } = usePullToRefresh({
    onRefresh: refreshOrders,
    progressViewOffset: headerHeight + subHeaderHeight,
  });

  const statusOptions: Array<{ label: string; value: string | null }> = [
    { label: `${t("orderPage.all")}`, value: null },
    { label: `${t("orderPage.awaiting")}`, value: "Awaiting approval" },
    { label: `${t("orderPage.approved")}`, value: "Order approved" },
    { label: `${t("orderPage.cancelled")}`, value: "Order Cancelled" },
  ];

  return (
    <View style={styles.container}>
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
              <Search showArrow={true} showMenu={false} searchShow={false} />
            </View>
          </View>
        </Animated.View>

        <View style={styles.stickySubBar} onLayout={onSubHeaderLayout}>
          <View style={styles.stickySubBarInner}>
            <View style={styles.headerContainer}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{t("common.userDashboard.ORDERS")}</Text>
                {filteredOrderList.length > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {filteredOrderList.length}
                    </Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleToggleSort}
                style={styles.sortPill}
              >
                <SortIcon />
                <Text style={styles.sortPillText}>
                  {sortOrder === "desc" ? "Date-Desc" : "Date-Asc"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chipsWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScrollContent}
              >
                {statusOptions.map((option) => {
                  const isSelected = statusFilter === option.value;
                  return (
                    <TouchableOpacity
                      key={option.label}
                      activeOpacity={0.8}
                      onPress={() => setStatusFilter(option.value)}
                      style={[
                        styles.statusChip,
                        isSelected && styles.statusChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusChipText,
                          isSelected && styles.statusChipTextActive,
                        ]}
                        numberOfLines={1}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={styles.subContainer}>
        <View style={{ flex: 1 }} {...webContainerProps}>
          {pullIndicator}
          {filteredOrderList.length ? (
            <View style={styles.flatListContainer}>
              <FlatList
                data={filteredOrderList}
                renderItem={({ item }) => (
                  <OrderItem item={item} filteredOrderList={filteredOrderList} />
                )}
                keyExtractor={(item: any) => item.id.toString()}
                onScroll={composeOnScroll(onScroll)}
                scrollEventThrottle={16}
                refreshControl={refreshControl}
                contentContainerStyle={[
                  styles.orderList,
                  { paddingTop: headerHeight + subHeaderHeight + 6 },
                ]}
                showsVerticalScrollIndicator={false}
                ref={flatListRef}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.2}
                ListFooterComponent={
                  loading ? (
                    <View style={styles.footerLoader}>
                      <ActivityIndicator size="small" color="#223794" />
                    </View>
                  ) : null
                }
              />
            </View>
          ) : loading ? (
            <View
              style={[
                styles.loadingStyle,
                { paddingTop: headerHeight + subHeaderHeight },
              ]}
            >
              <ActivityIndicator size="large" color="#223794" />
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              onScroll={composeOnScroll(onScroll)}
              scrollEventThrottle={16}
              refreshControl={refreshControl}
              contentContainerStyle={[
                styles.containerNotFound,
                { flexGrow: 1, paddingTop: headerHeight + subHeaderHeight },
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
                <Text style={styles.text}>{t("common.NoOrderFound")}</Text>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </View>
  );
};

export default Orders;
