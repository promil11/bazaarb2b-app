
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useIsFocused, useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { createSelector } from "@reduxjs/toolkit";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Dimensions,
  FlatList,
  LayoutChangeEvent,
  Modal,
  Platform,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ScrollView } from "react-native-gesture-handler";
import LinearGradient from "react-native-linear-gradient";
import { ActivityIndicator, Button } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import ActionMenu from "../../../components/ActionMenu/ActionMenu.tsx";
import AdminCommonSearch from "../../../components/AdminCommonSearch/AdminCommonSearch.tsx";
import {
  AdminEmptyState,
  AnimatedAdminCard,
  AnimatedFab,
  AnimatedFilterChip,
} from "../../../components/AdminCommonSearch/AdminUiPrimitives.tsx";
import AdminLoading from "../../../components/AdminLoading/AdminLoading";
import ConfirmDialogPopup from "../../../components/ConfirmDialogPopup/ConfirmDialogPopup.tsx";
import CrossIcon from "../../../components/Icons/Cross/CrossIcon.tsx";
import ThreeDotIcon from "../../../components/Icons/ThreeDot/ThreeDot.tsx";
import SharePopup from "../../../components/SharePopup/SharePopup.tsx";
import FilterModal from "../../../components/SortModal/SortModal.tsx";
import ToggleSwitch from "../../../components/ToggleSwitch/ToggleSwitch.tsx";
import { UserStatusOption, UserStatusOptionGerman, windowWidth } from "../../../constants/common.constants.ts";
import { getRoleList } from "../../../redux/slices/role/roleSlice.tsx";
import { changeUserStatus, getUsersListing, getUsersListingOrder, resetUserList, salesPersonsCommission, sendApprovalEmail } from "../../../redux/slices/userSlice/userSlice.tsx";
import { AppDispatch, RootState } from "../../../redux/store.ts";
import ApiService from "../../../services/ApiService.tsx";
import { COLOURS } from "../../../Util/Color.ts";
import { useCollapsibleHeader } from "../../../Util/useCollapsibleHeader";
import { hasPermission, removeRepetitions, roles } from "../../../Util/Utilities.tsx";
import styles from "./UserAdmin.ts";

const MailMiniSvg = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Rect x={2} y={4} width={20} height={16} rx={2} stroke="#64748B" strokeWidth={2} />
    <Path d="M22 7l-10 6L2 7" stroke="#64748B" strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const PhoneMiniSvg = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"
      stroke="#64748B"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const CompanyMiniSvg = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={7} width={18} height={14} rx={2} stroke="#64748B" strokeWidth={2} />
    <Path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3" stroke="#64748B" strokeWidth={2} />
  </Svg>
);

const UserCard = React.memo(({ user, onMorePress, currentLanguage }: any) => {
  //@ts-ignore
  const userRef = useRef<TouchableOpacity>(null);

  const initials =
    ((user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")).toUpperCase() ||
    "?";

  let statusBg = "#F1F5F9";
  let statusBorder = "#E2E8F0";
  let statusTextColor = "#64748B";
  let statusDotColor = "#94A3B8";
  let statusLabel = "-";

  if (user?.status == 2) {
    statusBg = "#FEF9C3";
    statusBorder = "#FDE047";
    statusTextColor = "#A16207";
    statusDotColor = "#CA8A04";
    statusLabel = currentLanguage !== "de" ? "Pending" : "Anhängig";
  } else if (user?.status == 1) {
    statusBg = "#DCFCE7";
    statusBorder = "#86EFAC";
    statusTextColor = "#15803D";
    statusDotColor = "#16A34A";
    statusLabel = currentLanguage !== "de" ? "Approved" : "Genehmigt";
  } else if (user?.status == 0) {
    statusBg = "#FEE2E2";
    statusBorder = "#FCA5A5";
    statusTextColor = "#B91C1C";
    statusDotColor = "#EF4444";
    statusLabel = currentLanguage !== "de" ? "Disapproved" : "Nicht genehmigt";
  }

  return (
    <AnimatedAdminCard onPress={() => onMorePress(user, userRef.current)} style={styles.card}>
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 10 }}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.name} numberOfLines={1}>
              {user?.firstName ? `${user?.firstName} ${user?.lastName}` : "-"}
            </Text>
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>
                  {user?.userRoleDet ? user?.userRoleDet?.name : "-"}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: statusBg, borderColor: statusBorder },
                ]}
              >
                <View style={[styles.statusDot, { backgroundColor: statusDotColor }]} />
                <Text style={[styles.statusText, { color: statusTextColor }]}>
                  {statusLabel}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <TouchableOpacity
          ref={userRef}
          onPress={() => onMorePress(user, userRef.current)}
          style={styles.moreBtn}
        >
          <ThreeDotIcon />
        </TouchableOpacity>
      </View>

      <View style={styles.line} />

      <View style={styles.metaGrid}>
        <View style={styles.metadataRow}>
          <View style={styles.metaIconBox}>
            <MailMiniSvg />
          </View>
          <Text style={styles.metadataText} numberOfLines={1}>
            {user.email || "-"}
          </Text>
        </View>
        <View style={styles.metadataRow}>
          <View style={styles.metaIconBox}>
            <PhoneMiniSvg />
          </View>
          <Text style={styles.metadataText} numberOfLines={1}>
            {user.phoneNumber || "-"}
          </Text>
        </View>
        <View style={styles.metadataRow}>
          <View style={styles.metaIconBox}>
            <CompanyMiniSvg />
          </View>
          <Text style={styles.metadataText} numberOfLines={1}>
            {user.companyName || "-"}
          </Text>
        </View>
      </View>
    </AnimatedAdminCard>
  );
});

