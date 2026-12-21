import { useFocusEffect, useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import React, { useCallback, useEffect, useMemo } from "react";
import { Animated, FlatList, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useDispatch, useSelector } from "react-redux";
import Categories from "../../components/Categories/Categories";
import DealOfTheDayComponent from "../../components/Deals/Deals";
import FloatingButton from "../../components/FloatingButton/FloatingButton";
import HomeProductListComponent from "../../components/HomeProductList/HomeProductList";
import NewUpdates from "../../components/NewUpdates/NewUpdates";
import RequestProductBanner from "../../components/RequestProductBanner/RequestProductBanner";
import Search from "../../components/SearchBar/Search";
import Slider from "../../components/Slider/Slider";
import { getBannerList } from "../../redux/slices/banner/bannerSlice";
import { getCartListing } from "../../redux/slices/cart/cartSlice";
import { userRequestedProduct } from "../../redux/slices/productSlice/productSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import styles from "./index";

const Home = () => {
  const dispatch: AppDispatch = useDispatch();
  const flatListRef = useFlatListScrollToTopOnFocus();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { session, redirectToLogin, netConnection } = useSelector((state: RootState) => state?.auth);
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(64);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  // Memoize the data array to prevent new reference creation
  const data = useMemo(
    () => {
      const items = [
        { key: "slider", renderItem: () => <Slider /> },
        { key: "DealOfTheDayComponent", renderItem: () => <DealOfTheDayComponent /> },
        { key: "categories", renderItem: () => <Categories /> },
      ];

      if (session?.user?.accessToken) {
        items.push({ key: "productList", renderItem: () => <HomeProductListComponent /> });
      } else {
        items.push({ key: "requestProductBanner", renderItem: () => <RequestProductBanner /> });
      }

      items.push({ key: "newUpdates", renderItem: () => <NewUpdates /> });
      return items;
    },
    [session]
  );
  useEffect(() => {
    if (netConnection) {
      if (session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        dispatch(getCartListing(config));
        dispatch(userRequestedProduct({ config }));
        dispatch(getBannerList())
      }
    }
  }, [session, netConnection, dispatch])

  useEffect(() => {
    if (redirectToLogin) {
      navigation.navigate("Login");
    }
  }, [redirectToLogin, navigation]);

  const renderSectionItem = useCallback(
    ({ item }: any) => <View>{item.renderItem()}</View>,
    []
  );

  return (
    <View style={styles.container}>
      {session ? null : <FloatingButton />}
      <Animated.View
        onLayout={onHeaderLayout}
        style={[
          styles.stickyHeaderContainer,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <LinearGradient
          colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
          style={styles.headerGradient}
        >
          <Search
            showArrow={false}
            showMenu={true}
            searchShow={false}
            searchNone={true}
            homeVariant={true}
          />
        </LinearGradient>
      </Animated.View>
      <View style={styles.cardContainer}>
        <FlatList
          data={data}
          renderItem={renderSectionItem}
          keyExtractor={(item) => item.key}
          ref={flatListRef}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.listContentContainer,
            { paddingTop: headerHeight + 8 },
          ]}
        />
      </View>
    </View>
  );
};

export default Home;
