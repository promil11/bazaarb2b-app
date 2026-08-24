import { IMAGE_BASE_URL } from '@envModule'
import { useNavigation } from '@react-navigation/core'
import { DrawerNavigationProp } from '@react-navigation/drawer'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from "react-i18next"
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Text, TouchableOpacity, View } from 'react-native'
// import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Dropdown } from 'react-native-element-dropdown'
import { useDispatch, useSelector } from 'react-redux'
import styles from '.'
import { COLOURS } from '../../../Util/Color'
import Header from '../../../components/AppHeader/Header'
import CrossIcon from '../../../components/Icons/Cross/CrossIcon'
import { windowWidth } from '../../../constants/common.constants'
import { getAllWishlistProducts, removeDisplayedWishlistProduct } from '../../../redux/slices/productSlice/productSlice'
import { AppDispatch, RootState } from '../../../redux/store'
import ApiService from '../../../services/ApiService'
import FastImage from 'react-native-fast-image'
import AdminLoading from '../../../components/AdminLoading/AdminLoading'

const WishlistPendingAdmin = () => {
    const isTablet = windowWidth >= 600
    // const insets = useSafeAreaInsets();
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation<DrawerNavigationProp<any>>();
    const { t } = useTranslation()
    const { session } = useSelector((state: RootState) => state?.auth);
    const [userList, setUserList] = useState([])
    const [selectedUser, setSelectedUser] = useState<any>("");
    const { wishlistProduct, loading } = useSelector(
        (state: RootState) => state.product,
    );
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null); // State to store the image URL
    const dispatch: AppDispatch = useDispatch();
    const [filteredList, setFilteredList] = useState(wishlistProduct || []);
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
            dispatch(getAllWishlistProducts({ config, userId: selectedUser?.value }));
        }
    };
    useEffect(() => {
        dispatch(removeDisplayedWishlistProduct([]))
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


    let userListData: []

    useEffect(() => {
        const fetchuserList = async () => {
            if (session?.user?.accessToken) {
                const config = {
                    accessToken: session?.user?.accessToken,
                    "x-skip-log": true,
                };
                userListData =
                    (await getUsersForWishlist({ config, showDeleted: false })) || [];
            }
            if (Array.isArray(userListData)) {
                let userList: any = userListData
                    ?.filter(
                        (data: any) => data?.userRoleDet?.[0]?.isAdmin == 0 && data?.status == 1,
                    )
                    ?.map((data: any) => ({
                        label: `${data?.firstName} ${data?.lastName}`,
                        value: data?.id,
                        number: data?.phoneNumber,
                        role: data?.userRoleDet?.[0]?.name?.replace(" ", "_"),
                        email: data?.email,
                    }))
                    .sort((a, b) => a.label.localeCompare(b.label));
                setUserList(userList)
            }
        }
        fetchuserList()
    }, [])

    const renderItem = ({ item }: any) => {
        const imageUri = `${IMAGE_BASE_URL}/${item?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.product?.images?.[0]?.imagePath || "images/default-pro.jpg"}`;
        return (
            <View style={styles.card}>
                <TouchableOpacity onPress={() => openModal(imageUri)}>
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
                    <Text style={styles.name} numberOfLines={2}>{item?.product?.name || item?.name}</Text>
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
                    <Header title={t("common.topHeader.UserWishListItem")} onScreenChange={() => navigation.goBack()} />
                    <KeyboardAvoidingView
                        behavior={Platform.OS === "ios" ? "padding" : undefined}
                        style={{ flex: 1 }}
                    >

                        <View style={styles.container}>
                            <Dropdown
                                key={`users-WishList-item`}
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
                                    <Text style={styles.welcomeTitle}>{t("common.PleaseSelectUserForCheckWishListItem")}</Text>
                                    <Text style={styles.welcomeSubtitle}>Select a customer to view their pending wishlist items.</Text>
                                </View>

                                <View
                                    style={{ flex: 1, opacity: Object.keys(selectedUser)?.length > 0 ? 1 : 0 }}
                                    pointerEvents={Object.keys(selectedUser)?.length > 0 ? 'auto' : 'none'}
                                >
                                    <View style={styles.basketHeaderCard}>
                                        <Text style={styles.subHeading}>{t("common.WishListListProduct")}</Text>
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
                                                <View style={{ opacity: localLoading ? 1 : 0, alignItems: 'center' }} pointerEvents={localLoading ? 'auto' : 'none'}>
                                                    <ActivityIndicator size="large" color={COLOURS.blue} />
                                                    <Text style={{ color: "#545353", fontSize: isTablet ? 18 : 14, marginTop: 8 }}>Fetching WishList...</Text>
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

export default WishlistPendingAdmin

export async function getUsersForWishlist({ config, showDeleted }: any) {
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
