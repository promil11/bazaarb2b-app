import AsyncStorage from '@react-native-async-storage/async-storage';
import { DrawerContentScrollView, useDrawerStatus } from '@react-navigation/drawer';
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Linking,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Badge } from 'react-native-elements';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import { redirectToPlayStore } from '../../constants/common.constants';
import { logout } from '../../redux/slices/authSlice';
import { resetOrderList } from '../../redux/slices/order/orderSlice';
import { resetProduct, setBrandsChecked, setCategoryFilter } from '../../redux/slices/productSlice/productSlice';
import { setComeFromAdminPanel } from '../../redux/slices/userSlice/userSlice';
import { AppDispatch, RootState } from '../../redux/store';
import { getImpersonationLoginLink, hasPermission } from '../../Util/Utilities';
import BannerIcon from '../Icons/Banner/BannerIcon';
import BasketIcon from '../Icons/Basket/BasketIcon';
import BrandIcon from '../Icons/Brand/Brand';
import CategoriesIcon from '../Icons/Categories/CategoriesIcon';
import CouponIcon from '../Icons/Coupon/Coupon';
import FlavourIcon from '../Icons/Flavour/FlavourIcon';
import LogoutIcon from '../Icons/Logout/Logout';
import OrderIcon from '../Icons/Order/Order';
import OriginIcon from '../Icons/Origin/OriginIcon';
import PolicyIcon from '../Icons/Policy/Policy';
import ProductIcon from '../Icons/Product/ProductIcon';
import RoleIcon from '../Icons/Role/Role';
import SortingIcon from '../Icons/Sorting/SortingIcon';
import TranslateIcon from '../Icons/Translate/Translate';
import UpdateIcon from '../Icons/Update/UpdateIcon';
import UserIcon from '../Icons/User/User';
import WishListIcon from '../Icons/WishList/WishListIcon';
import LanguagePickerModal from '../LanguagePickerModal/LanguagePickerModal';
import styles from './index';

const TypedText = Text as any;

const AnimatedChevron = ({ expanded }: { expanded: boolean }) => {
  const rotateAnim = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: expanded ? 1 : 0,
      duration: 200,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [expanded, rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path
          d="m6 9 6 6 6-6"
          stroke={expanded ? '#223794' : '#64748B'}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
};

const ExternalArrowIcon = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 17 17 7M10 7h7v7"
      stroke="#94A3B8"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const DrawerMenuRow = ({
  icon,
  label,
  active = false,
  expanded,
  external = false,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  expanded?: boolean;
  external?: boolean;
  onPress: () => void;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      friction: 8,
      tension: 120,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.78}
        onPressIn={() => animateScale(0.98)}
        onPressOut={() => animateScale(1)}
        onPress={onPress}
        style={[styles.menuRow, (active || expanded) && styles.menuRowActive]}
      >
        <View style={[styles.iconBadge, (active || expanded) && styles.iconBadgeActive]}>
          {icon}
        </View>
        <TypedText
          style={[styles.drawerItemLabel, (active || expanded) && styles.selectedLabel]}
          numberOfLines={1}
        >
          {label}
        </TypedText>
        {typeof expanded === 'boolean' ? <AnimatedChevron expanded={expanded} /> : null}
        {external ? <ExternalArrowIcon /> : null}
      </TouchableOpacity>
    </Animated.View>
  );
};

