import { IMAGE_BASE_URL } from '@envModule';
import { useFocusEffect, useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Modal,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import { COLOURS } from '../../../Util/Color';
import { useCollapsibleHeader } from '../../../Util/useCollapsibleHeader';
import AdminDropdown from '../../../components/AdminCommonSearch/AdminDropdown';
import { AdminEmptyState, AnimatedAdminCard } from '../../../components/AdminCommonSearch/AdminUiPrimitives';
import AdminLoading from '../../../components/AdminLoading/AdminLoading';
import CollapsibleHeaderOverlay from '../../../components/AppHeader/CollapsibleHeaderOverlay';
import Header from '../../../components/AppHeader/Header';
import { windowWidth } from '../../../constants/common.constants';
import { getAllWishlistProducts, removeDisplayedWishlistProduct } from '../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../redux/store';
import ApiService from '../../../services/ApiService';

const WishlistPendingAdmin = () => {
  const isTablet = windowWidth >= 600;
  const [isLoading] = useState(false);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { t } = useTranslation();
  const { session } = useSelector((state: RootState) => state?.auth);
  const [userList, setUserList] = useState<any>([]);
  const [selectedUser, setSelectedUser] = useState<any>('');
  const { wishlistProduct, loading } = useSelector(
    (state: RootState) => state.product,
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const dispatch: AppDispatch = useDispatch();
  const [filteredList, setFilteredList] = useState(wishlistProduct || []);
  const [localLoading, setLocalLoading] = useState(false);
  const [subBarHeight, setSubBarHeight] = useState(98);
  const isGoingBackRef = useRef(false);

  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(60);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  useEffect(() => {
    const unsubscribe = (navigation as any).addListener('beforeRemove', () => {
      isGoingBackRef.current = true;
    });
    return unsubscribe;
  }, [navigation]);

  const openModal = (imageUrl: any) => {
    setSelectedImage(imageUrl);
    setModalVisible(true);
  };

  const getAllProducts = async () => {
    if (
      session &&
      session?.user?.status === 'authenticated' &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
        'x-skip-log': true,
      };
      dispatch(getAllWishlistProducts({ config, userId: selectedUser?.value }));
    }
  };

  useEffect(() => {
    dispatch(removeDisplayedWishlistProduct([]));
    getAllProducts();
  }, [selectedUser?.value]);

  useEffect(() => {
    if (isGoingBackRef.current) return;
    setFilteredList(wishlistProduct);
  }, [wishlistProduct]);

  useEffect(() => {
    if (isGoingBackRef.current) return;
    setLocalLoading(loading);
  }, [loading]);

  let userListData: any = [];

  useEffect(() => {
    const fetchuserList = async () => {
      if (session?.user?.accessToken) {
        const config = {
          accessToken: session?.user?.accessToken,
          'x-skip-log': true,
        };
        userListData =
          (await getUsersForWishlist({ config, showDeleted: false })) || [];
      }
      if (Array.isArray(userListData)) {
        const list: any = userListData
          ?.filter(
            (data: any) => data?.userRoleDet?.[0]?.isAdmin == 0 && data?.status == 1,
          )
          ?.map((data: any) => ({
            label: `${data?.firstName} ${data?.lastName}`,
            value: data?.id,
            number: data?.phoneNumber,
            role: data?.userRoleDet?.[0]?.name?.replace(' ', '_'),
            email: data?.email,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
        setUserList(list);
      }
    };
    fetchuserList();
  }, []);

  const renderItem = ({ item }: any) => {
    const imageUri = `${IMAGE_BASE_URL}/${
      item?.images?.find((image: any) => image?.primaryImage)?.imagePath ||
      item?.product?.images?.[0]?.imagePath ||
      'images/default-pro.jpg'
    }`;
    return (
      <AnimatedAdminCard style={styles.card}>
        <TouchableOpacity
          style={styles.thumbBox}
          activeOpacity={0.8}
          onPress={() => openModal(imageUri)}
        >
          <FastImage
            style={styles.image}
            source={{
              uri: imageUri,
              cache: FastImage.cacheControl.immutable,
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {item?.product?.name || item?.name}
          </Text>
          <View style={styles.savedTag}>
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="#E11D48">
              <Path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </Svg>
            <Text style={styles.savedTagText}>Wishlisted</Text>
          </View>
        </View>
      </AnimatedAdminCard>
    );
  };

  const hasSelectedUser = Object.keys(selectedUser || {})?.length > 0;

  return (
    <View style={styles.screen}>
      {isLoading ? (
        <AdminLoading title={`${t('loading.PleaseWaitLoading')}...`} />
      ) : (
        <>
          <CollapsibleHeaderOverlay
            headerTranslateY={headerTranslateY}
            headerOpacity={headerOpacity}
            onLayout={onHeaderLayout}
          >
            <Header
              title={t('common.topHeader.UserWishListItem')}
              onScreenChange={() => navigation.goBack()}
            />
          </CollapsibleHeaderOverlay>

          <Animated.View
            onLayout={(e: LayoutChangeEvent) => {
              const h = Math.round(e.nativeEvent.layout.height);
              if (h > 0 && Math.abs(h - subBarHeight) > 1) {
                setSubBarHeight(h);
              }
            }}
            style={[
              styles.stickySubBar,
              {
                top: headerHeight,
                transform: [{ translateY: headerTranslateY }],
              },
            ]}
          >
            <View style={styles.maxWidthInner}>
              <View style={styles.selectorCard}>
                <View style={styles.selectorLabelRow}>
                  <View style={styles.selectorLabelLeft}>
                    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
                        stroke="#223794"
                        strokeWidth={2}
                        strokeLinecap="round"
                      />
                    </Svg>
                    <Text style={styles.selectorLabel}>Select Customer</Text>
                  </View>
                  {hasSelectedUser ? (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>
                        {filteredList?.length || 0} items
                      </Text>
                    </View>
                  ) : null}
                </View>

                <AdminDropdown
                  key={`users-WishList-item`}
                  style={styles.dropdownTrigger}
                  data={userList}
                  labelField="label"
                  valueField="value"
                  placeholder={`${t('adminMenu.orderSection.createOrderForm.EnterUserName')} `}
                  search
                  searchPlaceholder={t('placholders.searchPlaceholder')}
                  value={selectedUser}
                  onChange={(item: any) => {
                    setSelectedUser(item);
                  }}
                  autoScroll={false}
                />
              </View>
            </View>
          </Animated.View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            enabled={Platform.OS === 'ios'}
            style={{ flex: 1 }}
          >
            <View style={styles.container}>
              <View style={{ flex: 1 }}>
                {/* Always mounted — opacity controls visibility to avoid Fabric child-removal crash */}
                <View
                  style={[
                    styles.welcomeContainer,
                    {
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      paddingTop: headerHeight + subBarHeight + 12,
                      opacity: hasSelectedUser ? 0 : 1,
                    },
                  ]}
                  pointerEvents={hasSelectedUser ? 'none' : 'auto'}
                >
                  <View style={styles.welcomeCard}>
                    <View style={styles.welcomeImageHalo}>
                      <Image
                        source={require('../../../assets/images/grocery-store.png')}
                        style={styles.welcomeImage}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.welcomeTitle}>
                      {t('common.PleaseSelectUserForCheckWishListItem')}
                    </Text>
                    <Text style={styles.welcomeSubtitle}>
                      Select a customer to view their pending wishlist items.
                    </Text>
                  </View>
                </View>

                <View
                  style={{ flex: 1, opacity: hasSelectedUser ? 1 : 0 }}
                  pointerEvents={hasSelectedUser ? 'auto' : 'none'}
                >
                  <FlatList
                    data={filteredList}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => String(item.id)}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    contentContainerStyle={[
                      styles.list,
                      { paddingTop: headerHeight + subBarHeight + 12 },
                    ]}
                    showsVerticalScrollIndicator={false}
                    removeClippedSubviews={false}
                    ListHeaderComponent={
                      <View style={styles.maxWidthInner}>
                        <View style={styles.basketHeaderCard}>
                          <View style={styles.summaryLeft}>
                            <Text style={styles.subHeading}>
                              {t('common.WishListListProduct')}
                            </Text>
                            <View style={styles.countBadge}>
                              <Text style={styles.countBadgeText}>
                                {filteredList?.length || 0}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.heartBadgePill}>
                            <Svg width={12} height={12} viewBox="0 0 24 24" fill="#E11D48">
                              <Path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </Svg>
                            <Text style={styles.heartBadgeText}>Pending</Text>
                          </View>
                        </View>
                      </View>
                    }
                    ListEmptyComponent={
                      <View style={{ alignItems: 'center', paddingTop: 24 }}>
                        <View
                          style={{ opacity: localLoading ? 1 : 0, alignItems: 'center' }}
                          pointerEvents={localLoading ? 'auto' : 'none'}
                        >
                          <ActivityIndicator size="large" color={COLOURS.blue} />
                          <Text
                            style={{
                              color: '#64748B',
                              fontSize: isTablet ? 16 : 14,
                              fontWeight: '600',
                              marginTop: 8,
                            }}
                          >
                            Fetching WishList...
                          </Text>
                        </View>
                        <View
                          style={{
                            opacity: localLoading ? 0 : 1,
                            width: '100%',
                            maxWidth: 420,
                            marginTop: -40,
                          }}
                        >
                          <AdminEmptyState
                            title={t('common.NoProductFound')}
                            icon={
                              <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                                <Path
                                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                                  stroke="#E11D48"
                                  strokeWidth={1.8}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </Svg>
                            }
                          />
                        </View>
                      </View>
                    }
                  />
                </View>
              </View>
            </View>

            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    activeOpacity={0.75}
                    onPress={() => setModalVisible(false)}
                  >
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M18 6 6 18M6 6l12 12"
                        stroke="#475569"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                    </Svg>
                  </TouchableOpacity>

                  {selectedImage && (
                    <Image
                      style={styles.fullImage}
                      source={{ uri: selectedImage }}
                      resizeMode="contain"
                    />
                  )}
                </View>
              </View>
            </Modal>
          </KeyboardAvoidingView>
        </>
      )}
    </View>
  );
};

export default WishlistPendingAdmin;

export async function getUsersForWishlist({ config }: any) {
  let users = null;
  try {
    const response = await ApiService.get(`/get-User-for-wishlist`, {}, config);
    const data = await response.json();
    if (data?.status === 1 && data?.data) {
      users = data?.data;
    } else if (data?.status === 0) {
      users = data?.message || [];
    }
  } catch (error) {
    users = [];
  }
  return users;
}
