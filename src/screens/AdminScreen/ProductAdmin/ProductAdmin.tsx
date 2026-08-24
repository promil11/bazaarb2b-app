import { IMAGE_BASE_URL } from "@envModule";
import { useFocusEffect, useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Dimensions, FlatList, Image, Modal, RefreshControl, ScrollView, Text, TouchableOpacity, View, Platform } from 'react-native';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { ActivityIndicator } from 'react-native-paper';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import ActionMenu from '../../../components/ActionMenu/ActionMenu';
import AdminCommonSearch from '../../../components/AdminCommonSearch/AdminCommonSearch';
import ConfirmDialogPopup from '../../../components/ConfirmDialogPopup/ConfirmDialogPopup';
import CrossIcon from '../../../components/Icons/Cross/CrossIcon';
import DownArrowIcon from '../../../components/Icons/DownArrow/DownArrow';
import ThreeDotIcon from '../../../components/Icons/ThreeDot/ThreeDot';
import FilterModal from '../../../components/SortModal/SortModal';
import ToggleSwitch from '../../../components/ToggleSwitch/ToggleSwitch';
import { outOfStockFilterList, visibilityFilterList, windowWidth } from '../../../constants/common.constants';
import { getBrandList } from '../../../redux/slices/brand/brandSlice';
import { getCategoryList } from '../../../redux/slices/category/categorySlice';
import { getExpiryRulesList, getProductList, getShowOutOfStockProduct, updateShowOutOfStockProduct, resetProduct } from '../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState, store } from '../../../redux/store';
import ApiService from '../../../services/ApiService';
import { COLOURS } from '../../../Util/Color';
import { baseEncryptIt, hasPermission } from '../../../Util/Utilities';
import AdminLoading from '../../../components/AdminLoading/AdminLoading';
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ProductAdminItem = React.memo(({ item, onMorePress, onImagePress, session, navigation, category }: any) => {
  const { t } = useTranslation();
  //@ts-ignore
  const itemRef = useRef<TouchableOpacity>(null);
  const isTablet = windowWidth >= 600;

  return (
    <View style={{ paddingHorizontal: 4 }}>
      <View style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 3,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <TouchableOpacity
            style={{
              width: 80,
              height: 80,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#E2E8F0',
              backgroundColor: '#F8FAFC',
              overflow: 'hidden',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() =>
              onImagePress(`${IMAGE_BASE_URL}/${item?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.images?.[0]?.imagePath || "images/default-pro.jpg"}`)
            }
          >
            <FastImage
              resizeMode="contain"
              source={{ uri: `${IMAGE_BASE_URL}/${item?.images?.find((image: any) => image?.primaryImage)?.imagePath || item?.images?.[0]?.imagePath || "images/default-pro.jpg"}` }}
              style={{ width: '100%', height: '100%' }}
            />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 14, marginRight: 8 }}>
            <Text style={{
              fontSize: isTablet ? 17 : 14,
              fontWeight: '700',
              color: '#0F172A',
              fontFamily: 'SF Pro Text',
              lineHeight: 18,
            }} numberOfLines={2}>
              {item?.name}
            </Text>

            {item?.flavour?.flavourName || item?.origin?.originName ? (
              <Text style={{
                fontSize: isTablet ? 14 : 11,
                fontWeight: '500',
                color: '#64748B',
                fontFamily: 'SF Pro Text',
                marginTop: 3,
              }}>
                {[item?.flavour?.flavourName, item?.origin?.originName].filter(Boolean).join(" | ")}
              </Text>
            ) : null}

            <Text style={{
              fontSize: isTablet ? 13 : 11,
              fontWeight: '600',
              color: '#EF4444',
              fontFamily: 'SF Pro Text',
              marginTop: 4,
            }}>
              Expiry: {new Date(item?.expiryDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
            </Text>

            {/* Badges Flow Row */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {item?.active === "In stock" ? (
                <View style={{
                  backgroundColor: '#ECFDF5',
                  borderColor: '#A7F3D0',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#065F46', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    {t("common.productDetails.InStock").toUpperCase()}
                  </Text>
                </View>
              ) : (
                <View style={{
                  backgroundColor: '#FEF2F2',
                  borderColor: '#FEE2E2',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#991B1B', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    {t("common.productDetails.OutOfStock").toUpperCase()}
                  </Text>
                </View>
              )}

              {item?.showProduct ? (
                <View style={{
                  backgroundColor: '#F0F9FF',
                  borderColor: '#BAE6FD',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#075985', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    {t("adminMenu.Visible").toUpperCase()}
                  </Text>
                </View>
              ) : (
                <View style={{
                  backgroundColor: '#F8FAFC',
                  borderColor: '#E2E8F0',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#475569', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    {t("adminMenu.InVisible").toUpperCase()}
                  </Text>
                </View>
              )}

              {item?.pfand !== undefined && item?.pfand !== null && Number(item.pfand) > 0 ? (
                <View style={{
                  backgroundColor: '#EFF6FF',
                  borderColor: '#BFDBFE',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#1D4ED8', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    PFAND: € {Number(item.pfand).toFixed(2)}
                  </Text>
                </View>
              ) : null}

              {item?.pfand !== undefined && item?.pfand !== null && Number(item.pfand) > 0 &&
                item?.vatOnPfand !== undefined && item?.vatOnPfand !== null && Number(item.vatOnPfand) > 0 ? (
                <View style={{
                  backgroundColor: '#FAF5FF',
                  borderColor: '#E9D5FF',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#7C3AED', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    PFAND VAT: {item.vatOnPfand}%
                  </Text>
                </View>
              ) : null}

              {(item?.isKastenpfandEnabled === true || item?.isKastenpfandEnabled === 1) &&
                item?.kastenpfand !== undefined && item?.kastenpfand !== null && Number(item.kastenpfand) > 0 ? (
                <View style={{
                  backgroundColor: '#F0FDFA',
                  borderColor: '#99F6E4',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#0F766E', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    KASTENPFAND: € {Number(item.kastenpfand).toFixed(2)}
                  </Text>
                </View>
              ) : null}

              {item?.ExpiryRule && Number(item.ExpiryRule.deductionPercentage || 0) > 0 ? (
                <View style={{
                  backgroundColor: '#FEF2F2',
                  borderColor: '#FECACA',
                  borderWidth: 1,
                  borderRadius: 100,
                  paddingHorizontal: 8,
                  paddingVertical: 2.5,
                }}>
                  <Text style={{ color: '#B91C1C', fontSize: 10, fontWeight: '700', fontFamily: 'SF Pro Text' }}>
                    -{item.ExpiryRule.deductionPercentage}% EXPIRY DISC.
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <TouchableOpacity
            style={{
              width: 32,
              height: 32,
              justifyContent: 'center',
              alignItems: 'flex-end',
            }}
            ref={itemRef}
            onPress={() => onMorePress(item, itemRef.current)}
          >
            <ThreeDotIcon />
          </TouchableOpacity>
        </View>

        {/* Footer Category/Brand & Action */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 14,
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          paddingTop: 12,
        }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            {item?.categoryInfo?.name ? (
              <View style={{
                backgroundColor: '#F1F5F9',
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              }}>
                <Text style={{ fontSize: 11, color: '#475569', fontWeight: '600', fontFamily: 'SF Pro Text' }} numberOfLines={1}>
                  {item.categoryInfo.name}
                </Text>
              </View>
            ) : null}
            {item?.brand?.name ? (
              <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '500', fontFamily: 'SF Pro Text' }} numberOfLines={1}>
                • {item.brand.name}
              </Text>
            ) : null}
          </View>

          {hasPermission("view-product", session?.user?.alias) && (
            <TouchableOpacity
              style={{
                backgroundColor: '#EFF6FF',
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: '#BFDBFE',
              }}
              onPress={() => navigation.navigate('ProductCreate', { productId: item?.id, category })}
            >
              <Text style={{
                color: '#2563EB',
                fontSize: isTablet ? 14 : 11,
                fontWeight: '700',
                fontFamily: 'SF Pro Text',
              }}>
                {t("adminMenu.ProductSection.ViewMore")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
});

const ProductAdmin = () => {
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const dataList = useSelector((state: RootState) => state?.product?.productList);
  const categoryList = useSelector((state: RootState) => state?.category?.categoryList);
  const BrandList = useSelector((state: RootState) => state?.brand?.brandList);
  const { productLoading } = useSelector((state: RootState) => state.product);
  const hasMore = useSelector((state: RootState) => state.product.hasMore);
  const adminPage = useSelector((state: RootState) => state.product.page);
  const [brandFilter, setBrandFilter] = useState<any>("all");
  const [categoryFilter, setCategoryFilter] = useState<any>("all");
  const outOfStockSettingValue = useSelector((state: RootState) => state?.product?.outOfStockProductSettingValue);
  const [refreshing, setRefreshing] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [deleteProductDetails, setDeleteProductDetails] = useState({});
  const [category, setCategory] = useState([]);
  const [brand, setBrand] = useState([]);
  const [showOutOfStock, setShowOutOfStock] = useState(
    //@ts-ignore
    outOfStockSettingValue?.status == 1 ? true : false
  );
  const insets = useSafeAreaInsets();
  // const expiryRules = useSelector((state: RootState) => state.product.expiryRules)?.map(
  //   (rule: any) => {
  //     return { label: rule.daysLeft, value: rule.daysLeft };
  //   },
  // );
  const rawExpiryRules = useSelector((state: RootState) => state.product.expiryRules);
  const expiryRules = useMemo(
    () => rawExpiryRules?.map((rule: any) => ({ label: rule.daysLeft, value: rule.daysLeft })) ?? [],
    [rawExpiryRules],
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // State to store the image URL
  const [outOfStockProduct, setOutOfStockProduct] = useState<any>();
  const [visibleProduct, setVisibleProduct] = useState<any>();
  const [onNavigate, setOnNavigate] = useState(false)
  const [searchText, setSearchText] = useState("");
  const isTablet = windowWidth >= 600
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const toast = useToast();
  const [expiryFilter, setExpiryFilter] = useState<any>();
  const [pageSize, setPageSize] = useState(10);
  const [searchParam, setSearchParam] = useState('');
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isActionMenuVisible, setActionMenuVisible] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [sorting, setSorting] = useState({ direction: "desc", fieldName: "id" });
  const screenWidth = Dimensions.get('window').width;
  const menuWidth = 150;
  const margin = 30;
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const loadingMoreRef = useRef(false);
  const initialPairDoneRef = useRef(false);
  const options = [
    hasPermission("edit-product", session?.user?.alias) &&
    //@ts-ignore
    { label: `${t("adminMenu.orderSection.Edit")}`, onPress: () => handleEdit(selectedProduct?.id) },
    hasPermission("delete-product", session?.user?.alias) &&
    //@ts-ignore
    { label: `${t("adminMenu.orderSection.Delete")}`, onPress: () => deleteProductHandler(selectedProduct?.id) },
  ];

  // Static data (categories, brands, expiry rules) — fetch once on token change, not on every filter
  useEffect(() => {
    if (!session?.user?.accessToken) return;
    const cfg = { accessToken: session.user.accessToken };
    const encodedId = session?.user?.role == 5 ? baseEncryptIt(session.user.userId) : undefined;
    dispatch(getCategoryList({ config: cfg, encodedId }));
    dispatch(getBrandList({ config: cfg }));
    dispatch(getExpiryRulesList({ config: cfg }));
    dispatch(getShowOutOfStockProduct({ config: cfg }));
  }, [session?.user?.accessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(
    useCallback(() => {
      if (!session?.user?.accessToken) return;
      dispatch(resetProduct(""));
      setPage(1);
      setFocusTrigger(prev => prev + 1);
    }, [session?.user?.accessToken, dispatch])
  );

  const config = useCallback(() => ({
    accessToken: session?.user?.accessToken,
    'x-skip-log': true,
  }), [session]);

  const openModal = useCallback((imageUrl: any) => {
    setSelectedImage(imageUrl);
    setModalVisible(true);
  }, []);

  //comment: This Functionality is using for redirect to product create screen when we clicked on edit btn
  const handleEdit = (id: any) => {
    navigation.navigate('ProductCreate', { productId: id, category })
    setActionMenuVisible(false);
  };

  //comment: This Functionality is using for open modal confimation "Are you sure you want to delete this product?"
  const deleteProductHandler = (deleteProductDetails: any) => {
    setDeleteProductDetails(deleteProductDetails);
    setShowConfirmAlert(true);
    setActionMenuVisible(false)
  };

  //comment: This UseEffect is using for set state variable to showoutofstock
  useEffect(() => {
    //@ts-ignore
    setShowOutOfStock(outOfStockSettingValue?.status == 1 ? true : false);
    //@ts-ignore
  }, [outOfStockSettingValue?.status]);

  //comment: This UseEffect is using for refresh list
  useEffect(() => {
    if (!session?.user?.accessToken) return;
    RefreshList();
    //@ts-ignore
  }, [session?.user?.accessToken, searchParam, sorting, categoryFilter?.value, brandFilter, visibleProduct?.value, expiryFilter?.value, outOfStockProduct?.value, focusTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

  //comment: This Functionality is using for handle refresh list by dispatching reducer function
  const RefreshList = async () => {
    if (session && session?.user.status === "authenticated" && session?.user?.accessToken) {
      const config = { accessToken: session?.user?.accessToken };
      let encodedId;
      if (session?.user?.role == 5) encodedId = baseEncryptIt(session?.user?.userId);
      //@ts-ignore
      dispatch(getProductList({
        config,
        page: 1,
        ps: 20,
        q: searchParam,
        orderListBy: sorting?.fieldName,
        orderListTo: sorting?.direction,
        category: categoryFilter ? categoryFilter?.value : null,
        visibilityFilter: visibleProduct ? visibleProduct?.value : null,
        outOfStockProduct: outOfStockProduct?.value ? outOfStockProduct?.value : null,
        expiryFilter: expiryFilter ? expiryFilter?.value : null,
        //@ts-ignore
        brands: brandFilter.value ? baseEncryptIt(brandFilter.value) : null,
        encodedId: encodedId ? encodedId : null,
      }));
    }
  };

  // Reset the initial-pair guard whenever filters/search/sort/focus change
  useEffect(() => {
    initialPairDoneRef.current = false;
  }, [searchParam, sorting, categoryFilter?.value, brandFilter, visibleProduct?.value, expiryFilter?.value, outOfStockProduct?.value, focusTrigger]);

  // Auto-fetch page 2 silently right after the initial page-1 load
  useEffect(() => {
    if (adminPage !== 2 || !hasMore || loadingMoreRef.current || initialPairDoneRef.current) return;
    if (!session?.user?.accessToken) return;
    initialPairDoneRef.current = true;
    loadingMoreRef.current = true;
    const cfg = { accessToken: session?.user?.accessToken };
    let encodedId: any;
    if (session?.user?.role == 5) encodedId = baseEncryptIt(session?.user?.userId);
    dispatch(getProductList({
      config: cfg, page: 2, ps: 20, q: searchParam,
      orderListBy: sorting?.fieldName, orderListTo: sorting?.direction,
      category: categoryFilter ? categoryFilter?.value : null,
      visibilityFilter: visibleProduct ? visibleProduct?.value : null,
      outOfStockProduct: outOfStockProduct?.value ? outOfStockProduct?.value : null,
      expiryFilter: expiryFilter ? expiryFilter?.value : null,
      brands: brandFilter.value ? baseEncryptIt(brandFilter.value) : null,
      encodedId: encodedId ?? null,
    })).unwrap().catch(() => { }).finally(() => { loadingMoreRef.current = false; });
  }, [adminPage, hasMore]); // eslint-disable-line react-hooks/exhaustive-deps

  const RefreshListManually = async () => {
    setBrandFilter("all")
    setCategoryFilter("")
    setOutOfStockProduct("")
    setVisibleProduct("")
    setExpiryFilter("")
    RefreshList()
  }

  useEffect(() => {
    netConnection && RefreshList();
  }, [netConnection]);

  let transformedCategories = [];

  //comment: This UseEffect is using for set state variable to setCategory
  useEffect(() => {
    if (Array.isArray(categoryList)) {
      transformedCategories = categoryList?.map((category: any) => ({
        label: `${category?.name}`,
        value: `${category?.categorySlug}`,
        id: `${category?.id}`,
      })).sort((a: any, b: any) => a.label.localeCompare(b.label));
      //@ts-ignore
      setCategory(transformedCategories);

    }
    if (Array.isArray(BrandList)) {
      transformedCategories = BrandList?.map((data: any) => ({
        label: `${data?.name}`,
        value: `${data?.id}`,
      })).sort((a: any, b: any) => a.label.localeCompare(b.label));
      //@ts-ignore
      setBrand(transformedCategories);
    }
  }, [categoryList, BrandList]);

  const handleChangeText = useCallback((text: string) => {
    setSearchText(text);
    setPage(1)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current); // Clear previous debounce call
    }
    searchTimeoutRef.current = setTimeout(() => {
      setSearchParam(text);
    }, 700);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // comment: This Functionality is using for update OutOf Stock of product by dispatching reducer function (updateOutOfStock)
  const updateOutOfStock = (value: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const config = { accessToken: session?.user?.accessToken };
      let formValues = { settingStatus: value ? 1 : 0, };
      dispatch(updateShowOutOfStockProduct({ config, formValues })).then(
        (result) => {
          if (result?.payload?.status) {
            toast.show(result?.payload?.message && result?.payload?.message.includes("Property updated successfully.")
              ? t("messages.propertyUpdateSucessfully")
              : `${result?.payload?.message}`, {
              type: 'sucess',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
          }
        }
      );
    }
  };

  //comment: This Functionality is using for select category and select brand modal popup that are open below the screen when we clicked on filter
  const handleOpenModal = (modalName: string) => {
    setSortModalVisible(true);
    setActiveModal(modalName);
  };

  //comment: This Functionality is using for select category and select brand modal popup close
  const handleCloseModal = () => {
    setActiveModal(null);
    setSortModalVisible(false);
  };

  //comment: This Functionality is using for handle filter change also set state variables and dispatching resetProduct reducer function
  const handleFilterChange = (categoryFilter: any, brandFilter: any, visibleProduct: any, expiryFilter: any, outOfStockProduct: any) => {
    setCategoryFilter(categoryFilter);
    setBrandFilter(brandFilter);
    setVisibleProduct(visibleProduct);
    setExpiryFilter(expiryFilter);
    setOutOfStockProduct(outOfStockProduct);
    setPage(1);
  };

  //comment: This functionality is using for open "Are you sure you want to delete this product?" modal
  const handleCancel = () => {
    setShowConfirmAlert(false);
  };



  const fetchNextPage = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) return;
    loadingMoreRef.current = true;
    const currentPage = store.getState().product.page;
    const cfg = { accessToken: session?.user?.accessToken };
    let encodedId: any;
    if (session?.user?.role == 5) encodedId = baseEncryptIt(session?.user?.userId);
    try {
      await dispatch(getProductList({
        config: cfg, page: currentPage, ps: 20, q: searchParam,
        orderListBy: sorting?.fieldName, orderListTo: sorting?.direction,
        category: categoryFilter ? categoryFilter?.value : null,
        visibilityFilter: visibleProduct ? visibleProduct?.value : null,
        outOfStockProduct: outOfStockProduct?.value ? outOfStockProduct?.value : null,
        expiryFilter: expiryFilter ? expiryFilter?.value : null,
        brands: brandFilter.value ? baseEncryptIt(brandFilter.value) : null,
        encodedId: encodedId ?? null,
      })).unwrap();
    } catch { }
    finally {
      loadingMoreRef.current = false;
    }
  }, [dispatch, session, searchParam, sorting, categoryFilter, visibleProduct, outOfStockProduct, expiryFilter, brandFilter, hasMore]);

  //comment: This Functionality is using for open edit/delete/and more feature when we clicked on three dot in each section
  const handleMorePress = useCallback((user: any, ref: any) => {
    if (ref) {
      ref.measureInWindow((x: any, y: any, width: any, height: any) => {
        let validX = isNaN(x) ? 0 : x;
        const validY = isNaN(y) ? 0 : y + height - 5;
        if (validX + menuWidth + margin > screenWidth) {
          validX = screenWidth - menuWidth - margin;
        }
        setIconPosition({ x: validX, y: validY });
        setSelectedProduct(user);
        setActionMenuVisible(true);
      });
    }
  }, [menuWidth, margin, screenWidth]);

  const renderFooter = useCallback(() => {
    return productLoading ?
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View> : null;
  }, [productLoading]);

  const renderProductItem = useCallback(({ item }: any) => {
    return <ProductAdminItem item={item} onMorePress={handleMorePress} onImagePress={openModal} session={session} navigation={navigation} category={category} />;
  }, [handleMorePress, openModal, session, navigation, category]);

  //comment: This funcitonality is using for refresh the product list screen by setting value of page to 1 and dispatching resetProduct reducer function
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await RefreshListManually();
    setRefreshing(false);
  }, []);

  return (
    <View style={[styles.container]}>
      <LinearGradient
        colors={["#F1ECFF", "#F8FAFC"]}
        style={[styles.headerGradient]}
      >
        <View style={styles.searchContainer}>
          <AdminCommonSearch
            showArrow={false}
            showMenu={true}
            showSearches={true}
            onSearch={handleChangeText}
            searchText={searchText}
            setSearchText={setSearchText}
            searchPlaceholder={`${t("adminMenu.ProductSection.SearchProducts")}`}
          />
        </View>
      </LinearGradient>
      <View style={styles.tabContainer}>

        {session?.user?.role == 2 && <View style={styles.filterSection}>
          <Text style={styles.filterText}>{`${t("adminMenu.ProductSection.Products")}`} </Text>
          <ToggleSwitch
            label={`${t("adminMenu.ProductSection.ShowOutOfStockProduct")}`}
            value={showOutOfStock}
            onValueChange={() => {
              Alert.alert(
                "Confirm Action",
                `Are you sure you want to ${showOutOfStock ? "hide" : "show"} out-of-stock products?`,
                [
                  {
                    text: "Cancel",
                    style: "cancel",
                  },
                  {
                    text: "Yes",
                    onPress: () => {
                      setShowOutOfStock(!showOutOfStock);
                      updateOutOfStock(!showOutOfStock);
                    },
                  },
                ],
                { cancelable: true }
              );
            }}
          />
        </View>}
        <ScrollView contentContainerStyle={[styles.filterSection, { paddingRight: 10 }]} horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity style={[styles.tabButton]} onPress={() => handleOpenModal('category')}>
            <Text style={styles.tabText}>{t("adminMenu.ProductSection.SelectCategory")}</Text>
            <DownArrowIcon width={11} height={11} />
            {/* Red Dot Indicator */}
            {categoryFilter != null && categoryFilter != "all" && categoryFilter != "" && (
              <View style={styles.redDot} />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabButton]} onPress={() => handleOpenModal('brand')}>
            <Text style={styles.tabText}>{t("adminMenu.ProductSection.SelectBrand")}</Text>
            <DownArrowIcon width={11} height={11} />
            {/* Red Dot Indicator */}
            {brandFilter !== "all" && brandFilter !== "" && (
              <View style={styles.redDot} />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton]} onPress={() => handleOpenModal('Visibility')}>
            <Text style={styles.tabText}>{t("adminMenu.ProductSection.Visibility")}</Text>
            <DownArrowIcon width={11} height={11} />
            {/* Red Dot Indicator */}
            {typeof visibleProduct !== "undefined" && visibleProduct != "" && (
              <View style={styles.redDot} />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton]} onPress={() => handleOpenModal('Availability')}>
            <Text style={styles.tabText}>{t("adminMenu.ProductSection.Availability")}</Text>
            <DownArrowIcon width={11} height={11} />
            {/* Red Dot Indicator */}
            {typeof outOfStockProduct !== "undefined" && outOfStockProduct != "" && (
              <View style={styles.redDot} />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabButton]} onPress={() => handleOpenModal('Expiry Days')}>
            <Text style={styles.tabText}>{t("adminMenu.ProductSection.ExpiryDays")}</Text>
            <DownArrowIcon width={11} height={11} />
            {/* Red Dot Indicator */}
            {typeof expiryFilter !== "undefined" && expiryFilter != "" && (
              <View style={styles.redDot} />
            )}
          </TouchableOpacity>
        </ScrollView>
        <FilterModal
          isVisible={isSortModalVisible && activeModal === 'category'}
          onClose={handleCloseModal}
          data={category}
          value={categoryFilter}
          onChange={(data: any) => {
            handleFilterChange(data, brandFilter, visibleProduct, expiryFilter, outOfStockProduct);
          }}
          //@ts-ignore
          clearValue={() => { setCategoryFilter("") }}
          placeholder={t("adminMenu.ProductSection.SelectCategory")}
        />
        <FilterModal
          isVisible={isSortModalVisible && activeModal === 'brand'}
          onClose={handleCloseModal}
          data={brand}
          value={brandFilter}
          onChange={(data: any) => {
            handleFilterChange(categoryFilter, data, visibleProduct, expiryFilter, outOfStockProduct);
          }}
          //@ts-ignore
          clearValue={() => { setBrandFilter("") }}
          placeholder={t("adminMenu.ProductSection.SelectBrand")}
        />
        <FilterModal
          isVisible={isSortModalVisible && activeModal === 'Visibility'}
          onClose={handleCloseModal}
          data={visibilityFilterList}
          value={visibleProduct}
          onChange={(data: any) => {
            handleFilterChange(categoryFilter, brandFilter, data, expiryFilter, outOfStockProduct);
          }}
          //@ts-ignore
          clearValue={() => { setVisibleProduct("") }}
          placeholder={t("adminMenu.ProductSection.SelectVisibility")}
        />
        <FilterModal
          isVisible={isSortModalVisible && activeModal === 'Availability'}
          onClose={handleCloseModal}
          data={outOfStockFilterList}
          value={outOfStockProduct}
          onChange={(data: any) => {
            handleFilterChange(categoryFilter, brandFilter, visibleProduct, expiryFilter, data);
          }}
          //@ts-ignore
          clearValue={() => { setOutOfStockProduct("") }}
          placeholder={t("adminMenu.ProductSection.SelectAvailability")}
        />
        <FilterModal
          isVisible={isSortModalVisible && activeModal === 'Expiry Days'}
          onClose={handleCloseModal}
          data={[
            ...expiryRules.map((item: any) => ({
              label: item.label.toString(),
              value: item.value.toString(),
            })),
            { label: "Expired Product", value: "expired" }
          ].sort((a: any, b: any) => {
            if (a.value === "expired") return 1;
            if (b.value === "expired") return -1;
            return a.value - b.value
          })}
          value={expiryFilter}
          onChange={(data: any) => {
            handleFilterChange(categoryFilter, brandFilter, visibleProduct, data, outOfStockProduct);
          }}
          //@ts-ignore
          clearValue={() => { setExpiryFilter("") }}
          placeholder={t("adminMenu.ProductSection.SelectExpiryDays")}
        />
      </View>
      {dataList.length ? (
        <FlatList
          data={dataList}
          renderItem={renderProductItem}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={styles.productList}
          ListFooterComponent={renderFooter}
          onEndReached={fetchNextPage}
          onEndReachedThreshold={0.3}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={10}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0000ff"
            />
          }
        />)
        : (productLoading ? (
          <AdminLoading title={t("loading.PleaseWaitLoading")} />
        ) : (
          <ScrollView
            contentContainerStyle={styles.productList}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <Text style={styles.notFoundText}>{t("common.productDetails.productNotFound")}</Text>
          </ScrollView>
        ))
      }


      <ActionMenu
        isVisible={isActionMenuVisible}
        onClose={() => setActionMenuVisible(false)}
        position={iconPosition}
        options={options}
      />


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
              />
            )}
          </View>
        </View>
      </Modal>

      {/* comment: This Modal is Using for popup message confimation "Are you sure you want to delete this product?" */}
      <ConfirmDialogPopup
        visible={showConfirmAlert}
        message={t("confirmAfter.AreYouSureToDeleteProduct")}
        iconType="delete"
        //@ts-ignore
        onConfirm={() => {
          ApiService.delete(`/product/${deleteProductDetails}`, config())
            .then((result) => {
              return result?.json();
            })
            .then((result) => {
              if (result?.status !== 1) {
                const config = {
                  accessToken: session?.user?.accessToken,
                };
                let encodedId;
                if (session?.user?.role == 5) {
                  encodedId = baseEncryptIt(session?.user?.userId);
                }
                toast.show(`${result.message}`, {
                  type: 'sucess',
                  placement: "bottom",
                  duration: 2000,
                  animationType: "zoom-in",
                });
              } else {
                toast.show(`${result.message}`, {
                  type: 'sucess',
                  placement: "bottom",
                  duration: 2000,
                  animationType: "zoom-in",
                });
                setPage(1)
                RefreshList();
              }
            })
            .catch((error) => {
              toast.show(`${error.message}`, {
                type: 'danger',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
              });
            });
          setShowConfirmAlert(false);
        }}
        onCancel={handleCancel}
        confirmText={t("confirmAfter.Yes")}
        cancelText={t("confirmAfter.No")}
      />
      {hasPermission("create-product", session?.user?.alias) && <TouchableOpacity style={styles.addButton} onPress={() => {
        navigation.navigate("ProductCreate", {
          productId: null, setOnNavigate, category, setBrandFilter,
          setCategoryFilter,
          setOutOfStockProduct,
          setVisibleProduct,
          setExpiryFilter,
        })
      }
      }
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>}
    </View>
  );
};


export default React.memo(ProductAdmin);