const AnimatedAccordionGroup = ({
  visible,
  children,
}: {
  visible: boolean;
  children: React.ReactNode;
}) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [visible, anim]);

  if (!visible) return null;

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-6, 0],
  });

  return (
    <Animated.View
      style={[
        styles.nestedItemsContainer,
        { opacity: anim, transform: [{ translateY }] },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const SubMenuItem = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    style={[styles.nestedItem, active && styles.nestedItemActive]}
  >
    <View style={[styles.nestedDot, active && styles.nestedDotActive]} />
    <TypedText
      style={[styles.nestedItemText, active && styles.nestedItemTextActive]}
      numberOfLines={1}
    >
      {label}
    </TypedText>
  </TouchableOpacity>
);

const AdminDrawer = (props: any) => {
  const { t } = useTranslation();
  const isDrawerOpen = useDrawerStatus();
  const scrollViewRef: any = useRef(null);
  const dispatch: AppDispatch = useDispatch();
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState('DashboardAdmin');
  const session = useSelector((state: RootState) => state?.auth?.session);

  const activeRouteName = props?.state?.routeNames?.[props?.state?.index] || selectedItem;

  const getInitials = (name: string) => {
    if (!name) return 'AD';
    const parts = name.trim().split(' ').filter(Boolean);
    return parts.map((p) => p[0]).join('').substring(0, 2).toUpperCase() || 'AD';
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
    selectedUrl: '',
    bucketExpanded: false,
    WishListExpanded: false,
  };

  const [state, dispatchState] = useReducer((prevState: any, action: any) => {
    return { ...initialState, [action.type]: !prevState[action.type] };
  }, initialState);

  const { needUpdateVersion, versionUpdateType }: any = useSelector(
    (state: RootState) => state?.version,
  );
  const comeFromAdminPanel = useSelector(
    (state: RootState) => state.user.comeFromAdminPanel,
  );
  const {
    ordersExpanded,
    productsExpanded,
    usersExpanded,
    bucketExpanded,
    WishListExpanded,
  } = state;

  useEffect(() => {
    if (isDrawerOpen === 'open') {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, [isDrawerOpen]);

  const handleRedirect = async (identifiers: string) => {
    if (session && session.userDetails.userId) {
      const url = await getImpersonationLoginLink(session.userDetails.userId, identifiers);
      Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
    }
  };

  const handleSelectItem = (item: string) => {
    setSelectedItem(item);
    props.navigation.navigate(item);
    if (comeFromAdminPanel) {
      dispatch(setComeFromAdminPanel(false));
    }
  };

  const alias = session?.user?.alias;
  const adminDisplayName =
    session?.userDetails?.name ||
    session?.user?.name ||
    [session?.userDetails?.firstName, session?.userDetails?.lastName]
      .filter(Boolean)
      .join(' ') ||
    'Admin';
  const adminEmail =
    session?.userDetails?.email || 'admin@bazaar.com';

  const hasOperationsSection =
    hasPermission('view-user', alias) ||
    hasPermission('view-order', alias) ||
    hasPermission('view-product', alias) ||
    hasPermission('view-bucket', alias) ||
    hasPermission('view-wishlist', alias);

  const hasCatalogToolsSection =
    hasPermission('view-categories', alias) ||
    hasPermission('view-brand', alias) ||
    hasPermission('view-product-requests', alias) ||
    hasPermission('view-coupon', alias) ||
    hasPermission('view-role', alias) ||
    hasPermission('view-banner', alias) ||
    hasPermission('view-origin', alias) ||
    hasPermission('view-flavour', alias) ||
    hasPermission('view-account', alias) ||
    hasPermission('view-filter-rules', alias);

  return (
    <View style={styles.root}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ref={scrollViewRef}
      >
        <LinearGradient colors={['#EEF2FF', '#F8FAFC']} style={styles.headerGradient}>
          <View style={styles.topBar}>
            <View style={styles.logoWrap}>
              <View style={styles.logoFrame}>
                <FastImage
                  source={require('../../assets/images/BazaarAppLogo.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.adminPill}>
                <TypedText style={styles.adminPillText}>Admin</TypedText>
              </View>
            </View>

            <Pressable
              onPress={() => props.navigation.closeDrawer()}
              style={({ pressed }) => [
                styles.buttonCross,
                pressed ? styles.pressedStyleCross : null,
              ]}
            >
              <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M18 6 6 18M6 6l12 12"
                  stroke="#475569"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
              </Svg>
            </Pressable>
          </View>

          <View style={styles.profileContainer}>
            <View style={styles.profileAvatar}>
              <TypedText style={styles.profileAvatarText}>
                {getInitials(adminDisplayName)}
              </TypedText>
            </View>
            <View style={styles.profileInfo}>
              <TypedText style={styles.profileName} numberOfLines={1}>
                {adminDisplayName}
              </TypedText>
              <TypedText style={styles.profileEmail} numberOfLines={1}>
                {adminEmail}
              </TypedText>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.menuBody}>
          {hasOperationsSection && (
            <TypedText style={styles.sectionLabel}>Operations</TypedText>
          )}

          {hasPermission('view-user', alias) && (
            <>
              <DrawerMenuRow
                icon={<UserIcon />}
                label={t('adminMenu.users')}
                active={activeRouteName === 'UserAdmin' || selectedItem === 'UserAdmin'}
                expanded={usersExpanded}
                onPress={() => dispatchState({ type: 'usersExpanded' })}
              />
              <AnimatedAccordionGroup visible={usersExpanded}>
                <SubMenuItem
                  label={t('adminMenu.subUsers.usersList')}
                  active={activeRouteName === 'UserAdmin' || selectedItem === 'UserAdmin'}
                  onPress={() => handleSelectItem('UserAdmin')}
                />
              </AnimatedAccordionGroup>
            </>
          )}

          {hasPermission('view-order', alias) && (
            <>
              <DrawerMenuRow
                icon={<OrderIcon />}
                label={t('adminMenu.orders')}
                active={activeRouteName === 'OrderAdmin' || selectedItem === 'OrderAdmin'}
                expanded={ordersExpanded}
                onPress={() => dispatchState({ type: 'ordersExpanded' })}
              />
              <AnimatedAccordionGroup visible={ordersExpanded}>
                <SubMenuItem
                  label={t('adminMenu.subOrders.ordersList')}
                  active={activeRouteName === 'OrderAdmin' || selectedItem === 'OrderAdmin'}
                  onPress={() => handleSelectItem('OrderAdmin')}
                />
              </AnimatedAccordionGroup>
            </>
          )}

          {hasPermission('view-product', alias) && (
            <>
              <DrawerMenuRow
                icon={<ProductIcon />}
                label={t('adminMenu.products')}
                active={
                  activeRouteName === 'ProductAdmin' ||
                  activeRouteName === 'ExpiryRulesAdmin' ||
                  selectedItem === 'ProductAdmin' ||
                  selectedItem === 'ExpiryRulesAdmin'
                }
                expanded={productsExpanded}
                onPress={() => dispatchState({ type: 'productsExpanded' })}
              />
              <AnimatedAccordionGroup visible={productsExpanded}>
                <SubMenuItem
                  label={t('adminMenu.subProducts.productList')}
                  active={activeRouteName === 'ProductAdmin' || selectedItem === 'ProductAdmin'}
                  onPress={() => handleSelectItem('ProductAdmin')}
                />
                {hasPermission('view-expiry-rules', alias) && (
                  <SubMenuItem
                    label={t('adminMenu.subProducts.ExpiryRules')}
                    active={
                      activeRouteName === 'ExpiryRulesAdmin' ||
                      selectedItem === 'ExpiryRulesAdmin'
                    }
                    onPress={() => handleSelectItem('ExpiryRulesAdmin')}
                  />
                )}
              </AnimatedAccordionGroup>
            </>
          )}

          {hasPermission('view-bucket', alias) && (
            <>
              <DrawerMenuRow
                icon={<BasketIcon />}
                label={t('adminMenu.basket')}
                active={
                  activeRouteName === 'BasketPendingAdmin' ||
                  selectedItem === 'BasketPendingAdmin'
                }
                expanded={bucketExpanded}
                onPress={() => dispatchState({ type: 'bucketExpanded' })}
              />
              <AnimatedAccordionGroup visible={bucketExpanded}>
                <SubMenuItem
                  label={t('adminMenu.basketPending.basketPending')}
                  active={
                    activeRouteName === 'BasketPendingAdmin' ||
                    selectedItem === 'BasketPendingAdmin'
                  }
                  onPress={() => handleSelectItem('BasketPendingAdmin')}
                />
              </AnimatedAccordionGroup>
            </>
          )}

          {hasPermission('view-wishlist', alias) && (
            <>
              <DrawerMenuRow
                icon={<WishListIcon />}
                label={t('adminMenu.wishlist')}
                active={
                  activeRouteName === 'WishlistPendingAdmin' ||
                  selectedItem === 'WishlistPendingAdmin'
                }
                expanded={WishListExpanded}
                onPress={() => dispatchState({ type: 'WishListExpanded' })}
              />
              <AnimatedAccordionGroup visible={WishListExpanded}>
                <SubMenuItem
                  label={t('adminMenu.wishlistPending.wishlistPending')}
                  active={
                    activeRouteName === 'WishlistPendingAdmin' ||
                    selectedItem === 'WishlistPendingAdmin'
                  }
                  onPress={() => handleSelectItem('WishlistPendingAdmin')}
                />
              </AnimatedAccordionGroup>
            </>
          )}

          {hasCatalogToolsSection && (
            <TypedText style={styles.sectionLabel}>Catalog & Settings</TypedText>
          )}

          {hasPermission('view-categories', alias) && (
            <DrawerMenuRow
              icon={<CategoriesIcon />}
              label={t('adminMenu.categories')}
              external
              onPress={() => handleRedirect('categories')}
            />
          )}

          {hasPermission('view-brand', alias) && (
            <DrawerMenuRow
              icon={<BrandIcon />}
              label={t('adminMenu.brands')}
              external
              onPress={() => handleRedirect('brands')}
            />
          )}

          {hasPermission('view-product-requests', alias) && (
            <DrawerMenuRow
              icon={<ProductIcon />}
              label={t('adminMenu.ProductRequests')}
              external
              onPress={() => handleRedirect('product-requests')}
            />
          )}

          {hasPermission('view-coupon', alias) && (
            <DrawerMenuRow
              icon={<CouponIcon />}
              label={t('adminMenu.coupons')}
              external
              onPress={() => handleRedirect('coupons')}
            />
          )}

          {hasPermission('view-role', alias) && (
            <DrawerMenuRow
              icon={<RoleIcon />}
              label={t('adminMenu.roles')}
              external
              onPress={() => handleRedirect('roles')}
            />
          )}

          {hasPermission('view-banner', alias) && (
            <DrawerMenuRow
              icon={<BannerIcon />}
              label={t('adminMenu.Banners')}
              external
              onPress={() => handleRedirect('banners')}
            />
          )}

          {hasPermission('view-origin', alias) && (
            <DrawerMenuRow
              icon={<OriginIcon />}
              label={t('adminMenu.Origin')}
              external
              onPress={() => handleRedirect('origin')}
            />
          )}

          {hasPermission('view-flavour', alias) && (
            <DrawerMenuRow
              icon={<FlavourIcon />}
              label={t('adminMenu.Flavour')}
              external
              onPress={() => handleRedirect('flavour')}
            />
          )}

          {hasPermission('view-account', alias) && (
            <DrawerMenuRow
              icon={<UserIcon />}
              label={t('adminMenu.Accounts')}
              external
              onPress={() => handleRedirect('accounts')}
            />
          )}

          {hasPermission('view-filter-rules', alias) && (
            <DrawerMenuRow
              icon={<SortingIcon />}
              label={t('adminMenu.CategorySorting')}
              external
              onPress={() => handleRedirect('filterRules')}
            />
          )}

          {hasPermission('view-categories', alias) && (
            <>
              <TypedText style={styles.sectionLabel}>Preferences</TypedText>
              <DrawerMenuRow
                icon={<TranslateIcon />}
                label={t('common.userDashboard.Translate')}
                onPress={() => setLanguageModalVisible(true)}
              />
              <DrawerMenuRow
                icon={<PolicyIcon />}
                label={t('common.userDashboard.policy')}
                active={activeRouteName === 'Impressum' || selectedItem === 'Impressum'}
                onPress={() => {
                  setSelectedItem('Impressum');
                  props.navigation.navigate('Impressum');
                }}
              />
            </>
          )}
        </View>

        <View style={styles.footerWrap}>
          {needUpdateVersion && (
            <View style={styles.updateSection}>
              <TouchableOpacity
                style={styles.updateButton}
                activeOpacity={0.8}
                onPress={() => {
                  AsyncStorage.setItem('setToolTip', 'true');
                  redirectToPlayStore();
                }}
              >
                <View>
                  <UpdateIcon />
                  <View style={styles.badgeContainer}>
                    <Badge
                      status={
                        versionUpdateType?.settingSlug === 'minor-update'
                          ? 'warning'
                          : 'error'
                      }
                      containerStyle={styles.badgeContainer}
                    />
                  </View>
                </View>
                <TypedText style={styles.updateText}>
                  {t('common.navbar.updateNow')}
                </TypedText>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.78}
            onPress={() => {
              //@ts-ignore
              dispatch(resetOrderList());
              //@ts-ignore
              dispatch(resetProduct());
              dispatch(setCategoryFilter(null));
              dispatch(setBrandsChecked(null));
              dispatch(logout());
              dispatch(setComeFromAdminPanel(false));
              props.navigation.closeDrawer();
            }}
          >
            <View style={styles.logoutIconBadge}>
              <LogoutIcon />
            </View>
            <TypedText style={styles.logoutText}>{t('adminMenu.logout')}</TypedText>
          </TouchableOpacity>
        </View>

        <LanguagePickerModal
          visible={languageModalVisible}
          onClose={() => setLanguageModalVisible(false)}
        />
      </DrawerContentScrollView>
    </View>
  );
};

export default AdminDrawer;
