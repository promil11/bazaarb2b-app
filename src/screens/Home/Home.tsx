import { useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import React, { useCallback, useEffect, useMemo } from "react";
import { FlatList, Image, Text, View, Platform } from "react-native";
import DeviceInfo from "react-native-device-info";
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
import { useFlatListScrollToTopOnFocus } from "../../Util/Utilities";
import styles from "./index";

const Home = () => {
  const dispatch: AppDispatch = useDispatch();
  const flatListRef = useFlatListScrollToTopOnFocus();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { session, redirectToLogin, netConnection } = useSelector((state: RootState) => state?.auth);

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
      <LinearGradient
        colors={["#F1ECFF", "#F8F9FA"]}
        style={[styles.headerGradient]}
      >
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.logo}
            // resizeMode="contain"
            />
          </View>
          <View style={styles.versionBadge}>
            <Image
              source={require("../../assets/images/mobileUpdate.png")}
              style={{ width: 14, height: 14, tintColor: '#223794' }}
            />
            <Text style={styles.versionText}>v{DeviceInfo.getVersion()}</Text>
          </View>
        </View>
      </LinearGradient>
      <View style={styles.cardContainer}>
        <View style={styles.searchContainer}>
          <Search showArrow={false} showMenu={true} searchShow={false} searchNone={true} />
        </View>
        <FlatList
          data={data}
          renderItem={renderSectionItem}
          keyExtractor={(item) => item.key}
          ref={flatListRef}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
          contentContainerStyle={{ paddingBottom: 16 }}
        />
      </View>
    </View>
  );
};

export default Home;
