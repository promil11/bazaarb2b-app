import { IMAGE_BASE_URL } from '@envModule';
import { useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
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
import { getRelativeTime } from '../../../Util/Utilities';
import AdminDropdown from '../../../components/AdminCommonSearch/AdminDropdown';
import { AdminEmptyState, AnimatedAdminCard } from '../../../components/AdminCommonSearch/AdminUiPrimitives';
import AdminLoading from '../../../components/AdminLoading/AdminLoading';
import CollapsibleHeaderOverlay from '../../../components/AppHeader/CollapsibleHeaderOverlay';
import Header from '../../../components/AppHeader/Header';
import { windowWidth } from '../../../constants/common.constants';
import { getAllBucketLIstProducts, removeDisplayedBasketProduct } from '../../../redux/slices/productSlice/productSlice';
import { getUsersListing } from '../../../redux/slices/userSlice/userSlice';
import { AppDispatch, RootState } from '../../../redux/store';
import ApiService from '../../../services/ApiService';

const BasketPendingAdmin = () => {
  const isTablet = windowWidth >= 600;
  const [isLoading] = useState(false);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { t } = useTranslation();
  const { session } = useSelector((state: RootState) => state?.auth);
  const [userList, setUserList] = useState<any>([]);
  const [selectedUser, setSelectedUser] = useState<any>('');
  const { bucketListProduct, loading } = useSelector(
    (State: RootState) => State.product,
  );
  const user: any = useSelector((state: RootState) => state?.user?.usersList);
  const [userFetchLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const dispatch: AppDispatch = useDispatch();
  const [filteredList, setFilteredList] = useState(bucketListProduct || []);
  const [BucketTotal, setBucketTotal] = useState<any>(0);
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
      dispatch(
        getAllBucketLIstProducts({ config, userId: selectedUser?.value }),
      )
        .unwrap()
        .then(() => {});
    }
  };

  useFocusEffect(
    useCallback(() => {
      resetHeader();
      if (!session?.user?.accessToken) return;

      dispatch(
        getUsersListing({
          config: { accessToken: session.user.accessToken },
          ps: -1,
          showDeleted: false,
        }),
      );
    }, [session?.user?.accessToken, resetHeader]),
  );

  useEffect(() => {
    if (isGoingBackRef.current) return;
    if (Array.isArray(user)) {
      setUserList(
        Array.from(
          new Map(
            user
              .filter((d: any) => d?.userRoleDet?.isAdmin == 0 && d?.status == 1)
              .map((d: any) => ({
                label: `${d?.firstName} ${d?.lastName}(${d?.email})`,
                value: d?.id,
                number: d?.phoneNumber,
                role: d?.userRoleDet?.name?.replace(' ', '_'),
                roleId: d?.userRoleDet?.id,
                email: d?.email,
              }))
              .map((i) => [i.email, i]),
          ).values(),
        ).sort((a, b) => a.label.localeCompare(b.label)),
      );
    }
  }, [user]);

  useEffect(() => {
    dispatch(removeDisplayedBasketProduct([]));
    selectedUser?.value && getAllProducts();
  }, [selectedUser?.value]);

  useEffect(() => {
    if (isGoingBackRef.current) return;
    setFilteredList(bucketListProduct);
    if (selectedUser?.value) {
      let cartTotal = 0;
      bucketListProduct?.length &&
        bucketListProduct?.forEach((cartItem: any) => {
          const product = cartItem.product;
          if (product) {
            let price = 0;
            if (product?.prices) {
              try {
                const decodedPrice = product?.prices || {};
                const roleId = selectedUser?.roleId || 0;
                const productPrice = decodedPrice?.find((item: any) => {
                  if (product?.priceType === 0) {
                    return item?.roleId === 0;
                  } else {
                    return item?.roleId === roleId;
                  }
                });
                price =
                  parseFloat(productPrice?.discount_total_price) ||
                  parseFloat(productPrice?.total_price);
                cartTotal += price * cartItem?.quantity;
              } catch (error) {
                price = 0;
              }
            }
          }
        });

      setBucketTotal(cartTotal || 0);
    }
  }, [bucketListProduct]);

  useEffect(() => {
    if (isGoingBackRef.current) return;
    setLocalLoading(loading);
  }, [loading]);

  const renderItem = ({ item }: any) => {
    const roleId = selectedUser?.roleId || 0;
    const productPrice =
      item?.product?.priceType == 0
        ? item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == 0)
        : item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == roleId) ||
          item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == 0);
    const imageUri = `${IMAGE_BASE_URL}/${
      item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath ||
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
            {item?.product?.name}
          </Text>

          <View style={styles.badgesRow}>
            <View style={styles.pricePill}>
              <Text style={styles.priceValue}>
                {parseFloat(productPrice?.discount_total_price || productPrice?.total_price || 0).toFixed(2)} €
              </Text>
            </View>
            {item?.quantity ? (
              <View style={styles.qtyPill}>
                <Text style={styles.qtyText}>Qty: {item.quantity}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.updatedRow}>
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 6v6l4 2M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"
                stroke="#64748B"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.updatedLabel}>{t('common.LastUpdate')}:</Text>
            <Text style={styles.updatedValue}>{getRelativeTime(item?.createdAt, t)}</Text>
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
              title={t('common.topHeader.UserBasketItem')}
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
                  key={`users-basket-item`}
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
                      {t('common.PleaseSelectUserForCheckBasketItem')}
                    </Text>
                    <Text style={styles.welcomeSubtitle}>
                      Select a customer to view their pending cart items and total value.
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
                              {t('common.BucketListProduct')}
                            </Text>
                            <View style={styles.countBadge}>
                              <Text style={styles.countBadgeText}>
                                {filteredList?.length || 0}
                              </Text>
                            </View>
                          </View>
                          <View
                            style={[
                              styles.totalContainer,
                              { opacity: parseFloat(BucketTotal) > 0 ? 1 : 0 },
                            ]}
                          >
                            <Text style={styles.totalText}>
                              {t('common.BasketTotal')}:{' '}
                              {parseFloat(BucketTotal) > 0
                                ? parseFloat(BucketTotal).toFixed(2)
                                : '0.00'}{' '}
                              €
                            </Text>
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
                            {t('common.FetchingBasket')}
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
                                  d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"
                                  stroke="#223794"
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

            <Modal visible={userFetchLoading} transparent animationType="fade">
              <View style={styles.modalBackground}>
                <View style={styles.modalContentUser}>
                  <ActivityIndicator size="large" color={COLOURS.blue} />
                  <Text style={styles.text}>
                    {t('common.PleaseWaitUserListFetching30Sec')}
                  </Text>
                </View>
              </View>
            </Modal>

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

export default BasketPendingAdmin;

async function getUsersForBucketList({ config }: any) {
  let users = null;
  try {
    const response = await ApiService.get(`/get-User-for-bucketlist`, {}, config);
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
