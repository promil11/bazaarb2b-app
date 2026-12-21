import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, NavigationProp, ParamListBase, RouteProp, useIsFocused, useNavigation, useNavigationState, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Easing, Image, Pressable, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as Animatable from 'react-native-animatable';
import FastImage from "react-native-fast-image";
import { Badge } from "react-native-paper";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { COLOURS } from "../../Util/Color.ts";
import { isAdmin } from "../../Util/Utilities.tsx";
import { getProductList, setPage, setSearchedQuery } from "../../redux/slices/productSlice/productSlice.tsx";
import { setIsLanguageSelected } from "../../redux/slices/translate/translate.tsx";
import { AppDispatch, RootState } from "../../redux/store";
import Notification from "../../screens/Notification/Notification.tsx";
import BackArrow from "../BackArrow/BackArrow";
import CartIcon from "../Icons/Cart/CartIcon.tsx";
import LanguagePickerModal from "../LanguagePickerModal/LanguagePickerModal.tsx";
import MenuBarIcon from "../Icons/MenuBar/MenuBarIcon.tsx";
import SearchCrossIcon from "../Icons/SearchCrossIcon/SearchCrossIcon.tsx";
import TranslateIcon from "../Icons/Translate/Translate.tsx";
import LoginCartModal from "../LoginModal/LoginCartModal.tsx";
import styles from "./index.ts";
// Define the type for route parameters
interface SearchScreenParams {
  autoFocus?: boolean;
}

