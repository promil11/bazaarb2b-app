import AsyncStorage from '@react-native-async-storage/async-storage';
import { DrawerContentScrollView, DrawerItem, useDrawerStatus } from '@react-navigation/drawer';
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Badge } from 'react-native-elements';
import FastImage from 'react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { redirectToPlayStore } from '../../constants/common.constants';
import { logout } from '../../redux/slices/authSlice';
import { setBalanceSheetInfo } from '../../redux/slices/balanceSheet/balanceSheetSlice';
import { resetOrderList } from '../../redux/slices/order/orderSlice';
import { resetProduct, setBrandsChecked, setCategoryFilter } from '../../redux/slices/productSlice/productSlice';
import { setIsLanguageSelected } from '../../redux/slices/translate/translate';
import { setComeFromAdminPanel } from '../../redux/slices/userSlice/userSlice';
import { AppDispatch, RootState } from '../../redux/store';
import { hasPermission, shareLoginLink, getImpersonationLoginLink } from '../../Util/Utilities';
import BannerIcon from '../Icons/Banner/BannerIcon';
import BasketIcon from '../Icons/Basket/BasketIcon';
import BrandIcon from '../Icons/Brand/Brand';
import CategoriesIcon from '../Icons/Categories/CategoriesIcon';
import CouponIcon from '../Icons/Coupon/Coupon';
import CrossIcon from '../Icons/Cross/CrossIcon';
import DownArrowIcon from '../Icons/DownArrow/DownArrow';
import FlavourIcon from '../Icons/Flavour/FlavourIcon';
import LogoutIcon from '../Icons/Logout/Logout';
import OrderIcon from '../Icons/Order/Order';
import OriginIcon from '../Icons/Origin/OriginIcon';
import PolicyIcon from '../Icons/Policy/Policy';
import ProductIcon from '../Icons/Product/ProductIcon';
import RoleIcon from '../Icons/Role/Role';
import SortingIcon from '../Icons/Sorting/SortingIcon';
import TranslateIcon from '../Icons/Translate/Translate';
import UpArrowIcon from '../Icons/UpArrow/UpArrow';
import UpdateIcon from '../Icons/Update/UpdateIcon';
import UserIcon from '../Icons/User/User';
import WishListIcon from '../Icons/WishList/WishListIcon';
import styles from './index';
import LanguagePickerModal from '../LanguagePickerModal/LanguagePickerModal';

const TypedText = Text as any;

