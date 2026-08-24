import { IMAGE_BASE_URL } from '@envModule'
import { useNavigation } from '@react-navigation/core'
import { DrawerNavigationProp } from '@react-navigation/drawer'
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from "react-i18next"
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Text, TouchableOpacity, View } from 'react-native'
import { Dropdown } from 'react-native-element-dropdown'
// import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import styles from '.'
import { COLOURS } from '../../../Util/Color'
import { getRelativeTime } from '../../../Util/Utilities'
import Header from '../../../components/AppHeader/Header'
import CrossIcon from '../../../components/Icons/Cross/CrossIcon'
import { windowWidth } from '../../../constants/common.constants'
import AdminLoading from '../../../components/AdminLoading/AdminLoading'
import { getAllBucketLIstProducts, removeDisplayedBasketProduct } from '../../../redux/slices/productSlice/productSlice'
import { getUsersListing } from '../../../redux/slices/userSlice/userSlice'
import { AppDispatch, RootState } from '../../../redux/store'
import ApiService from '../../../services/ApiService'
import FastImage from 'react-native-fast-image'

const BasketPendingAdmin = () => {
  const isTablet = windowWidth >= 600
  // const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { t } = useTranslation()
  const { session } = useSelector((state: RootState) => state?.auth);
  const [userList, setUserList] = useState<any>([])
  const [selectedUser, setSelectedUser] = useState<any>("");
  const { bucketListProduct, loading } = useSelector(
    (State: RootState) => State.product
  );
  const user: any = useSelector((state: RootState) => state?.user?.usersList);
  const [userFetchLoading, setUserFetchLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const dispatch: AppDispatch = useDispatch();
  const [filteredList, setFilteredList] = useState(bucketListProduct || []);
  const [BucketTotal, setBucketTotal] = useState<any>(0);
  const [localLoading, setLocalLoading] = useState(false);
  const isGoingBackRef = useRef(false);

  useEffect(() => {
    const unsubscribe = (navigation as any).addListener('beforeRemove', () => {
      isGoingBackRef.current = true;
    });
    return unsubscribe;
  }, [navigation]);

  const openModal = (imageUrl: any) => {
    setSelectedImage(imageUrl); // Set the image URL
    setModalVisible(true); // Show the modal
  };
  const getAllProducts = async () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
        "x-skip-log": true,
      };
      dispatch(
        getAllBucketLIstProducts({ config, userId: selectedUser?.value })
      ).unwrap().then((res) => {
      });
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!session?.user?.accessToken) return;

      dispatch(
        getUsersListing({
          config: { accessToken: session.user.accessToken },
          ps: -1,
          showDeleted: false,
        })
      );
    }, [session?.user?.accessToken])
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
                role: d?.userRoleDet?.name?.replace(" ", "_"),
                roleId: d?.userRoleDet?.id,
                email: d?.email,
              }))
              .map((i) => [i.email, i])
          ).values()
        ).sort((a, b) => a.label.localeCompare(b.label))
      );
    }
  }, [user])

  useEffect(() => {
    dispatch(removeDisplayedBasketProduct([]))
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
                let productPrice = decodedPrice?.find((item: any) => {
                  if (product?.priceType === 0) {
                    return item?.roleId === 0;
                  } else {
                    return item?.roleId === roleId;
                  }
                });
                price =
                  parseFloat(productPrice?.discount_total_price) ||
                  parseFloat(productPrice?.total_price); // Convert decoded string to float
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
    let productPrice =
      item?.product?.priceType == 0
        ? item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == 0)
        : item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == roleId) || item?.product?.prices?.find((innerItem: any) => innerItem?.roleId == 0);
    return (
      <View style={styles.card}>
        <TouchableOpacity onPress={() =>
          openModal(`${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`)
        }>
          <FastImage
            style={styles.image}
            source={{
              uri: `${IMAGE_BASE_URL}/${item?.product?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`,
              cache: FastImage.cacheControl.immutable,
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{item?.product?.name}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.priceLabel}>{t("common.ProductPrice")}: </Text>
            <Text style={styles.priceValue}>
              {parseFloat(productPrice?.discount_total_price || productPrice?.total_price || 0).toFixed(2)} €
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.updatedLabel}>{t("common.LastUpdate")}: </Text>
            <Text style={styles.updatedValue}>
              {getRelativeTime(item?.createdAt, t)}
            </Text>
          </View>
        </View>
      </View>
    )
  };

  return (
    // <View style={{ flex: 1, paddingBottom: insets.bottom }}>
    <View style={{ flex: 1 }}>
      {isLoading ? (
        <AdminLoading title={`${t("loading.PleaseWaitLoading")}...`} />
      ) : (
        <>
          <Header title={t("common.topHeader.UserBasketItem")} onScreenChange={() => navigation.goBack()} />
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1 }}
          >

            <View style={styles.container}>
              <Dropdown
                key={`users-basket-item`}
                style={[styles.input, styles.additionalInput]}
                data={userList}
                labelField="label"
                valueField="value"
                placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterUserName")} `}
                search
                searchPlaceholder={t("placholders.searchPlaceholder")}
                value={selectedUser}
                onChange={(item) => {
                  setSelectedUser(item);
                }}
                autoScroll={false}
                searchPlaceholderTextColor="#858383"
                placeholderStyle={{ color: "#858383" }}
                itemTextStyle={{ color: "#858383", fontSize: isTablet ? 19 : 14 }}
                selectedTextStyle={{ color: "#858383", fontSize: isTablet ? 19 : 14 }}
                inputSearchStyle={{ color: "#858383", fontSize: isTablet ? 19 : 14 }}
              />

              <View style={{ flex: 1 }}>
                {/* Always mounted — opacity controls visibility to avoid Fabric child-removal crash */}
                <View
                  style={[styles.welcomeContainer, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: Object.keys(selectedUser)?.length > 0 ? 0 : 1 }]}
                  pointerEvents={Object.keys(selectedUser)?.length > 0 ? 'none' : 'auto'}
                >
                  <Image
                    source={require("../../../assets/images/grocery-store.png")}
                    style={styles.welcomeImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.welcomeTitle}>{t("common.PleaseSelectUserForCheckBasketItem")}</Text>
                  <Text style={styles.welcomeSubtitle}>Select a customer to view their pending cart items and total value.</Text>
                </View>

                <View
                  style={{ flex: 1, opacity: Object.keys(selectedUser)?.length > 0 ? 1 : 0 }}
                  pointerEvents={Object.keys(selectedUser)?.length > 0 ? 'auto' : 'none'}
                >
                  <View style={styles.basketHeaderCard}>
                    <Text style={styles.subHeading}>{t("common.BucketListProduct")}</Text>
                    {/* Always rendered — opacity avoids adding/removing native child */}
                    <View style={[styles.totalContainer, { opacity: parseFloat(BucketTotal) > 0 ? 1 : 0 }]}>
                      <Text style={styles.totalText}>
                        {t("common.BasketTotal")}: {parseFloat(BucketTotal) > 0 ? parseFloat(BucketTotal).toFixed(2) : '0.00'} €
                      </Text>
                    </View>
                  </View>

                  <FlatList
                    data={filteredList}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item.id?.toString()}
                    contentContainerStyle={[styles.list]}
                    showsVerticalScrollIndicator={false}
                    removeClippedSubviews={false}
                    ListEmptyComponent={
                      <View style={{ alignItems: 'center', paddingTop: 30 }}>
                        {/* Always same structure — opacity swaps loading/empty to avoid child type change */}
                        <View style={{ opacity: localLoading ? 1 : 0, alignItems: 'center' }} pointerEvents={localLoading ? 'auto' : 'none'}>
                          <ActivityIndicator size="large" color={COLOURS.blue} />
                          <Text style={{ color: "#545353", fontSize: isTablet ? 18 : 14, marginTop: 8 }}>{t("common.FetchingBasket")}</Text>
                        </View>
                        <Text style={{ textAlign: 'center', marginTop: 10, color: "#64748B", opacity: localLoading ? 0 : 1 }}>{t("common.NoProductFound")}</Text>
                      </View>
                    }
                  />
                </View>
              </View>
            </View>

            {/* Modal */}


            <Modal
              visible={userFetchLoading}
              transparent
              animationType="fade"
            >
              <View style={styles.modalBackground}>
                <View style={styles.modalContentUser}>
                  <ActivityIndicator size="large" color="#223794" />
                  <Text style={styles.text}>
                    {t("common.PleaseWaitUserListFetching30Sec")}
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
                  {/* Close Button */}
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <CrossIcon />
                  </TouchableOpacity>

                  {/* Full-Screen Image */}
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
  )
}

export default BasketPendingAdmin

async function getUsersForBucketList({ config, showDeleted }: any) {
  let users = null;
  try {
    const response = await ApiService.get(
      `/get-User-for-bucketlist`,
      {},
      config,
    );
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