const UserAdmin = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const selectUsersList = (state: RootState) => state.user.usersList;
  const selectRoleList = (state: RootState) => state.role.roleList;
  const selectLoading = (state: RootState) => state.user.loading;
  const selectHasMore = (state: RootState) => state.user.hasMore;
  const selectSalesPersonsList = createSelector(
    (state: RootState) => state.user.salesPersonsCommissions,
    (salesPersonsCommissions) => removeRepetitions(salesPersonsCommissions)
  );
  const insets = useSafeAreaInsets();
  const isFirstRender = useRef(true);
  const [globalAccess, setGlobalAccess] = useState<any>(false);
  const isTablet = windowWidth >= 600
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const usersList = useSelector(selectUsersList);
  const salesPersonsList = useSelector(selectSalesPersonsList);
  const RoleList = useSelector(selectRoleList);
  const loading = useSelector(selectLoading);
  const hasMore = useSelector(selectHasMore);
  const [unfilterdUser, setUnfilterdUser] = useState(salesPersonsList || []);
  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [salesFilter, setSalesFilter] = useState<any>(null);
  const [roleFilter, setRoleFilter] = useState<any>(null);
  const [searchParam, setSearchParam] = useState('')
  const [stdRoleType, setStdRoleType] = useState<any>(null);
  const [RoleOptions, setRoleOptions] = useState([]);
  const [stdRoleModelType, setStdRoleModelType] = useState<any>(null);
  const [stdRole, setStdRole] = useState(null);
  const [filteredList, setFilteredList] = useState(usersList || []);
  const [activeModal, setActiveModal] = useState<null>(null);
  const [stdRoleModelId, setStdRoleModelId] = useState(null);
  const [currentUserId, setCurrentUserId] = useState();
  const [isChecked, setIsChecked] = useState(false);
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [showDeletedUser, setShowDeletedUser] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isActionMenuVisible, setActionMenuVisible] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [showConfirmAlertPermanentDel, setShowConfirmAlertPermanentDel] = useState<any>({
    status: false,
    type: null,
  });
  const [showStatusConfirmAlert, setShowStatusConfirmAlert] = useState(false);
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [page, setPage] = useState(1);
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0 });
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [sorting, setSorting] = useState({ direction: "desc", fieldName: "id" });
  const isFocused = useIsFocused();
  const [isProductExist, setIsProductExist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const menuWidth = 150;
  const margin = 80;
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const [searchText, setSearchText] = useState("");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [subHeaderHeight, setSubHeaderHeight] = useState(56);
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(64);

  const onSubHeaderLayout = useCallback((e: LayoutChangeEvent) => {
    const measured = Math.round(e.nativeEvent.layout.height);
    if (measured > 0) {
      setSubHeaderHeight((prev) => (prev !== measured ? measured : prev));
    }
  }, []);


  useFocusEffect(
    useCallback(() => {
      resetHeader();
      if (!session?.user?.accessToken) return;

      RefreshList()
    }, [session?.user?.accessToken, isFocused, globalAccess, resetHeader])
  );

  useEffect(() => {
    const fetchLanguage = async () => {

      try {
        let currentLanguage = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLanguage) {
          try {
            setCurrentLanguage(JSON.parse(currentLanguage));
          } catch (parseError) {
            setCurrentLanguage(currentLanguage); // Store as a plain string
          }
        }
      } catch (error) {
        console.error("Error fetching language:", error);
      }
    }
    fetchLanguage()
  }, [])

  const options = [
    session?.user?.permissionList?.some(
      (permission: any) =>
        (permission.includes("global-access") ||
          permission?.includes("users")) &&
        permission?.includes(":")
    ) && hasPermission("edit-user", session?.user?.alias) && { label: `${t("adminMenu.orderSection.Edit")}`, onPress: () => handleEdit(selectedUser?.id) },
    session?.user?.permissionList?.some(
      (permission: any) =>
        (permission.includes("global-access") ||
          permission.includes("users")) &&
        permission.includes("/delete")
    ) && hasPermission("delete-user", session?.user?.alias) && { label: `${t("adminMenu.orderSection.Delete")}`, onPress: () => handleDelete(selectedUser?.id) },
    !(session?.user?.role == 3 &&
      !session?.user?.permissionList.includes("manage/global-access/:userId")) && {
      label: `${t("adminMenu.orderSection.ShareLoginLink")}`, onPress: async () => {
        const userDetails: any = Array.isArray(filteredList)
          ? filteredList.find((item: any) => item?.id == selectedUser?.id)
          : {};
        if (session?.user?.accessToken) {
          const config = {
            accessToken: session?.user?.accessToken,
          };
          const payloadForLog = {
            message: `<b>${session?.userDetails?.firstName} ${session?.userDetails?.lastName}</b> has <b>created</b> login link for <b>${userDetails?.email}</b> this account.`,
            logActionId: 145,
          };
          const response = await ApiService.post(
            `/create-action-log`,
            payloadForLog,
            config
          );
        }
        setActionMenuVisible(false), setPopupVisible(true)
      }
    },
    !session?.user?.permissionList?.some((permission: any) =>
      (permission.includes("global-access"))) && { label: selectedUser?.status == 1 ? `${t("adminMenu.orderSection.Disapprove")}` : `${t("adminMenu.orderSection.Approve")}`, onPress: () => currentUserActionHandler(selectedUser) },
  ];

  //comment: This UseEffect is using for dispatching resetUserList reducer function
  useEffect(() => {
    //@ts-ignore
    if (salesFilter?.value != null && salesFilter?.value != "") {
      setPage(1);
      //@ts-ignore
      dispatch(resetUserList());
    }
  }, [salesFilter])

  useEffect(() => {
    const config = {
      accessToken: session?.user?.accessToken,
    };
    dispatch(getUsersListingOrder({ config, page: 1, ps: -1, isOrderExist: false, salesPerson: false, orderListBy: "desc", orderListTo: "id", showDeleted: false })).unwrap().then((res: any) => {
    });
  }, [])

  const fetchGetUserData = () => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      try {
        dispatch(
          getUsersListing({
            config,
            selectedSales: salesFilter?.value ?? "",
            selectedRole: roleFilter?.value ?? "",
            statusFilter: statusFilter?.value ?? "",
            stdRoleType: stdRoleType?.value ?? "",
            showDeleted: showDeletedUser,
            page: page || 1,
            ps: 10,
            q: searchParam,
            orderListBy:"desc",
            orderListTo: "id",
            isOrderExist: false,
            globalAccess: globalAccess,
          })
        ).unwrap().then((res: any) => {
        });
      } catch (error) { }
    }
  }

  useEffect(() => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getRoleList({ config })).unwrap().then((data) => {
      }).catch(() => { });
      dispatch(salesPersonsCommission({ config }));
    }
  }, [session])

  //comment: This UseEffect is using for dispatching getRoleList, salesPersonsCommission reducer function also set data in state variables
  useEffect(() => {
    setFilteredList(usersList);

    if (salesPersonsList.length > 0 && !salesFilter && !roleFilter && !statusFilter && !stdRoleType) {
      setUnfilterdUser(salesPersonsList);
    }
    //@ts-ignore
  }, [session, roleFilter?.value, salesFilter, statusFilter, stdRoleType?.value, usersList]);


  //  //comment: This UseEffect is using for dispatching getUsersListing reducer function
  useEffect(() => {
    if (!session?.user?.accessToken) return;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return; // ⛔ skip duplicate first render
    }

    fetchGetUserData()
  }, [session, salesFilter, roleFilter?.value, statusFilter, stdRoleType?.value, searchParam, sorting, page]);


  const reStartUserAdminDetail = () => {
    fetchGetUserData();
  }

  useEffect(() => {
    netConnection && reStartUserAdminDetail();
  }, [netConnection]);


  //comment: This UseEffect is using for set data in state variables when isChecked is true filtered data according to admin type when isChecked is true else set all userRoleOption
  useEffect(() => {
    if (isChecked) {
      setRoleOptions(
        //@ts-ignore
        userRoleOption.length > 0 && userRoleOption?.filter((item) => item?.isAdmin == 0));
    } else {
      //@ts-ignore
      setRoleOptions(userRoleOption.length > 0 ? userRoleOption : []);
    }
  }, [isChecked, RoleList]);


  const salesPeronOption =
    unfilterdUser?.length > 0
      ? unfilterdUser?.map((item: any, i: any) => {
        return {
          label: item?.firstName + " " + item?.lastName,
          value: item?.id,
        };
      })
      : [];

  salesPeronOption.unshift({
    label: "All Sales Person",
    value: "",
    isAdmin: 0,
  });

  const userRoleOption = RoleList?.map((item: any, i: any) => {
    return {
      label: item?.name,
      value: item?.id,
      isAdmin: item?.isAdmin,
    };
  });

  let roleListOption: any[] = [];

  if (RoleOptions.length > 0) {
    roleListOption = [
      { label: "All Roles", value: "" },
      //@ts-ignore
      ...RoleOptions?.filter((item: any) => item?.isAdmin === stdRoleType?.value || item?.isAdmin === stdRoleModelType?.value)?.map((item: any) => {
        if (session?.user?.role !== 2) {
          if (item?.value !== 2 && item?.value !== 3) {
            return {
              label: item?.label,
              value: item?.value,
              isAdmin: item?.isAdmin,
            };
          } else {
            return null;
          }
        } else {
          return {
            label: item?.label,
            value: item?.value,
            isAdmin: item?.isAdmin,
          };
        }
      })
        ?.filter((item) => item !== null),
    ];
  } else {
    roleListOption = [];
  }

  //comment: This Functionality is using for refresh list and set some state variables to default also dispatching userlisting reducer functions
  const RefreshList = async () => {

    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(
        getUsersListing({
          config,
          selectedSales: salesFilter?.value ?? "",
          selectedRole: roleFilter?.value ?? "",
          statusFilter: statusFilter?.value ?? "",
          stdRoleType: stdRoleType?.value ?? "",
          showDeleted: showDeletedUser,
          page: page,
          ps: 10,
          q: searchParam,
          orderListBy: "desc",
          orderListTo: "id",
          isOrderExist: false,
          globalAccess: globalAccess,
        })
      ).unwrap().then((result) => {
      });
      setUnfilterdUser(salesPersonsList);
    }
  };


  const RefreshListManually = async () => {
    setSalesFilter({ label: "All Sales Person", value: null });
    setRoleFilter({ label: "All Roles", value: null });
    setStatusFilter({ label: "All Status", value: null });
    setStdRoleType({ label: "All User Types", value: null });
    RefreshList()
  };

  //comment: This Functionality is using for assignRole
  const assignRole = async () => {
    let userInfo = {
      userId: currentUserId,
      //@ts-ignore
      roleId: stdRoleModelId?.value,
    };
    const user: any = filteredList.find(
      (userDetails: any) => userDetails?.id == currentUserId
    );
    setLoadingSubmit(true);
    let values = { ...user };
    if (stdRoleModelType?.value == 0) {
      values = {
        ...user,
        createdBy: 829,
      };
    }
    let response, result;
    const config = {
      accessToken: session?.user?.accessToken,
    };
    //@ts-ignore
    response = await ApiService.put(`/user/${currentUserId}`, values, config);
    result = await response.json();
    if (response?.ok && result?.status === 1) {
      //@ts-ignore
      dispatch(changeUserStatus({ userInfo, config }))
        .unwrap()
        .then((res) => {
          setShowModal(false);

          if (res.status !== 1) {
            toast.show(`${res.message}`, {
              type: 'info',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });

            setStdRoleModelType(null);
            setStdRoleModelId(null);
          } else {
            changeStatus(currentUserId, 829);
            toast.show(`${res.message}`, {
              type: 'info',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
            setStdRoleModelType(null);
            setStdRoleModelId(null);
          }

        })
        .catch((err) => {
          toast.show(`${err.message}`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        });
      setLoadingSubmit(false);
      //@ts-ignore
      dispatch(resetUserList());
    } else {
      toast.show(`${result?.error?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
    // }
  };

  //comment: This Functionality is using for "Are you sure you want to delete this product?" modal
  const handleDelete = (deleteProductDetails: any) => {
    setCurrentUserId(deleteProductDetails);
    setShowConfirmAlert(true);
    setActionMenuVisible(false)
  };

  const changeStatus = async (userId: any, createdBy: any) => {
    try {
      const user = filteredList.find((user: any) => user.id === userId);
      if (!user) {
        throw new Error(`${t("loading.UserNotFound")}`);
      }
      //@ts-ignore
      let values = { ...user, createdBy: createdBy || user?.createdBy, sendNotification: false, status: user?.status === 1 ? 0 : 1, };
      let config = {
        accessToken: session?.user?.accessToken,
      };
      //@ts-ignore
      const response = await ApiService.put(`/user/${user.id}`, values, config);
      if (!response.ok) {
        const errorResult = await response.json();
        throw new Error(errorResult?.error?.message || "Failed to update user status.");
      }
      const result = await response.json();
      if (result?.status === 1) {
        //@ts-ignore
        if (user?.status === 0 || user?.status === 2) {
          //@ts-ignore
          dispatch(sendApprovalEmail({ userId: user?.id }))
            .unwrap()
            .then((response) => {
              if (response?.status === 1) {
                toast.show(t("messages.emailSentSucessfully"), {
                  type: 'sucess',
                  placement: "bottom",
                  duration: 2000,
                  animationType: "zoom-in",
                });
              }
            })
            .catch((error) => {
              toast.show(`${error?.message}`, {
                type: 'danger',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
              });
            });
        }

        RefreshList();
        toast.show(t("messages.profileUpdatedSucessfully"), {
          type: 'info',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      } else {
        toast.show(`${result?.error?.message}`, {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
      setShowStatusConfirmAlert(false);
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const currentUserActionHandler = (data: any) => {
    setCurrentUserId(data.id);
    setActionMenuVisible(false)
    if (typeof data?.roleName !== "undefined" && data.roleName == null) {
      setShowModal(true);
    } else {
      setShowStatusConfirmAlert(true)
    }
  }

  useEffect(() => {
    if (
      showConfirmAlertPermanentDel?.type ==
      "Are you sure you want to permanently delete this user? Please note that this action will remove all data associated with the user, including orders, commissions, and products."
    ) {
      getUserInformation(currentUserId);
    }
  }, [currentUserId]);

  const handlePermanentDelete = (id: any, type: any) => {
    setCurrentUserId(id);
    setShowConfirmAlertPermanentDel({ status: true, type: "Are you sure you want to permanently delete this user? Please note that this action will remove all data associated with the user, including orders, commissions, and products." });
  };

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

  const handleOpenModal = (modalName: string) => {
    setSortModalVisible(true);
    //@ts-ignore
    setActiveModal(modalName);
  };

  const handleFilterChange = (status: any, roleType: any, role: any) => {
    setStatusFilter(status);
    setStdRoleType(roleType);
    setRoleFilter(role);
    setPage(1);
    //@ts-ignore
    dispatch(resetUserList());
  };

  const handleFilterClear = (stateToClear: any) => {
    switch (stateToClear) {
      case 'status':
        setStatusFilter(null); // Or set to the initial default value
        break;
      case 'roleType':
        setStdRoleType(null); // Or set to the initial default value
        break;
      case 'role':
        setRoleFilter(null); // Or set to the initial default value
        break;
      case 'salesPerson':
        setSalesFilter(null);
        break;
      default:

    }
    setPage(1);
    //@ts-ignore
    dispatch(resetUserList());
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setSortModalVisible(false);
  };

  const handleCloseAssignModal = () => {
    setShowModal(!showModal);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  const permanentlyDeleteUser = async (userId: any) => {
    const config = {
      accessToken: session?.user?.accessToken,
      headers: {
        'x-forwarded-for': ''
      },
    };
    const response = await ApiService.delete(
      `/delete-user-permanently/${userId}`,
      config,
    );
    const result = await response.json();
    if (response.ok && result?.status === 1) {
      RefreshList();
      toast.show(result?.message, {
        type: "success",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      });
    } else {
      toast.show(result?.error?.message, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      });
    }
  };

  const handleCancel = () => {
    setShowConfirmAlert(false);
  };

  const handleStatusCancel = () => {
    setShowStatusConfirmAlert(false);
  };

  const handleMorePress = (user: any, ref: any) => {
    if (ref) {
      ref.measureInWindow((x: any, y: any, width: any, height: any) => {
        let validX = isNaN(x) ? 0 : x;
        const validY = isNaN(y) ? 0 : y + height;
        if (validX + menuWidth + margin > screenWidth) {
          validX = screenWidth - menuWidth - margin;
        }
        setIconPosition({ x: validX, y: validY });
        setSelectedUser(user);
        setActionMenuVisible(true);
      });
    }
  };
  const handleEdit = (id: any) => {
    navigation.navigate('UserCreate', { userId: id })
    setActionMenuVisible(false);
  };

  const handleYasButton = () => {
    removeUser(currentUserId);
  };
  const handleYasPermanentDeleteButton = () => {
    permanentlyDeleteUser(currentUserId);
  }

  const handleStatusYasButton = () => {
    changeStatus(currentUserId, '')
  };

  const getUserInformation = async (userId: any) => {
    const config = {
      accessToken: session?.user?.accessToken,
    };
    const response = await ApiService.get(
      `/do-user-have-pending-order/${userId}`,
      {},
      config,
    );
    const result = await response.json();
    if (response.ok && result?.status === 1) {
      if (result?.data?.length > 0) {
        setIsProductExist(result?.data?.length);
      } else {
        setIsProductExist(0);
      }
    }
  };

  //comment: This Functionality is using for remove user by clicking delete btn
  const removeUser = (userId: any) => {
    const config = {
      accessToken: session?.user?.accessToken,
    };
    ApiService.delete(`/user/${userId}`, config)
      .then((result) => {
        return result.json();
      })
      .then((result) => {
        if (result.status !== 1) {
          toast.show(`${result?.message}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        } else {
          toast.show(`${result?.message}`, {
            type: 'info',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
        setPage(1);
        //@ts-ignore
        dispatch(resetUserList());
        RefreshList();
      })
      .catch((error) => {
        toast.show(`${error?.message}`, {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      });
    setShowConfirmAlert(false)
  };

  //comment: This Functionality is using for refresh flatlist 
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    //@ts-ignore
    dispatch(resetUserList());
    RefreshListManually()
    setRefreshing(false);
  }, []);


  const renderUserCard = useCallback(({ item }: any) => {
    return <UserCard user={item} onMorePress={handleMorePress} currentLanguage={currentLanguage} />;
  }, [handleMorePress, currentLanguage]);

  const uniqueFilteredUsers = removeRepetitions(filteredList);
  const hasAnyActiveFilter = Boolean(
    (statusFilter !== null && statusFilter?.value != null && statusFilter?.value !== "") ||
      (stdRoleType !== null && stdRoleType?.value != null && stdRoleType?.value !== "") ||
      (roleFilter !== null && roleFilter?.value != null && roleFilter?.value !== "") ||
      (salesFilter !== null && salesFilter?.value != null && salesFilter?.value !== ""),
  );

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.stickyHeaderContainer,
          { transform: [{ translateY: headerTranslateY }] },
        ]}
      >
        <Animated.View
          onLayout={onHeaderLayout}
          style={{ opacity: headerOpacity }}
        >
          <LinearGradient
            colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
            style={styles.headerGradient}
          >
            <AdminCommonSearch
              showArrow={false}
              showMenu={true}
              showSearches={true}
              onSearch={handleChangeText}
              searchText={searchText}
              setSearchText={setSearchText}
              searchPlaceholder={`${t("adminMenu.userSection.SearchUsers")}`}
            />
          </LinearGradient>
        </Animated.View>

        <View style={styles.stickySubBar} onLayout={onSubHeaderLayout}>
          <View style={styles.stickySubBarInner}>
            <View style={styles.titleHeaderRow}>
              <View style={styles.titleLeftRow}>
                <Text style={styles.activeTab}>{t("adminMenu.users")}</Text>
                {uniqueFilteredUsers.length > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {uniqueFilteredUsers.length}
                    </Text>
                  </View>
                )}
              </View>
              {session?.user?.role == 3 &&
                session?.user?.permissionList?.includes(
                  "manage/global-access"
                ) && (
                  <ToggleSwitch
                    label={"Show Global Users"}
                    value={globalAccess}
                    onValueChange={() => {
                      setGlobalAccess(!globalAccess);
                      setRefreshing(true);
                      setPage(1);
                      RefreshList();
                      setRefreshing(false);
                    }}
                  />
                )}
            </View>

            {session?.user?.role == 2 && (
              <>
                <View style={styles.toggleContainer}>
                  <ToggleSwitch
                    label={t("adminMenu.userSection.ShowDeletedUser")}
                    value={showDeletedUser}
                    onValueChange={() => {
                      setShowDeletedUser(!showDeletedUser);
                      RefreshList();
                    }}
                  />
                  <ToggleSwitch
                    label={t("adminMenu.userSection.FilterBySalesPerson")}
                    value={isChecked}
                    onValueChange={() => {
                      setIsChecked(!isChecked);
                      if (isChecked) {
                        //@ts-ignore
                        setSalesFilter({ label: "All Sales Person", value: null });
                        //@ts-ignore
                        setRoleFilter({ label: "All Roles", value: null });
                      }
                    }}
                  />
                </View>

                <View style={styles.tabContainer}>
                  <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                    <AnimatedFilterChip
                      label={
                        statusFilter?.value != null && statusFilter?.value !== ""
                          ? `${t("adminMenu.userSection.SelectStatus")}: ${statusFilter.label}`
                          : t("adminMenu.userSection.SelectStatus")
                      }
                      active={statusFilter !== null && statusFilter?.value != null && statusFilter?.value !== ""}
                      onPress={() => handleOpenModal("status")}
                    />
                    <AnimatedFilterChip
                      label={
                        stdRoleType?.value != null && stdRoleType?.value !== ""
                          ? `${t("adminMenu.userSection.UserType")}: ${stdRoleType.label}`
                          : t("adminMenu.userSection.UserType")
                      }
                      active={stdRoleType !== null && stdRoleType?.value != null && stdRoleType?.value !== ""}
                      onPress={() => handleOpenModal("userType")}
                    />
                    <AnimatedFilterChip
                      label={
                        roleFilter?.value != null && roleFilter?.value !== ""
                          ? `${t("adminMenu.userSection.Role")}: ${roleFilter.label}`
                          : t("adminMenu.userSection.Role")
                      }
                      active={roleFilter !== null && roleFilter?.value != null && roleFilter?.value !== ""}
                      onPress={() => handleOpenModal("role")}
                    />
                    {isChecked && (
                      <AnimatedFilterChip
                        label={
                          salesFilter?.value != null && salesFilter?.value !== ""
                            ? salesFilter.label
                            : t("adminMenu.userSection.SalesPerson")
                        }
                        active={salesFilter !== null && salesFilter?.value != null && salesFilter?.value !== ""}
                        onPress={() => handleOpenModal("salesPerson")}
                      />
                    )}
                    {hasAnyActiveFilter && (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={onRefresh}
                        style={styles.resetChip}
                      >
                        <Text style={styles.resetChipText}>Reset</Text>
                      </TouchableOpacity>
                    )}
                  </ScrollView>
                </View>
              </>
            )}
          </View>
        </View>
      </Animated.View>

      {session?.user?.role == 2 && (
        <>
          <FilterModal
            isVisible={isSortModalVisible && activeModal === 'status'}
            onClose={handleCloseModal}
            data={currentLanguage !== 'de' ? UserStatusOption : UserStatusOptionGerman}
            value={statusFilter}
            onChange={(status: any) => {
              handleFilterChange(status, stdRoleType, roleFilter);
            }}
            placeholder={t("adminMenu.userSection.SelectStatus")}
            //@ts-ignore
            clearValue={() => handleFilterClear("status")}
          />
          <FilterModal
            isVisible={isSortModalVisible && activeModal === 'userType'}
            onClose={handleCloseModal}
            data={roles}
            value={stdRoleType}
            onChange={(roleType: any) => {
              handleFilterChange(statusFilter, roleType, roleFilter);
              setStdRole(null);
              if (roleType?.value == 0) {
                setIsChecked(true);
              } else {
                setIsChecked(false);
              }
            }}
            placeholder={t("adminMenu.userSection.UserType")}
            //@ts-ignore
            clearValue={() => handleFilterClear("roleType")}
          />
          <FilterModal
            isVisible={isSortModalVisible && activeModal === 'role'}
            onClose={handleCloseModal}
            data={roleListOption}
            value={roleFilter}
            onChange={(role: any) => {
              handleFilterChange(statusFilter, stdRoleType, role);
            }}
            placeholder={t("adminMenu.userSection.Role")}
            //@ts-ignore
            clearValue={() => handleFilterClear("role")}
          />
          <FilterModal
            isVisible={isSortModalVisible && activeModal === 'salesPerson' && isChecked}
            onClose={handleCloseModal}
            data={salesPeronOption.sort((a: any, b: any) =>
              a.label.localeCompare(b.label)
            )}
            value={salesFilter}
            onChange={(createdBy: any) => {
              setSalesFilter(createdBy);
            }}
            placeholder={t("adminMenu.userSection.SalesPerson")}
            //@ts-ignore
            clearValue={() => handleFilterClear("salesPerson")}
          />
        </>
      )}

      {showModal && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={true}
          onRequestClose={handleCloseAssignModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeaderBar}>
                <Text style={styles.modalTitle}>{t("common.AssignRole")}</Text>
                <TouchableOpacity onPress={handleCloseAssignModal} style={styles.closeCircleBtn}>
                  <CrossIcon />
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <View style={styles.dropdownContainer}>
                  <View style={styles.dropdownWrapper}>
                    <Text style={styles.label}>{t("common.RoleType")}</Text>
                    <Dropdown
                      style={styles.dropdownStyle}
                      data={roles}
                      labelField="label"
                      valueField="value"
                      placeholder={t("placholders.selectRoleType")}
                      value={stdRoleModelType}
                      onChange={(roleType: any) => {
                        setStdRoleModelType(roleType);
                        setStdRoleModelId(null);
                      }}
                      autoScroll={false}
                      placeholderStyle={{ color: "#94A3B8", fontSize: 13.5 }}
                      itemTextStyle={{ color: "#1E293B", fontSize: 13.5 }}
                      selectedTextStyle={{ color: "#0F172A", fontSize: 13.5, fontWeight: "600" }}
                    />
                  </View>

                  <View style={styles.dropdownWrapper}>
                    <Text style={styles.label}>{t("common.UsersRoles")}</Text>
                    <Dropdown
                      style={styles.dropdownStyle}
                      data={roleListOption.slice(1)}
                      labelField="label"
                      valueField="value"
                      placeholder={t("placholders.selectUserRole")}
                      value={stdRoleModelId}
                      autoScroll={false}
                      onChange={(roleId) => setStdRoleModelId(roleId)}
                      placeholderStyle={{ color: "#94A3B8", fontSize: 13.5 }}
                      itemTextStyle={{ color: "#1E293B", fontSize: 13.5 }}
                      selectedTextStyle={{ color: "#0F172A", fontSize: 13.5, fontWeight: "600" }}
                    />
                  </View>
                </View>
                <Button
                  mode="contained"
                  //@ts-ignore
                  onPress={assignRole}
                  style={[styles.button, (!stdRoleModelType || !stdRoleModelId) && styles.buttonDisabled]}
                  contentStyle={{ height: 48 }}
                  loading={loadingSubmit}
                  disabled={!stdRoleModelType || !stdRoleModelId}
                >
                  <Text style={styles.buttonText}>{t("common.AssignRole")}</Text>
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      )}

      <View style={styles.listWrapper}>
        {filteredList.length > 0 ? (
          <FlatList
            data={uniqueFilteredUsers}
            renderItem={renderUserCard}
            keyExtractor={(item: any) => String(item.id)}
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={[
              styles.userList,
              { paddingTop: headerHeight + subHeaderHeight + 8 },
            ]}
            ListFooterComponent={
              loading ? (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator size="large" color={COLOURS.blue} />
                </View>
              ) : null
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            removeClippedSubviews={true}
            initialNumToRender={10}
            maxToRenderPerBatch={5}
            windowSize={10}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                progressViewOffset={headerHeight + subHeaderHeight}
              />
            }
          />
        ) : filteredList.length == 0 && !loading ? (
          <ScrollView
            contentContainerStyle={[
              styles.userList,
              { flexGrow: 1, paddingTop: headerHeight + subHeaderHeight },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                progressViewOffset={headerHeight + subHeaderHeight}
              />
            }
          >
            <AdminEmptyState
              title={t("loading.UserNotFound")}
              subtitle="Adjust your search or filters to see matching accounts."
              icon={
                <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                  <Circle cx={12} cy={8} r={4} stroke="#223794" strokeWidth={2} />
                  <Path
                    d="M4 20c1-4 4-6 8-6s7 2 8 6"
                    stroke="#223794"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </Svg>
              }
            />
          </ScrollView>
        ) : (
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
        <SharePopup
          visible={isPopupVisible}
          onClose={() => setPopupVisible(false)}
          //@ts-ignore
          id={selectedUser?.id}
        />

        <ConfirmDialogPopup
          visible={showConfirmAlert}
          message={t("confirmAfter.AreYouSureToDeleteUser")}
          onConfirm={handleYasButton}
          onCancel={handleCancel}
          confirmText={t("confirmAfter.Yes")}
          cancelText={t("confirmAfter.No")}
          iconType="delete"
        />
        <ConfirmDialogPopup
          visible={showStatusConfirmAlert}
          message={t("confirmAfter.AreYouSureToUpdate")}
          onConfirm={handleStatusYasButton}
          onCancel={handleStatusCancel}
          confirmText={t("confirmAfter.Yes")}
          cancelText={t("confirmAfter.No")}
          iconType="warning"
        />

        {hasPermission("create-user", session?.user?.alias) && (
          <AnimatedFab
            bottomOffset={Math.max(insets.bottom, 14)}
            onPress={() =>
              navigation.navigate("UserCreate", {
                randomValue: Math.random(),
                setSalesFilter,
                setRoleFilter,
                setStatusFilter,
                setStdRoleType,
                setSearchParam,
                setSearchText,
              })
            }
          />
        )}

        {showConfirmAlertPermanentDel?.status && (
          <Modal transparent visible animationType="fade">
            <View style={styles.overlay}>
              <View style={styles.containerModal}>
                <View style={styles.warnIconCircle}>
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                      stroke="#DC2626"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
                <Text style={styles.message}>
                  {`${
                    isProductExist > 0
                      ? "You cannot delete this user because they have pending orders."
                      : showConfirmAlertPermanentDel?.type + "?"
                  }`}
                </Text>
                <View style={styles.buttonContainer}>
                  <Button
                    mode="contained"
                    buttonColor="#EF4444"
                    textColor="#fff"
                    style={{ flex: 1, borderRadius: 12 }}
                    onPress={() => handleYasPermanentDeleteButton()}
                  >
                    Yes
                  </Button>
                  <Button
                    mode="outlined"
                    textColor="#475569"
                    style={{ flex: 1, borderRadius: 12, borderColor: "#CBD5E1" }}
                    onPress={() => {
                      setIsProductExist(0);
                      setShowConfirmAlertPermanentDel({
                        status: false,
                        type: null,
                      });
                    }}
                  >
                    No
                  </Button>
                </View>
              </View>
            </View>
          </Modal>
        )}
      </View>
    </View>
  );
};


export default UserAdmin;