const AdminDrawer = (props: any) => {
  const { t } = useTranslation();
  const isDrawerOpen = useDrawerStatus(); // Returns 'open' or 'closed'
  const scrollViewRef: any = useRef(null);
  const dispatch: AppDispatch = useDispatch();
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState('DashboardAdmin');
  const session = useSelector((state: RootState) => state?.auth?.session);

  const getInitials = (name: string) => {
    if (!name) return "AD";
    const parts = name.trim().split(" ");
    return parts.map((p) => p[0]).join("").substring(0, 2).toUpperCase();
  };
  const initialState = {
    dashboardExpand: false,
    categoriesExpand: false,
    brandsExpand: false,
    couponsExpand: false,
    rolesExpand: false,
    ordersExpanded: false,
    productsExpanded: false,
    usersExpanded: false,
    selectedUrl: "",
    bucketExpanded: false,
    WishListExpanded: false
  };
  const [state, dispatchState] = useReducer((prevState: any, action: any) => {
    return { ...initialState, [action.type]: !prevState[action.type] };
  }, initialState);
  const { needUpdateVersion, versionUpdateType }: any = useSelector(
    (state: RootState) => state?.version
  );
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)
  const { dashboardExpand, ordersExpanded, productsExpanded, usersExpanded, categoriesExpand, brandsExpand, couponsExpand, rolesExpand, bucketExpanded, WishListExpanded } = state;

  useEffect(() => {
    if (isDrawerOpen === "open") {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true }); // Scroll to top
    }
  }, [isDrawerOpen]);

  const handleRedirect = async (identifiers: string) => {
    if (session && session.userDetails.userId) {
      const url = await getImpersonationLoginLink(session.userDetails.userId, identifiers)
      Linking.openURL(url).catch((err) => console.error("Failed to open URL:", err));
    }

  };

  const handleSelectItem = (item: string) => {
    setSelectedItem(item);
    props.navigation.navigate(item);
    if (comeFromAdminPanel) {
      dispatch(setComeFromAdminPanel(false))
    }
  };

  const DrawerLabel = ({ label, expand, focused }: any) => (
    <View style={[styles.labelContainer, focused ? styles.selectedItem : null]}>
      <TypedText
        style={[
          styles.drawerItemLabel,
          focused ? styles.selectedLabel : null
        ]}
      >
        {label}
      </TypedText>

    </View>
  );
  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} ref={scrollViewRef} >
      <View style={styles.closeIconContainer}>
        <Pressable onPress={() => props.navigation.closeDrawer()} style={({ pressed }) => [
          styles.buttonCross,
          pressed ? styles.pressedStyleCross : null,
        ]}>
          <View style={styles.iconWrapper}>
            <CrossIcon />
          </View>
        </Pressable>
      </View>
      <View style={styles.logoContainer}>
        <FastImage
          source={require("../../assets/images/BazaarAppLogo.png")}
          style={styles.logo}
        />
      </View>
      <View style={styles.profileContainer}>
        <View style={styles.profileAvatar}>
          <TypedText style={styles.profileAvatarText}>
            {getInitials(session?.userDetails?.name || session?.user?.name || "Admin")}
          </TypedText>
        </View>
        <View style={styles.profileInfo}>
          <TypedText style={styles.profileName} numberOfLines={1}>
            {session?.userDetails?.name || session?.user?.name || "Admin"}
          </TypedText>
          <TypedText style={styles.profileEmail} numberOfLines={1}>
            {session?.userDetails?.email || "admin@bazaar.com"}
          </TypedText>
        </View>
      </View>
      <View>
        <View>



          {hasPermission("view-user", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <UserIcon />
                  <DrawerLabel
                    label={t("adminMenu.users")}
                    iconName="people"
                    focused={selectedItem === 'Users'}
                    expand={usersExpanded}
                  />
                  <View style={styles.arrowIcon}>{usersExpanded ? <UpArrowIcon /> : <DownArrowIcon />}</View>
                </View>
              )}
              onPress={() => dispatchState({ type: 'usersExpanded' })}
            />}
          {usersExpanded && (
            <View style={styles.nestedItemsContainer}>
              {hasPermission("view-user", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'UserAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      {t("adminMenu.subUsers.usersList")}
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('UserAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'UserAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
            </View>
          )}

          {hasPermission("view-order", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <OrderIcon />
                  <DrawerLabel
                    label={t("adminMenu.orders")}
                    iconName="receipt"
                    focused={selectedItem === 'Orders'}
                    expand={ordersExpanded}
                  />
                  <View style={styles.arrowIcon}>{ordersExpanded ? <UpArrowIcon /> : <DownArrowIcon />}</View>

                </View>
              )}
              onPress={() => dispatchState({ type: 'ordersExpanded' })}
            />}
          {ordersExpanded && (
            <View style={styles.nestedItemsContainer}>
              {hasPermission("view-order", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'OrderAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      {t("adminMenu.subOrders.ordersList")}
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('OrderAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'OrderAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
            </View>
          )}


          {hasPermission("view-product", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <ProductIcon />
                  <DrawerLabel
                    label={t("adminMenu.products")}
                    iconName="local-offer"
                    focused={selectedItem === 'Products'}
                    expand={productsExpanded}
                  />
                  <View style={styles.arrowIcon}>{productsExpanded ? <UpArrowIcon /> : <DownArrowIcon />}</View>
                </View>
              )}
              onPress={() => dispatchState({ type: 'productsExpanded' })}
            />}

          {productsExpanded && (
            <View style={styles.nestedItemsContainer}>
              {hasPermission("view-product", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'ProductAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      {t("adminMenu.subProducts.productList")}
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('ProductAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'ProductAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
              {hasPermission("view-expiry-rules", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'ExpiryRulesAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      Expiry Rules
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('ExpiryRulesAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'ExpiryRulesAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
            </View>
          )}


          {hasPermission("view-bucket", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <BasketIcon />
                  <DrawerLabel
                    label={t("adminMenu.basket")}
                    iconName="local-offer"
                    focused={selectedItem === 'Buckets'}
                    expand={bucketExpanded}
                  />
                  <View style={styles.arrowIcon}>{bucketExpanded ? <UpArrowIcon /> : <DownArrowIcon />}</View>
                </View>
              )}
              onPress={() => dispatchState({ type: 'bucketExpanded' })}
            />}

          {bucketExpanded && (
            <View style={styles.nestedItemsContainer}>
              {hasPermission("view-bucket", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'BasketPendingAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      {t("adminMenu.basketPending.basketPending")}
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('BasketPendingAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'BasketPendingAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
            </View>
          )}

          {hasPermission("view-wishlist", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <WishListIcon />
                  <DrawerLabel
                    label={t("adminMenu.wishlist")}
                    iconName="local-offer"
                    focused={selectedItem === 'Wishlist'}
                    expand={WishListExpanded}
                  />
                  <View style={styles.arrowIcon}>{WishListExpanded ? <UpArrowIcon /> : <DownArrowIcon />}</View>
                </View>
              )}
              onPress={() => dispatchState({ type: 'WishListExpanded' })}
            />}

          {WishListExpanded && (
            <View style={styles.nestedItemsContainer}>
              {hasPermission("view-wishlist", session?.user?.alias) &&
                <DrawerItem
                  label={() => (
                    <TypedText style={[
                      styles.nestedItemText,
                      selectedItem === 'WishlistPendingAdmin' && { color: '#2563EB', fontWeight: '700' }
                    ]}>
                      {t("adminMenu.wishlistPending.wishlistPending")}
                    </TypedText>
                  )}
                  onPress={() => handleSelectItem('WishlistPendingAdmin')}
                  style={[
                    styles.nestedItem,
                    selectedItem === 'WishlistPendingAdmin' && { backgroundColor: '#EFF6FF' }
                  ]}
                />}
            </View>
          )}


          {hasPermission("view-categories", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <CategoriesIcon />
                  <DrawerLabel
                    label={t("adminMenu.categories")}
                    iconName="category"
                    focused={selectedItem === 'Categories'}
                  />
                </View>
              )}
              onPress={() => handleRedirect('categories')}
            />
          }
          {hasPermission("view-brand", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <BrandIcon />
                  <DrawerLabel
                    label={t("adminMenu.brands")}
                    iconName="branding-watermark"
                    focused={selectedItem === 'Brands'}
                  />
                </View>
              )}
              onPress={() => handleRedirect('brands')}
            />}

          {hasPermission("view-product-requests", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <ProductIcon />
                  <DrawerLabel
                    label={t("adminMenu.ProductRequests")}
                    iconName="card-giftcard"
                    focused={selectedItem === 'product-requests'}
                  />
                </View>
              )}
              onPress={() => handleRedirect('product-requests')}
            />}

          {/* {hasPermission("view-inventory", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <ProductIcon />
                  <DrawerLabel
                    label={t("adminMenu.Inventory")}
                    iconName="card-giftcard"
                    focused={selectedItem === 'inventory'}
                  />
                </View>
              )}
              onPress={() => handleRedirect('inventory')}
            />} */}

          {hasPermission("view-coupon", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <CouponIcon />
                  <DrawerLabel
                    label={t("adminMenu.coupons")}
                    iconName="card-giftcard"
                    focused={selectedItem === 'Coupons'}
                  />
                </View>
              )}
              onPress={() => handleRedirect('coupons')}
            />}
          {hasPermission("view-role", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <RoleIcon />
                  <DrawerLabel
                    label={t("adminMenu.roles")}
                    iconName="security"
                    focused={selectedItem === 'Roles'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('roles')}
            />}

          {hasPermission("view-banner", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <BannerIcon />
                  <DrawerLabel
                    label={t("adminMenu.Banners")}
                    iconName="security"
                    focused={selectedItem === 'Banners'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('banners')}
            />}

          {hasPermission("view-origin", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <OriginIcon />
                  <DrawerLabel
                    label={t("adminMenu.Origin")}
                    iconName="security"
                    focused={selectedItem === 'Origin'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('origin')}
            />}

          {hasPermission("view-flavour", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <FlavourIcon />
                  <DrawerLabel
                    label={t("adminMenu.Flavour")}
                    iconName="security"
                    focused={selectedItem === 'Flavour'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('flavour')}
            />}

          {hasPermission("view-account", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <UserIcon />
                  <DrawerLabel
                    label={t("adminMenu.Accounts")}
                    iconName="security"
                    focused={selectedItem === 'Accounts'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('accounts')}
            />}

          {hasPermission("view-filter-rules", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <SortingIcon />
                  <DrawerLabel
                    label={t("adminMenu.CategorySorting")}
                    iconName="security"
                    focused={selectedItem === 'Category Sorting'}
                  />
                </View>

              )}
              onPress={() => handleRedirect('filterRules')}
            />}


          {hasPermission("view-categories", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <TranslateIcon />
                  <DrawerLabel
                    label={t("common.userDashboard.Translate")}
                    iconName="translate"
                    focused={selectedItem === 'LanguageSelectionScreen'}
                  />
                </View>
              )}
              onPress={() => setLanguageModalVisible(true)}
            // onPress={() => {
            // dispatch(setIsLanguageSelected(false));
            // setSelectedItem("LanguageSelectionScreen");
            // props.navigation.navigate("LanguageSelectionScreen");
            // }}
            />}
          {hasPermission("view-categories", session?.user?.alias) &&
            <DrawerItem
              label={({ focused }) => (
                <View style={{ display: "flex", flexDirection: "row" }}>
                  <PolicyIcon />
                  <DrawerLabel
                    label={t("common.userDashboard.policy")}
                    iconName="policy"
                    focused={selectedItem === 'policy'}
                  />
                </View>
              )}
              onPress={() => {
                setSelectedItem('Impressum');
                props.navigation.navigate('Impressum');
              }
              }
            />}
          <DrawerItem
            label={({ focused }) => (
              <View style={{ display: "flex", flexDirection: "row", marginBottom: 15 }}>
                <LogoutIcon />
                <DrawerLabel
                  label={t("adminMenu.logout")}
                  iconName="logout"
                  focused={selectedItem === 'Roles'}
                />
              </View>
            )}
            onPress={() => {
              //@ts-ignore
              dispatch(resetOrderList())
              //@ts-ignore
              dispatch(resetProduct())
              dispatch(setCategoryFilter(null))
              dispatch(setBrandsChecked(null))
              dispatch(logout())
              dispatch(setComeFromAdminPanel(false))
              props.navigation.closeDrawer()
            }}
          />
          {needUpdateVersion && (
            <View style={styles.updateSection}>
              <TouchableOpacity style={styles.updateButton} onPress={() => {
                AsyncStorage.setItem("setToolTip", "true")
                redirectToPlayStore()
              }}>
                <UpdateIcon />
                <View style={styles.badgeContainer}>
                  <Badge
                    status={
                      versionUpdateType?.settingSlug === "minor-update"
                        ? "warning"
                        : "error"
                    }
                    containerStyle={styles.badgeContainer}
                  />
                </View>
                <TypedText style={styles.updateText}>{t("common.navbar.updateNow")}</TypedText>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      <LanguagePickerModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
      />

    </DrawerContentScrollView>
  );
};

export default AdminDrawer;
