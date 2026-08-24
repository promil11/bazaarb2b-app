import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, Text, View, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import OrderItem from "../../components/OrderItem/OrderItem";
import Search from "../../components/SearchBar/Search";
import { windowWidth } from "../../constants/common.constants";
import { getOrderList } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { COLOURS } from "../../Util/Color";
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import styles from "./index";

const Orders = () => {
  // const insets = useSafeAreaInsets();
  const toast = useToast();
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const dispatch: AppDispatch = useDispatch();
  const [sortOrder, setSortOrder] = useState("desc");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const hasMore = useSelector((state: RootState) => state.order.hasMore);
  const { orderList, loading } = useSelector((state: RootState) => state.order);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);

  const flatListRef = useFlatListScrollToTopOnFocus();
  const isTablet = windowWidth >= 600

  const fetchOrderList = async () => {
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        const config = { accessToken: session?.user?.accessToken };
        await dispatch(getOrderList({
          config, page: page,
          orderListBy: "desc",
          orderListTo: "id",
        }));
      }
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      });

    }
  };

  const reStartOrder = () => {
    fetchOrderList();
  }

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
        (order: any) => order.statusName === statusFilter
      );
    }
    return filteredList.sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  }, [orderList, sortOrder, statusFilter]);

  //comment: This Functionality is using for set order according sort By status
  const handleSortChange = useCallback((item: any) => {
    setSortOrder(item.value);
  }, []);

  //comment: This Functionality is using for set order according filter status 
  const handleStatusChange = useCallback((item: any) => {
    setStatusFilter(item.value);
  }, []);

  //comment: This Functionality is using for load more order data list if hasMore value is true
  const handleLoadMore = () => {
    if (hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  };


  return (
    // <View style={[styles.container, { paddingBottom: insets.bottom }]}>
    //   <LinearGradient
    //     colors={["#F1ECFF", "#FFFFFF"]}
    //     style={[styles.headerGradient, { paddingTop: insets.top }]}
    //   >
    <View style={[styles.container]}>
      <LinearGradient
        colors={["#F1ECFF", "#F8F9FA"]}
        style={[styles.headerGradient]}
      >
        <View style={styles.searchContainer}>
          <Search showArrow={true} showMenu={false} searchShow={false} />
        </View>
      </LinearGradient>
      <View style={styles.subContainer}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>{t("common.userDashboard.ORDERS")}</Text>
          <View style={styles.filterContainer}>
            <Dropdown
              style={styles.dropdown}
              data={[
                { label: "Date-Asc", value: "asc" },
                { label: "Date-Desc", value: "desc" },
              ]}
              autoScroll={false}
              itemContainerStyle={{ minWidth: 200 }}
              itemTextStyle={{ marginVertical: -35, fontSize: isTablet ? 16 : 13, color: COLOURS.blue }}
              labelField="label"
              valueField="value"
              value={sortOrder}
              onChange={handleSortChange}
              placeholder={t("placholders.Date")}
              placeholderStyle={[styles.placeholderStyle]}
              selectedTextStyle={styles.selectedTextStyle}
            />
            <Dropdown
              style={styles.dropdown}
              data={[
                { label: `${t("orderPage.all")}`, value: null },
                {
                  label: `${t("orderPage.awaiting")}`,
                  value: "Awaiting approval",
                },
                {
                  label: `${t("orderPage.approved")}`,
                  value: "Order approved",
                },
                {
                  label: `${t("orderPage.cancelled")}`,
                  value: "Order Cancelled",
                },
              ]}
              itemContainerStyle={{ minWidth: 220 }}
              itemTextStyle={{ marginVertical: -35, fontSize: isTablet ? 16 : 13, color: COLOURS.blue }}
              labelField="label"
              valueField="value"
              autoScroll={false}
              value={statusFilter}
              onChange={handleStatusChange}
              placeholder={`Status-${t("orderPage.all")}`}
              placeholderStyle={[styles.placeholderStyle]}
              selectedTextStyle={styles.selectedTextStyle}
            />
          </View>
        </View>
        <View style={{ flex: 1 }}>
          {filteredOrderList.length ? <View style={styles.flatListContainer}>
            <FlatList
              data={filteredOrderList}
              renderItem={({ item }) => <OrderItem item={item} filteredOrderList={filteredOrderList} />}
              keyExtractor={(item: any) => item.id.toString()}
              contentContainerStyle={styles.orderList}
              showsVerticalScrollIndicator={false}
              ref={flatListRef}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.2}
              ListFooterComponent={
                loading ? (
                  <View
                    style={styles.loadingStyle}
                  >
                    <ActivityIndicator
                      size="large"
                      color="#0558a6"
                      style={{ marginTop: 22 }}
                    />
                  </View>
                ) : null
              }
            />
          </View> :
            loading ? <ActivityIndicator size="large" color="#0000ff" /> :
              <View style={styles.containerNotFound}>
                <FastImage
                  source={require("../../assets/images/noProductFound.webp")}
                  style={styles.image}
                  resizeMode="contain"
                />
                <Text style={styles.text}>{t("common.NoOrderFound")}</Text>
              </View>}
        </View>
      </View>
    </View>
  );
};

export default Orders;
