import { useFocusEffect, useIsFocused, useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import { Animated, Dimensions, FlatList, Keyboard, LayoutChangeEvent, Modal, Platform, Pressable, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ActivityIndicator, Button, RadioButton } from "react-native-paper";
import Svg, { Path } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import { COLOURS } from '../../../Util/Color';
import { useCollapsibleHeader } from '../../../Util/useCollapsibleHeader';
import { formatDropshipperId, formatEuropeNumbers, formatId, getRelativeTime, hasPermission } from '../../../Util/Utilities';
import ActionMenu from '../../../components/ActionMenu/ActionMenu';
import AdminCommonSearch from '../../../components/AdminCommonSearch/AdminCommonSearch';
import { AdminEmptyState, AnimatedAdminCard, AnimatedFab, AnimatedFilterChip } from '../../../components/AdminCommonSearch/AdminUiPrimitives';
import ConfirmDialogPopup from '../../../components/ConfirmDialogPopup/ConfirmDialogPopup';
import DeleteAdminIcon from '../../../components/Icons/DeleteAdmin/DeleteAdmin';
import EditAdminIcon from '../../../components/Icons/EditAdmin/EditAdmin';
import ThreeDotIcon from '../../../components/Icons/ThreeDot/ThreeDot';
import FilterModal from '../../../components/SortModal/SortModal';
import { ArchiveOrderOptionList, formatDate, getOrderStatusColor, getOrderBackgroundStatusColor, orderStatusOption, orderStatusOptionGerman, YearFilter } from '../../../constants/common.constants';
import { getBalancesheetInfo, setBalanceSheetInfo } from '../../../redux/slices/balanceSheet/balanceSheetSlice';
import { getOrderList, resetOrderList } from '../../../redux/slices/order/orderSlice';
import { getUsersListing } from '../../../redux/slices/userSlice/userSlice';
import { AppDispatch, RootState, store } from '../../../redux/store';
import ApiService from '../../../services/ApiService';
import AdminLoading from '../../../components/AdminLoading/AdminLoading';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const getStatusLabel = (status: any) => {
  const statusOption = orderStatusOption.find((option) => option.value == status);
  return statusOption ? statusOption.label : "Unknown";
};

const getStatusLabelGerman = (status: any) => {
  const statusOption = orderStatusOptionGerman.find((option) => option.value == status);
  return statusOption ? statusOption.label : "Unknown";
};

const OrderItem = React.memo(({ item, onMorePress, session, currentLanguage }: any) => {
  const { t } = useTranslation();
  //@ts-ignore
  const itemRef = useRef<TouchableOpacity>(null);
  const sortedBalanceSheet = [...(item?.balanceSheetDetails || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const latestBalance = sortedBalanceSheet[0];

  const getInitials = (firstName = '', lastName = '') => {
    const f = firstName ? firstName.charAt(0).toUpperCase() : '';
    const l = lastName ? lastName.charAt(0).toUpperCase() : '';
    return `${f}${l}` || 'O';
  };
  const initials = getInitials(item?.userDetails?.firstName, item?.userDetails?.lastName);

  return (
    <AnimatedAdminCard style={styles.orderContainer} onPress={() => onMorePress(item, itemRef.current)}>
      <View style={styles.orderHeader}>
        <View style={styles.orderIdPill}>
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
            <Path
              d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"
              stroke="#223794"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <Text style={styles.orderId}>{t("orderPage.orderId")} - {item?.userDetails?.userRoleDet?.[0]?.isAdmin == 4 ? formatDropshipperId(item?.id) : formatId(item?.id)}</Text>
        </View>
        <View style={styles.headerRightGroup}>
          <TouchableOpacity ref={itemRef} onPress={() => onMorePress(item, itemRef.current)} style={styles.moreBtn} activeOpacity={0.7}>
            <ThreeDotIcon />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.customerRow}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{item?.userDetails?.firstName + " " + item?.userDetails?.lastName}</Text>
          {session?.userDetails?.userRole !== 5 && item?.userDetails?.salesPerson?.firstName ? (
            <Text style={styles.sales} numberOfLines={1}>{t("adminMenu.orderSection.SalesPerson", "Sales Rep")}: {item?.userDetails?.salesPerson?.firstName} {item?.userDetails?.salesPerson?.lastName}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.badgeContainer}>
        <View style={[styles.statusPill, { backgroundColor: getOrderBackgroundStatusColor(item?.status) }]}>
          <View style={[styles.statusDot, { backgroundColor: getOrderStatusColor(item?.status) }]} />
          <Text style={[styles.orderStatus, { color: getOrderStatusColor(item?.status) }]}>
            {currentLanguage !== "de" ? getStatusLabel(item?.status) : getStatusLabelGerman(item?.status)}
          </Text>
        </View>

        {session?.user?.role != 5 && latestBalance?.status != "undefined" && (() => {
          const isPaid = Number(latestBalance?.remainingAmount) === 0;
          const isPartial = Number(latestBalance?.totalAmount) !== Number(latestBalance?.remainingAmount);
          const badgeColor = isPaid ? '#16A34A' : isPartial ? '#2563EB' : '#DC2626';
          const bgBadgeColor = isPaid ? '#DCFCE7' : isPartial ? '#EFF6FF' : '#FEE2E2';
          const badgeText = isPaid ? 'Paid' : isPartial ? 'Partial' : 'Unpaid';
          return (
            <Text style={[styles.paymentBadge, { color: badgeColor, backgroundColor: bgBadgeColor }]}>
              {badgeText}
            </Text>
          );
        })()}

        <View style={{ flex: 1 }} />
        <Text style={styles.time}>{getRelativeTime(item?.createdAt, t)}</Text>
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.infoBox}>
          {currentLanguage !== "de" ? <Text style={styles.infoLabel}>Invoice Total</Text> : <Text style={styles.infoLabel}>Rechnung</Text>}
          <Text style={[styles.infoValue, { color: '#223794' }]}>{item?.invoiceTotal ? `€ ${session?.userDetails?.userRole !== 5 ? formatEuropeNumbers(item?.invoiceTotal) : formatEuropeNumbers(item?.salespartnerOrderDetails?.[0]?.invoiceTotal)}` : "-"}</Text>
        </View>
        <View style={styles.infoBox}>
          {currentLanguage !== "de" ? <Text style={styles.infoLabel}>Total Amount</Text> : <Text style={styles.infoLabel}>Gesamtbetrag</Text>}
          <Text style={styles.infoValue}>{item?.productsTotalAmount ? `€ ${session?.userDetails?.userRole !== 5 ? formatEuropeNumbers(item?.productsTotalAmount) : formatEuropeNumbers(item?.salespartnerOrderDetails?.[0]?.totalAmount)}` : "-"}</Text>
        </View>
        <View style={styles.infoBox}>
          {currentLanguage !== "de" ? <Text style={styles.infoLabel}>Date</Text> : <Text style={styles.infoLabel}>Datum</Text>}
          <Text style={styles.infoValue}>{item?.createdAt ? formatDate(item?.createdAt) : "-"}</Text>
        </View>
        {session?.user?.role != 5 && (
          <View style={styles.infoBox}>
            {currentLanguage !== "de" ? <Text style={styles.infoLabel}>Commission</Text> : <Text style={styles.infoLabel}>Kommission</Text>}
            <Text style={styles.infoValue}>{item?.userDetails?.salesPerson?.firstName ? (`€ ${formatEuropeNumbers((parseFloat(item?.productsTotalAmount) * parseFloat(item?.userDetails?.salesPerson?.userRoleDet?.[0]?.commission)) / 100)}`) : "-"}</Text>
          </View>
        )}
        {session?.user?.role != 5 && item?.addressDetails ? (
          <View style={styles.infoBox}>
            {currentLanguage !== "de" ? <Text style={styles.infoLabel}>PostCode</Text> : <Text style={styles.infoLabel}>PLZ</Text>}
            <Text style={styles.infoValue}>{item?.addressDetails}</Text>
          </View>
        ) : null}
      </View>
    </AnimatedAdminCard>
  );
});

const OrderAdmin = () => {
  const insets = useSafeAreaInsets();
  const { headerHeight, headerTranslateY, headerOpacity, onHeaderLayout, onScroll } = useCollapsibleHeader(66);
  const [subHeaderHeight, setSubHeaderHeight] = useState(92);
  const toast = useToast();
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.language;
  const [page, setPage] = useState(1);
  const dispatch: AppDispatch = useDispatch();
  const [searchParam, setSearchParam] = useState('')
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState();
  const [orderStatus, setOrderStatus] = useState<any>(null);
  const [salesPersons, setSalesePersons] = useState(null);
  const [userFilter, setUserFilter] = useState<any>(null)
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0 });
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [isActionMenuVisible, setActionMenuVisible] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const loading = useSelector((state: RootState) => state.order.loading);
  const hasMore = useSelector((state: RootState) => state.order.hasMore);
  const adminPage = useSelector((state: RootState) => state.order.page);
  const orderList = useSelector((state: RootState) => state.order.orderList);
  const { usersList } = useSelector((state: RootState) => state?.user);
  // const { usersListOrder } = useSelector((state: RootState) => state?.user);
  // const insets = useSafeAreaInsets();
  const [sorting, setSorting] = useState({ direction: "desc", fieldName: "id" });
  const [filteredList, setFilteredList] = useState(orderList || []);
  const [archieve, setArchive] = useState(0);
  const [yearFilter, setYearFilter] = useState(null);
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [editAmountDetails, setEditAmountDetails] = useState<any>({
    id: null,
    validAmount: null,
  });
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [transactionId, setTransactionId] = useState<any>("");
  const [paymentType, setPaymentType] = useState("fully");
  const [paymentModel, setPaymentModel] = useState(false);
  const [paidAmount, setPaidAmount] = useState<any>(0);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const loadingMoreRef = useRef(false);
  const initialPairDoneRef = useRef(false);
  const margin = 20;
  const menuWidth = 200;
  const screenWidth = Dimensions.get('window').width;
  const paymentDetails: any = useSelector(
    (state: RootState) => state?.balancesheet?.balancesheetInfo,
  );
  const latestPayment = paymentDetails?.[paymentDetails.length - 1];
  const isFocused = useIsFocused();

  useFocusEffect(
    useCallback(() => {
      const fetchInitialSalesData = async () => {
        if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
          const config = {
            accessToken: session?.user?.accessToken,
          };
          try {
            await dispatch(getUsersListing({ config, showDeleted: false, salesPerson: false, page: 1, ps: -1 }));
          } catch (error) {

          }
        }
      };
      fetchInitialSalesData();
    }, [session?.user?.accessToken, isFocused])
  );

  const handleEditPayment = async (payment: any) => {
    setPaymentType("half");
    setPaidAmount(payment?.paidAmount);
    setTransactionId(payment?.transactionId);
    let remainingAmount = 0;
    if (paymentDetails?.length > 0) {
      let totalPaidAmount = 0;
      paymentDetails?.map((item: any) => {
        totalPaidAmount = totalPaidAmount + item?.paidAmount;
      });
      remainingAmount =
        payment?.totalAmount - totalPaidAmount + payment?.paidAmount;
    }
    setEditAmountDetails({
      id: payment?.id,
      validAmount: remainingAmount || null,
    });
  };

  const handleDeletePayment = async (paymentId: any) => {
    const response = await ApiService.delete(
      `/delete-balance-sheet/${paymentId}`,
    );

    const result = await response.json();
    if (response.ok && result?.status === 1) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(
        getBalancesheetInfo({
          config,
          orderId: paymentDetails?.[0]?.orderId,
        }),
      );
      setPaidAmount("")
      RefreshList();

    }
    setEditAmountDetails({
      id: null,
      validAmount: null,
    });
  };


  const updatePaymentAmount = async () => {
    try {
      setLoadingSubmit(true)
      if (paidAmount > 0) {
        if (
          (editAmountDetails?.validAmount > 0
            ? editAmountDetails?.validAmount
            : paymentDetails[paymentDetails?.length - 1]?.remainingAmount) <
          parseFloat(paidAmount)
        ) {
          toast.show("Please enter valid amount", {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
            successColor: "green"
          })
          return;
        } else {
          const url = editAmountDetails?.id
            ? `/update-balance-sheet/${editAmountDetails?.id}`
            : `/create-balance-sheet`;
          const payload = {
            orderId: paymentDetails[paymentDetails?.length - 1]?.orderId,
            transactionId: transactionId,
            totalAmount: paymentDetails[paymentDetails?.length - 1]?.totalAmount,
            remainingAmount: 0,
            paidAmount: parseFloat(paidAmount) || 0,
          };
          const config = {
            accessToken: session?.user?.accessToken,
          };
          if (!paymentDetails || !paymentDetails[paymentDetails?.length - 1]?.orderId) return;
          const response = await ApiService.post(url, payload, config);
          const data = await response.json();
          if (response?.ok && data?.status === 1) {
            setLoadingSubmit(false)
            setPaidAmount(0);
            setTransactionId("");
            RefreshList();
            setPaymentModel(false);
            setEditAmountDetails({
              id: null,
              validAmount: null,
            });
          } else {
            setPaymentModel(false);
            setEditAmountDetails({
              id: null,
              validAmount: null,
            });
          }
        }
      } else {
        setLoadingSubmit(false)
      }
    } catch (error: any) {
      toast.show("Error in update-payment Amount ", {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      })
      setLoadingSubmit(false)
    } finally {
      setPaymentModel(false);
    }
  };

  const openPaymentPopup = (id: any) => {
    const config = {
      accessToken: session?.user?.accessToken,
    };
    setEditAmountDetails({
      id: null,
      validAmount: null,
    });
    dispatch(
      getBalancesheetInfo({
        config,
        orderId: id,
      }),
    )
      .then((result: any) => {
        if (result?.payload?.status == 1) {
          setPaidAmount(
            result?.payload?.data?.[result?.payload?.data?.length - 1]
              ?.remainingAmount,
          );
          setPaymentModel(true);
        }
      })
      .catch(() => { });
  };

  const renderPaymentHistory = () => {
    const historyItems = paymentDetails?.slice(1) || [];
    return (
      <View style={styles.historySectionCard}>
        <View style={styles.historySectionHeader}>
          <View style={styles.historySectionHeaderLeft}>
            <View style={styles.historyHeaderIcon}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
                  stroke="#223794"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
            <Text style={styles.tableTitle}>{t("adminMenu.orderSection.PaymentHistory") || "Payment History"}</Text>
          </View>
          <View style={styles.historyCountPill}>
            <Text style={styles.historyCountText}>{historyItems.length}</Text>
          </View>
        </View>

        {historyItems.length === 0 ? (
          <View style={styles.historyEmptyRow}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"
                stroke="#94A3B8"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.emptyText}>{t("adminMenu.orderSection.NopaymentDetailsAvailable")}</Text>
          </View>
        ) : (
          <View style={styles.historyListWrap}>
            {historyItems.map((item: any, idx: number) => (
              <View
                key={item.id?.toString() ?? idx}
                style={[styles.historyCard, idx === historyItems.length - 1 && { marginBottom: 0 }]}
              >
                <View style={styles.historyCardLeft}>
                  <Text style={styles.historyAmount}>€ {item.paidAmount}</Text>
                  <Text style={styles.historyMeta}>
                    {new Date(item.updatedAt).toLocaleDateString()} {item.transactionId ? `• ID: ${item.transactionId}` : ''}
                  </Text>
                </View>
                <View style={styles.historyActions}>
                  <TouchableOpacity onPress={() => handleEditPayment(item)} style={styles.actionBtn} activeOpacity={0.75}>
                    <EditAdminIcon width={17} height={17} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeletePayment(item.id)} style={[styles.actionBtn, styles.deleteActionBtn]} activeOpacity={0.75}>
                    <DeleteAdminIcon width={15} height={15} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };


  const options = [
    hasPermission("view-order", session?.user?.alias) &&
    //@ts-ignore
    {
      label: `${t("adminMenu.orderSection.View")}`, onPress: () => handleView(selectedOrder.id)
    },
    //@ts-ignore
    (session?.userDetails?.userRole == 1 ||
      session?.userDetails?.userRole == 2) && selectedOrder?.status != 5 && {
      label: `Update Payment`, onPress: () => {
        setActionMenuVisible(false)
        openPaymentPopup(selectedOrder.id)
      }
    },
  ];

  const handleMorePress = useCallback((order: any, ref: any) => {
    if (ref) {
      ref.measureInWindow((x: any, y: any, width: any, height: any) => {
        let validX = isNaN(x) ? 0 : x;
        const validY = isNaN(y) ? 0 : y + height;

        if (validX + menuWidth + margin > screenWidth) {
          validX = screenWidth - menuWidth - margin;
        }

        setIconPosition({ x: validX, y: validY });
        setSelectedOrder(order);
        setActionMenuVisible(true);
      });
    }
  }, [menuWidth, margin, screenWidth]);

  const handleCancel = () => {
    setShowConfirmAlert(false);
  };

  const handleView = (id: any) => {
    navigation.navigate('OrderCreate', { orderId: id, randomValue: Math.random(), RefreshList })
    setActionMenuVisible(false);
  };

  const removeOrder = (order: any) => {
    const config = {
      accessToken: session?.user?.accessToken,
    };
    ApiService.delete(`/order/${order}`, config)
      .then((result) => {
        return result.json();
      })
      .then((result) => {
        if (result.status !== 1) {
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
          setPage(1);
          //@ts-ignore
          dispatch(resetOrderList());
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
    setShowConfirmAlert(false)
  };


  const handleChangeText = useCallback((text: string) => {
    setSearchText(text);
    setPage(1)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current); // Clear previous debounce call
    }
    searchTimeoutRef.current = setTimeout(() => {
      //@ts-ignore
      dispatch(resetOrderList());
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

  useFocusEffect(
    useCallback(() => {
      if (!session?.user?.accessToken) return;
      //@ts-ignore
      dispatch(resetOrderList());
      setPage(1);
      setFocusTrigger(prev => prev + 1);
    }, [session?.user?.accessToken, dispatch])
  );

  useEffect(() => {
    setIsInitialLoading(true);
    RefreshList().finally(() => {
      setIsInitialLoading(false);
    });
  }, [salesPersons, orderStatus, userFilter, archieve, yearFilter, session, searchParam, sorting, focusTrigger]); // eslint-disable-line react-hooks/exhaustive-deps


  const handleFilterChange = (newSalesPersons: any, newOrderStatus: any, newUsers: any, archieve: any, yearFilter: any) => {
    setSalesePersons(newSalesPersons);
    setOrderStatus(newOrderStatus);
    setUserFilter(newUsers)
    setArchive(archieve)
    setYearFilter(yearFilter)
    setPage(1);
    //@ts-ignore
    dispatch(resetOrderList());
  };


  const RefreshList = async () => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const config = {
        accessToken: session?.user?.accessToken,
      };

      dispatch(
        getOrderList({
          config,
          salesPersons: salesPersons,
          page: page || 1,
          ps: 10,
          q: searchParam,
          orderListBy: sorting?.direction,
          orderListTo: sorting?.fieldName,
          status: orderStatus,
          archive: archieve,
          userFilter: userFilter,
          yearFilter: yearFilter,
          role: session?.user?.role,
        })
      ).unwrap().then((result: any) => {
        if (result?.payload?.status == 1) {
        }
      });
    }

  }
  // Reset initial-pair guard on every filter/search/sort change
  useEffect(() => {
    initialPairDoneRef.current = false;
  }, [salesPersons, orderStatus, userFilter, archieve, yearFilter, searchParam, sorting]);

  // Auto-fetch page 2 silently right after the initial page-1 load
  useEffect(() => {
    if (adminPage !== 2 || !hasMore || loadingMoreRef.current || initialPairDoneRef.current) return;
    if (!session?.user?.accessToken) return;
    initialPairDoneRef.current = true;
    loadingMoreRef.current = true;
    dispatch(getOrderList({
      config: { accessToken: session?.user?.accessToken },
      salesPersons, page: 2, ps: 10, q: searchParam,
      orderListBy: sorting?.direction, orderListTo: sorting?.fieldName,
      status: orderStatus, archive: archieve, userFilter, yearFilter,
      role: session?.user?.role,
    })).unwrap().catch(() => { }).finally(() => { loadingMoreRef.current = false; });
  }, [adminPage, hasMore]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchNextPair = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) return;
    loadingMoreRef.current = true;
    const currentPage = store.getState().order.page;
    const cfg = { accessToken: session?.user?.accessToken };
    const buildOrderRequest = (pageNum: number) => ({
      config: cfg, salesPersons, page: pageNum, ps: 10, q: searchParam,
      orderListBy: sorting?.direction, orderListTo: sorting?.fieldName,
      status: orderStatus, archive: archieve, userFilter, yearFilter,
      role: session?.user?.role,
    });
    try {
      await dispatch(getOrderList(buildOrderRequest(currentPage))).unwrap();
      const hasMoreNow = store.getState().order.hasMore;
      if (hasMoreNow) {
        await dispatch(getOrderList(buildOrderRequest(currentPage + 1))).unwrap();
      }
    } catch { }
    finally {
      loadingMoreRef.current = false;
    }
  }, [dispatch, session, salesPersons, searchParam, sorting, orderStatus, archieve, userFilter, yearFilter, hasMore]);

  const handleScroll = useCallback(({ nativeEvent }: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
    const scrollable = contentSize.height - layoutMeasurement.height;
    if (scrollable <= 0) return;
    const progress = contentOffset.y / scrollable;
    if (progress >= 0.5 && hasMore && !loadingMoreRef.current) {
      fetchNextPair();
    }
  }, [hasMore, fetchNextPair]);

  const onCombinedScroll = useCallback((e: any) => {
    onScroll(e);
    handleScroll(e);
  }, [onScroll, handleScroll]);

  const RefreshListManually = async () => {
    setOrderStatus(null)
    setSalesePersons(null)
    setUserFilter(null)
    setArchive(0)
    setYearFilter(null)
    RefreshList()
  }

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });

    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    // Cleanup subscriptions
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    netConnection && RefreshList();
  }, [netConnection]);

  useEffect(() => {
    setFilteredList(orderList);
  }, [orderList]);

  const handleOpenModal = (modalName: string) => {
    setSortModalVisible(true);
    setActiveModal(modalName);
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setSortModalVisible(false);
  };

  const handleYasButton = () => {
    removeOrder(currentUserId);
  };

  const renderFooter = useCallback(() => {
    return loading ?
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View> : null;
  }, [loading]);

  const renderOrderItem = useCallback(({ item }: any) => {
    return <OrderItem item={item} onMorePress={handleMorePress} session={session} currentLanguage={currentLanguage} />;
  }, [handleMorePress, session, currentLanguage]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    //@ts-ignore
    dispatch(resetOrderList());
    RefreshListManually()
    setRefreshing(false);
  }, []);

  const hasActiveFilters = Boolean(
    salesPersons != null ||
    orderStatus !== null ||
    userFilter !== null ||
    Boolean(archieve) ||
    yearFilter !== null
  );

  const webNoOutline: any = Platform.select({
    web: { outlineStyle: "none" },
    default: {},
  });

  return (
    <View style={styles.container}>
      <Animated.View
        onLayout={onHeaderLayout}
        style={[
          styles.stickyHeaderContainer,
          {
            transform: [{ translateY: headerTranslateY }],
            opacity: headerOpacity,
          },
        ]}
      >
        <LinearGradient colors={["#EEF0FF", "#F8FAFC"]} style={styles.headerGradient}>
          <View style={styles.searchContainer}>
            <AdminCommonSearch
              showArrow={false}
              showMenu={true}
              showSearches={true}
              onSearch={handleChangeText}
              setSearchText={setSearchText}
              searchText={searchText}
              searchPlaceholder={`${t("adminMenu.orderSection.SearchOrders")}`}
            />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        onLayout={(e: LayoutChangeEvent) => {
          const h = Math.round(e.nativeEvent.layout.height);
          if (h > 0 && Math.abs(h - subHeaderHeight) > 1) {
            setSubHeaderHeight(h);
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
        <View style={styles.stickySubBarInner}>
          <View style={styles.titleHeaderRow}>
            <View style={styles.titleLeftRow}>
              <Text style={styles.activeTab}>{`${t("adminMenu.orderSection.Orders")}`}</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{filteredList.length}</Text>
              </View>
            </View>
            {hasActiveFilters && (
              <TouchableOpacity
                style={styles.resetChip}
                onPress={RefreshListManually}
                activeOpacity={0.75}
              >
                <Text style={styles.resetChipText}>{t("filter.Reset", "Reset")}</Text>
              </TouchableOpacity>
            )}
          </View>

          {(session?.userDetails?.userRole == 2 || session?.userDetails?.userRole == 1) && (
            <ScrollView
              contentContainerStyle={styles.filterSection}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              <AnimatedFilterChip
                label={currentLanguage === "de" ? "Vertriebsmitarbeiter" : "Sales Person"}
                active={salesPersons != null}
                onPress={() => handleOpenModal('salesPerson')}
              />
              <AnimatedFilterChip
                label={currentLanguage === "de" ? "Zustand" : "Status"}
                active={orderStatus !== null}
                onPress={() => handleOpenModal('status')}
              />
              <AnimatedFilterChip
                label={currentLanguage === "de" ? "Benutzer" : "Users"}
                active={userFilter !== null}
                onPress={() => handleOpenModal('Users')}
              />
              <AnimatedFilterChip
                label={currentLanguage === "de" ? "Bestellzeitraum" : "Order Date Range"}
                active={Boolean(archieve)}
                onPress={() => handleOpenModal('Archive Order')}
              />
              {Boolean(archieve) && (
                <AnimatedFilterChip
                  label={currentLanguage === "de" ? "Jahresfilter" : "Year filter"}
                  active={yearFilter !== null}
                  onPress={() => handleOpenModal('Year filter')}
                />
              )}
            </ScrollView>
          )}
        </View>
      </Animated.View>

      <View>
        {(activeModal === 'salesPerson') && (
          <FilterModal
            isVisible={isSortModalVisible}
            onClose={handleCloseModal}
            data={usersList?.length > 0
              ? usersList
                ?.map((item: any, i: any) => {
                  if (item?.userRoleDet?.isAdmin == 3 && item?.status == 1) {
                    return {
                      label: `${`${item.firstName} ${item.lastName} (${item?.email})`.slice(0, 25)}...`,
                      value: item?.id,
                    };
                  } else {
                    return null;
                  }
                })
                ?.filter((item: any) => item !== null)
                .sort((a: any, b: any) => {
                  if (a.label < b.label) return -1;
                  if (a.label > b.label) return 1;
                  return 0;
                })
              : []}
            value={salesPersons}
            onChange={(selectedSalesPerson: any) => {
              // handleFilterChange(orderStatus, selectedSalesPerson.value);
              handleFilterChange(selectedSalesPerson.value, orderStatus, userFilter, archieve, yearFilter);
            }}
            placeholder={t("adminMenu.orderSection.SalesPerson")}
            clearValue={() => setSalesePersons(null)}
          />
        )}
        {activeModal === 'status' && (
          <FilterModal
            isVisible={isSortModalVisible}
            onClose={handleCloseModal}
            data={currentLanguage !== "de" ? orderStatusOption : orderStatusOptionGerman}
            value={orderStatus}
            onChange={(selectedStatus: any) => {
              handleFilterChange(salesPersons, selectedStatus.value, userFilter, archieve, yearFilter);
            }}
            placeholder={t("adminMenu.orderSection.Status")}
            clearValue={() => setOrderStatus(null)}
          />
        )}
        {activeModal === 'Users' && (
          <FilterModal
            isVisible={isSortModalVisible}
            onClose={handleCloseModal}
            data={
              usersList?.length > 0
                ? Array.from(
                  new Map(
                    usersList
                      ?.map((item: any) => {
                        const isAdmin = Number(
                          item?.userRoleDet?.isAdmin ?? item?.userRoleDet?.[0]?.isAdmin
                        );

                        if (isAdmin === 0 || isAdmin === 4) {
                          return [
                            item.id,
                            {
                              label: `${`${item.firstName} ${item.lastName} (${item?.email})`.slice(0, 25)}...`,
                              value: item?.id,
                            },
                          ];
                        }
                        return null;
                      })
                      ?.filter(Boolean)
                  ).values()
                ).sort((a: any, b: any) => a.label.localeCompare(b.label))
                : []
            }
            value={userFilter}
            onChange={(selectedUser: any) => {
              handleFilterChange(salesPersons, orderStatus, selectedUser.value, archieve, yearFilter);
            }}
            placeholder={t("adminMenu.orderSection.FilterByUsers")}
            clearValue={() => setUserFilter(null)}
          />
        )}

        {activeModal === 'Archive Order' && (
          <FilterModal
            isVisible={isSortModalVisible}
            onClose={handleCloseModal}
            data={ArchiveOrderOptionList}
            value={archieve}
            onChange={(selectedArchieve: any) => {
              handleFilterChange(salesPersons, orderStatus, userFilter, selectedArchieve?.value, yearFilter);
            }}
          />
        )}

        {activeModal === 'Year filter' && (
          <FilterModal
            isVisible={isSortModalVisible}
            onClose={handleCloseModal}
            data={YearFilter()}
            value={yearFilter}
            onChange={(selectedYearFilter: any) => {
              handleFilterChange(salesPersons, orderStatus, userFilter, archieve, selectedYearFilter.value);
            }}
            placeholder={t("adminMenu.orderSection.FilterByYear")}
            clearValue={() => setYearFilter(null)}
          />
        )}

      </View>

      {filteredList.length > 0 ? (
        <FlatList
          data={filteredList}
          renderItem={renderOrderItem}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={[
            styles.orderList,
            { paddingTop: headerHeight + subHeaderHeight + 10 },
          ]}
          ListFooterComponent={renderFooter}
          onScroll={onCombinedScroll}
          scrollEventThrottle={16}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={10}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLOURS.blue}
              progressViewOffset={headerHeight + subHeaderHeight}
            />
          }
        />) : !isInitialLoading && !loading && filteredList.length == 0 ?
        <ScrollView
          contentContainerStyle={[
            styles.orderList,
            { paddingTop: headerHeight + subHeaderHeight + 24, flexGrow: 1, justifyContent: "center" },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLOURS.blue}
              progressViewOffset={headerHeight + subHeaderHeight}
            />
          }
        >
          <AdminEmptyState
            title={t("common.NoOrderFound")}
            icon={
              <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 7h6m-6 4h4"
                  stroke="#223794"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            }
          />
        </ScrollView>
        : (
          <View style={{ flex: 1, paddingTop: headerHeight + subHeaderHeight }}>
            <AdminLoading title={t("loading.PleaseWaitLoading")} />
          </View>
        )}

      <ActionMenu
        isVisible={isActionMenuVisible}
        onClose={() => setActionMenuVisible(false)}
        position={iconPosition}
        options={options}
      />
      <ConfirmDialogPopup
        visible={showConfirmAlert}
        message={t("confirmAfter.AreYouSureToDeleteOrder")}
        onConfirm={handleYasButton}
        onCancel={handleCancel}
        confirmText={t("confirmAfter.Yes")}
        cancelText={t("confirmAfter.No")}
        iconType="delete"
      />
      {hasPermission("create-order", session?.user?.alias) && (
        <AnimatedFab
          bottomOffset={Math.max(insets.bottom, 14)}
          onPress={() => {
            dispatch(setBalanceSheetInfo(null))
            navigation.navigate("OrderCreate", {
              randomValue: Math.random(), removeCoupon: true,
              setSalesePersons,
              setUserFilter,
              setArchive,
              setYearFilter,
              setSearchText,
              setSearchParam,
              setOrderStatus,
              RefreshList
            })
          }}
        />
      )}


      <Modal
        visible={paymentModel}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPaymentModel(false);
          setPaidAmount(0);
          setTransactionId(null);
        }}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => {
            setPaymentModel(false);
            setPaidAmount(0);
            setTransactionId(null);
          }}
        >
          <Pressable
            style={[
              styles.modalContainer,
              { maxWidth: 480, width: '92%', alignSelf: 'center' },
            ]}
            onPress={() => {}}
          >
            <View style={styles.modalHeaderBar}>
          <View style={styles.modalHeaderLeft}>
            <View style={styles.modalHeaderBadge}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7zm0 3h20M6 15h4"
                  stroke="#223794"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: "#0F172A" }]}>{t("adminMenu.orderSection.PaymentInformation")}</Text>
              {selectedOrder?.id ? (
                <Text style={styles.modalSubtitle}>
                  {t("orderPage.orderId")} - {selectedOrder?.userDetails?.userRoleDet?.[0]?.isAdmin == 4 ? formatDropshipperId(selectedOrder?.id) : formatId(selectedOrder?.id)}
                </Text>
              ) : null}
            </View>
          </View>
          <TouchableOpacity
            style={styles.closeCircleBtn}
            onPress={() => {
              setPaymentModel(false);
              setPaidAmount(0);
              setTransactionId(null);
            }}
            activeOpacity={0.7}
          >
            <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
              <Path d="M18 6 6 18M6 6l12 12" stroke="#475569" strokeWidth={2.2} strokeLinecap="round" />
            </Svg>
          </TouchableOpacity>
        </View>

        <View style={styles.modalDivider} />

        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {paymentDetails && (paymentDetails[paymentDetails?.length - 1]
            ?.remainingAmount != 0 ||
            paymentType == "half") && (
              <RadioButton.Group
                onValueChange={(newValue) => {
                  setPaymentType(newValue);
                  if (newValue === 'fully') {
                    setPaidAmount(paymentDetails[paymentDetails?.length - 1]?.remainingAmount);
                  } else {
                    setPaidAmount(0);
                  }
                }}
                value={paymentType}
              >
                <View style={styles.radioGroup}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[styles.radioItem, paymentType === 'fully' && styles.radioItemActive]}
                    onPress={() => {
                      setPaymentType('fully');
                      setPaidAmount(paymentDetails[paymentDetails?.length - 1]?.remainingAmount);
                    }}
                  >
                    <View style={[styles.radioDotOuter, paymentType === 'fully' && styles.radioDotOuterActive]}>
                      {paymentType === 'fully' && <View style={styles.radioDotInner} />}
                    </View>
                    <Text style={[styles.radioText, paymentType === 'fully' && styles.radioTextActive]}>
                      {t("adminMenu.orderSection.FullyPaid")}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[styles.radioItem, paymentType === 'half' && styles.radioItemActive]}
                    onPress={() => {
                      setPaymentType('half');
                      setPaidAmount(0);
                    }}
                  >
                    <View style={[styles.radioDotOuter, paymentType === 'half' && styles.radioDotOuterActive]}>
                      {paymentType === 'half' && <View style={styles.radioDotInner} />}
                    </View>
                    <Text style={[styles.radioText, paymentType === 'half' && styles.radioTextActive]}>
                      {t("adminMenu.orderSection.PartiallyPaid")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </RadioButton.Group>
            )}

          <View style={styles.paymentSummaryCard}>
            <View style={styles.paymentSummaryBox}>
              <Text style={styles.paymentSummaryLabel}>{t("adminMenu.orderSection.TotalAmount")}</Text>
              <Text style={styles.paymentSummaryValue}>
                € {paymentDetails?.[paymentDetails.length - 1]?.totalAmount || '0.00'}
              </Text>
            </View>
            <View
              style={[
                styles.paymentSummaryBox,
                Number(paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || 0) > 0
                  ? styles.paymentSummaryBoxDue
                  : styles.paymentSummaryBoxPaid,
              ]}
            >
              <Text
                style={[
                  styles.paymentSummaryLabel,
                  {
                    color:
                      Number(paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || 0) > 0
                        ? '#B91C1C'
                        : '#15803D',
                  },
                ]}
              >
                {t("adminMenu.orderSection.DueAmount")}
              </Text>
              <Text
                style={[
                  styles.paymentSummaryValue,
                  {
                    color:
                      Number(paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || 0) > 0
                        ? '#DC2626'
                        : '#16A34A',
                  },
                ]}
              >
                € {paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || '0.00'}
              </Text>
            </View>
          </View>

          {renderPaymentHistory()}

          {(paymentDetails?.[paymentDetails.length - 1]?.remainingAmount !== 0 || paymentType === 'half') && (
            <View style={styles.formFieldsWrap}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>{t("adminMenu.orderSection.EnterAmountToBePaid")}</Text>
                <Text style={styles.maxHint}>
                  Max: € {editAmountDetails?.validAmount > 0 ? editAmountDetails.validAmount : paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || 0}
                </Text>
              </View>
              <View
                style={[
                  styles.inputRow,
                  !((paymentType && paymentType !== 'fully') || (paymentDetails && paymentDetails[0]?.payAmount == 0)) &&
                  styles.inputRowDisabled,
                ]}
              >
                <View style={styles.currencyPrefixBadge}>
                  <Text style={styles.currencyPrefixText}>€</Text>
                </View>
                <TextInput
                  style={[styles.input, webNoOutline]}
                  keyboardType="numeric"
                  value={String(paidAmount)}
                  onChangeText={(text: any) => {
                    const numericValue = parseFloat(text);
                    const maxAllowed =
                      editAmountDetails?.validAmount > 0
                        ? editAmountDetails.validAmount
                        : paymentDetails?.[paymentDetails.length - 1]?.remainingAmount || 0;
                    if (!isNaN(numericValue)) {
                      if (numericValue <= 0) {
                        setPaidAmount('0');
                      } else if (numericValue > maxAllowed) {
                        setPaidAmount(maxAllowed);
                      } else {
                        setPaidAmount(numericValue);
                      }
                    } else {
                      setPaidAmount('');
                    }
                  }}
                  editable={(paymentType && paymentType !== 'fully') || (paymentDetails && paymentDetails[0]?.payAmount == 0)}
                />
              </View>

              <Text style={[styles.label, { marginTop: 14 }]}>
                {t("adminMenu.orderSection.TransactionIDReference")} (Optional)
              </Text>
              <View style={styles.inputRow}>
                <View style={styles.inputIconWrap}>
                  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"
                      stroke="#64748B"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
                <TextInput
                  style={[styles.input, webNoOutline]}
                  value={transactionId}
                  onChangeText={setTransactionId}
                  placeholder={t("adminMenu.orderSection.TransactionID")}
                  placeholderTextColor={"#94A3B8"}
                />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.buttonRow, isKeyboardVisible ? {
          ...Platform.select({
            ios: {
              marginBottom: 300
            },
            android: {
              marginBottom: 300
            }
          })
        } : {}]}>
          <Button
            mode="outlined"
            onPress={() => {
              setPaymentModel(false);
              setPaidAmount(0);
              setTransactionId(null);
            }}
            style={styles.modalCancelBtn}
            textColor="#475569"
          >
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#475569' }}>{t("adminMenu.orderSection.GoBack")}</Text>
          </Button>

          {(latestPayment?.remainingAmount !== 0 || paymentType === 'half') && (
            <Button
              mode="contained"
              onPress={() => updatePaymentAmount()}
              style={styles.modalPrimaryBtn}
              loading={loadingSubmit}
              disabled={loadingSubmit}
              textColor="#fff"
            >
              <Text style={{ fontSize: 14, color: "#fff", fontWeight: '700' }}>{t("adminMenu.orderSection.UpdatePayment")}</Text>
            </Button>)}
        </View>
          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
};

export default OrderAdmin;