const Search = ({ showArrow, showMenu, searchShow = true, onScreenChange, searchNone = false, showTitle = false, isWishlistScreen = false, homeVariant = false, shopVariant = false }: any) => {
  const dispatch: AppDispatch = useDispatch();
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [numberItemsCart, setNumberItemsCart] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { t } = useTranslation();
  const toast = useToast();
  const { categoryFilter, halalChecked, brandsChecked, productsOnSaleChecked, seachedQuery, expiredDiscountedChecked, newProductChecked } = useSelector((state: RootState) => state.product);
  const searchInputRef = useRef<TextInput>(null);
  const isFocused = useIsFocused();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { name: currentRouteName } = useRoute();
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const route = useRoute<RouteProp<{ params: SearchScreenParams }, "params">>();
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const { isLanguageSelected } = useSelector(
    (state: RootState) =>
      state?.translate
  );
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)
  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLang = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch (parseError) {
            setCurrentLanguage(currentLang); // Store as a plain string
          }
        }
      } catch (error) {

      }
    };
    fetchLanguage()
  }, [isLanguageSelected])

  useEffect(() => {
    seachedQuery?.length == 0 && setSearchText("")
  }, [seachedQuery])

  useEffect(() => {
    try {
      setNumberItemsCart(
        session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken
          ? cartItems.length
          : 0
      );
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, [cartItems, session]);


  const handleSearchPress = () => {
    navigation.navigate("ShoppingWithFilterDrawer");
  };

  useEffect(() => {
    if (route.params?.autoFocus && searchInputRef.current) {
      searchInputRef.current.focus();
      setSearchText("");
    }
  }, [route.params])


  // Get the previous route in the navigation stack
  const previousRoute = useNavigationState((state) => {
    const routes = state.routes;
    const currentIndex = state.index;
    return routes[currentIndex - 1]?.name;
  });


  useEffect(() => {
    if (isFocused && previousRoute === 'Home') {
      searchInputRef.current?.focus();
    }
  }, [isFocused, previousRoute]);

  // Memoized search function
  const searchTextFunction =
    async (text: string, category: any) => {
      const config = { accessToken: session?.user?.accessToken };
      dispatch(setPage(1))
      dispatch(setSearchedQuery(text));
      const requestData = {
        config,
        page: 1,
        orderListBy: "availability",
        q: text,
        category,
        shopPage: true,
        halalFilter: halalChecked,
        salesFilter: productsOnSaleChecked,
        expiryFilter: expiredDiscountedChecked,
        newProductFilter: newProductChecked,
        session: session,
        userId: session?.user?.userId,
        langParam: currentLanguage,
        ...(brandsChecked && { brands: brandsChecked }),
      };
      if ((session?.user?.role === 0 || comeFromAdminPanel) && !isWishlistScreen) {
        await dispatch(getProductList(requestData));
      }
    }

  useEffect(() => {
    searchTextFunction(seachedQuery, categoryFilter)
  }, [seachedQuery, session, productsOnSaleChecked, expiredDiscountedChecked, brandsChecked, halalChecked])

  const handleChangeText = useCallback((text: string) => {
    setSearchText(text);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current); // Clear previous debounce call
    }
    searchTimeoutRef.current = setTimeout(() => {
      dispatch(setSearchedQuery(text));
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const clearSearch = async () => {
    setSearchText("");
    dispatch(setSearchedQuery(""));
    searchInputRef.current?.clear();
  };

  useEffect(() => {
    clearSearch();
  }, [session]);

  const handleCartPress = () => {
    try {
      if (session && session?.user?.status === "authenticated" && session?.user?.accessToken
      ) {

        navigation.navigate("CartScreen");
      } else {
        setModalVisible(true);
      }
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const handlePressNotification = () => {
    try {
      navigation.navigate("notification");
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const handleLogin = () => {
    try {
      setModalVisible(false);
      navigation.navigate("Login");
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  useEffect(() => {
    if (numberItemsCart > 0) {
      // Continuous bouncing animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.3,
            duration: 1000,
            easing: Easing.bounce,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.bounce,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Reset scale when the badge is not displayed
      scaleAnim.setValue(1);
    }
  }, [numberItemsCart]);


  if (homeVariant) {
    return (
      <View style={styles.homeWrapper}>
        <View style={styles.homeTopRow}>
          <View style={styles.homeBrandGroup}>
            {showMenu && (
              <Pressable
                onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                style={({ pressed }) => [
                  styles.homeMenuBtn,
                  pressed ? styles.pressedStyle : null,
                ]}
              >
                <MenuBarIcon />
              </Pressable>
            )}
            <View style={styles.homeLogoFrame}>
              <Image
                source={require("../../assets/images/BazaarAppLogo.png")}
                style={styles.homeLogo}
                resizeMode="contain"
              />
            </View>
          </View>

          <View style={styles.homeActionsGroup}>
            {!isAdmin(session, session?.user?.accessToken) && (
              <Pressable
                onPress={handleCartPress}
                style={({ pressed }) => [
                  styles.homeActionPill,
                  pressed ? styles.pressedStyle : null,
                ]}
              >
                <CartIcon />
                {numberItemsCart > 0 ? (
                  <Animated.View
                    style={{
                      position: "absolute",
                      top: -5,
                      right: -5,
                      transform: [{ scale: scaleAnim }],
                    }}
                  >
                    <Badge style={{ backgroundColor: COLOURS.blue, color: "white", fontSize: 10 }}>
                      {numberItemsCart}
                    </Badge>
                  </Animated.View>
                ) : null}
              </Pressable>
            )}

            {session &&
              session?.user?.status == "authenticated" &&
              session?.user?.accessToken ? (
              <TouchableOpacity
                style={styles.homeActionPill}
                onPress={handlePressNotification}
              >
                <Notification />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.homeActionPill}
                onPress={() => setLanguageModalVisible(true)}
              >
                <TranslateIcon />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSearchPress}
          style={styles.homeSearchBar}
        >
          <FastImage
            source={require("../../assets/images/search.png")}
            style={styles.homeSearchIcon}
          />
          <Text style={styles.homeSearchText} numberOfLines={1}>
            {`${t("common.search")}`}
          </Text>
        </TouchableOpacity>

        {modalVisible && (
          <LoginCartModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            onLogin={handleLogin}
            AccessFeature="Cart"
          />
        )}
        <LanguagePickerModal
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
        />
      </View>
    );
  }

  if (shopVariant) {
    return (
      <View style={styles.shopWrapper}>
        <View style={styles.shopRow}>
          {showArrow && (
            <View style={styles.shopBackBtn}>
              <BackArrow onScreenChange={onScreenChange} />
            </View>
          )}
          <View
            style={[
              styles.shopSearchContainer,
              isSearchFocused && styles.shopSearchContainerFocused,
            ]}
          >
            <Pressable onPress={() => searchInputRef.current?.focus()}>
              <FastImage
                source={require("../../assets/images/search.png")}
                style={styles.homeSearchIcon}
              />
            </Pressable>
            <TextInput
              ref={searchInputRef}
              style={styles.shopSearchInput}
              placeholder={`${t("common.search")}`}
              placeholderTextColor="#94A3B8"
              onChangeText={handleChangeText}
              value={searchText}
              autoFocus={false}
              onFocus={() => {
                setIsSearchFocused(true);
                handleSearchPress();
              }}
              onBlur={() => setIsSearchFocused(false)}
            />
            {searchText?.length > 0 && (
              <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                <SearchCrossIcon />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.homeActionsGroup}>
            {!isAdmin(session, session?.user?.accessToken) && (
              <Pressable
                onPress={handleCartPress}
                style={({ pressed }) => [
                  styles.homeActionPill,
                  pressed ? styles.pressedStyle : null,
                ]}
              >
                <CartIcon />
                {numberItemsCart > 0 ? (
                  <Animated.View
                    style={{
                      position: "absolute",
                      top: -5,
                      right: -5,
                      transform: [{ scale: scaleAnim }],
                    }}
                  >
                    <Badge style={{ backgroundColor: COLOURS.blue, color: "white", fontSize: 10 }}>
                      {numberItemsCart}
                    </Badge>
                  </Animated.View>
                ) : null}
              </Pressable>
            )}

            {session &&
              session?.user?.status == "authenticated" &&
              session?.user?.accessToken ? (
              <TouchableOpacity
                style={styles.homeActionPill}
                onPress={handlePressNotification}
              >
                <Notification />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.homeActionPill}
                onPress={() => setLanguageModalVisible(true)}
              >
                <TranslateIcon />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {modalVisible && (
          <LoginCartModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            onLogin={handleLogin}
            AccessFeature="Cart"
          />
        )}
        <LanguagePickerModal
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
        />
      </View>
    );
  }

  return (
    <View>
      <View style={[styles.header]}>
        <View>
          {showArrow && <BackArrow onScreenChange={onScreenChange} />}
          {showMenu && (

            <Pressable
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              style={({ pressed }) => [
                styles.button,
                pressed ? styles.pressedStyle : null,
              ]}
            >
              <View style={styles.iconWrapper}>
                <MenuBarIcon />
              </View>
            </Pressable>

          )}
        </View>
        {!searchNone ?
          <TouchableOpacity onPress={() => (showTitle && onScreenChange) ? onScreenChange() : handleSearchPress()} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {searchShow ?
              <View style={styles.searchContainer}>
                <Animatable.View
                  animation="pulse"
                  duration={2000}
                  iterationCount='infinite'
                >
                  <Pressable onPress={() => searchInputRef.current?.focus()}>
                    <FastImage
                      source={require("../../assets/images/search.png")}
                      style={styles.searchIcon}
                    />
                  </Pressable>
                </Animatable.View>
                <TextInput
                  ref={searchInputRef}
                  style={styles.searchInput}
                  placeholder={`${t("common.search")}`}
                  placeholderTextColor="#94A3B8"
                  onChangeText={handleChangeText}
                  value={searchText}
                  autoFocus={false}
                  onFocus={() => handleSearchPress()}
                />
                {(searchText?.length > 0) && (
                  <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                    <SearchCrossIcon />
                  </TouchableOpacity>
                )}
              </View>
              : showTitle ? <View>
                <Text style={styles.headerText}>{t("common.topHeader.WishListProducts")}</Text>
              </View> :
                <View style={styles.searchContainerNotVisible}>
                </View>
            }
          </TouchableOpacity>
          :
          <TouchableOpacity onPress={() => handleSearchPress()} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.searchContainer}>
              <Animatable.View
                animation="pulse"
                duration={2000}
                iterationCount='infinite'
              >
                <Pressable onPress={() => {
                  handleSearchPress()
                  searchInputRef.current?.focus()
                }}>
                  <FastImage
                    source={require("../../assets/images/search.png")}
                    style={styles.searchIcon}
                  />
                </Pressable>
              </Animatable.View>
              <TextInput
                style={[styles.searchInput, { display: "flex", justifyContent: "flex-start" }]}
                placeholder={`${t("common.search")}`}
                placeholderTextColor="#94A3B8"
                value={searchText}
                onTouchStart={() => { handleSearchPress(); searchInputRef.current?.focus() }}
                editable={false}
              />
            </View>
          </TouchableOpacity>
        }
        <View style={{ display: "flex", flexDirection: "row" }}>
          <View>
            {!isAdmin(session, session?.user?.accessToken) &&
              <Pressable
                onPress={handleCartPress}
                style={({ pressed }) => [
                  styles.cartIcon,
                  pressed ? styles.pressedStyle : null,
                ]}>
                <View style={styles.iconWrapper}><CartIcon /></View>
                {numberItemsCart > 0 ? (
                  <Animated.View
                    style={{
                      position: "absolute",
                      bottom: 30,
                      left: 15,
                      transform: [{ scale: scaleAnim }],
                    }}
                  >
                    <Badge style={{ backgroundColor: COLOURS.blue, color: "white", fontSize: 9 }}>
                      {numberItemsCart}
                    </Badge>
                  </Animated.View>
                ) : null}
              </Pressable>}
          </View>

          {session &&
            session?.user?.status == "authenticated" &&
            session?.user?.accessToken ? (
            <View>
              <TouchableOpacity
                style={{ marginLeft: 0, marginVertical: "auto" }}
                onPress={handlePressNotification}
              >
                <Notification />
              </TouchableOpacity>
            </View>
          ) : <View>
            <TouchableOpacity
              style={{ marginLeft: 0, marginVertical: "auto" }}
              onPress={() => setLanguageModalVisible(true)}
            >
              <TranslateIcon />
            </TouchableOpacity>
          </View>}
        </View>

        {modalVisible && (
          <LoginCartModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            onLogin={handleLogin}
            AccessFeature="Cart"
          />
        )}
        <LanguagePickerModal
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
        />
      </View>
    </View>
  );
};

export default Search;