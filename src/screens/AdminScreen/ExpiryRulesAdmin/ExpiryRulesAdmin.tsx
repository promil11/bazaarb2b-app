import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import { Animated, Dimensions, FlatList, LayoutChangeEvent, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import ActionMenu from '../../../components/ActionMenu/ActionMenu';
import AdminCommonSearch from '../../../components/AdminCommonSearch/AdminCommonSearch';
import { AdminEmptyState, AnimatedAdminCard, AnimatedFab } from '../../../components/AdminCommonSearch/AdminUiPrimitives';
import AdminLoading from '../../../components/AdminLoading/AdminLoading';
import ConfirmDialogPopup from '../../../components/ConfirmDialogPopup/ConfirmDialogPopup';
import ThreeDotIcon from '../../../components/Icons/ThreeDot/ThreeDot';
import { getBackgroundStatusColor, getStatusColor } from '../../../constants/common.constants';
import { createExpiryRule, deleteExpiryRule, getExpiryRulesList } from '../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../redux/store';
import { COLOURS } from '../../../Util/Color';
import { useCollapsibleHeader } from '../../../Util/useCollapsibleHeader';
import { hasPermission } from '../../../Util/Utilities';

const screenWidth = Dimensions.get('window').width;
const menuWidth = 170;
const margin = 20;

const ExpiryRuleCard = React.memo(({ rule, onMorePress }: any) => {
  //@ts-ignore
  const itemRef = useRef<TouchableOpacity>(null);
  const isEnabled = Number(rule?.status) === 1;
  const formattedId = rule?.id ? (Number(rule.id) < 10 ? `#0${rule.id}` : `#${rule.id}`) : "-";

  return (
    <AnimatedAdminCard
      style={styles.card}
      onPress={() => onMorePress(rule, itemRef.current)}
    >
      <View style={styles.cardTopRow}>
        <View style={styles.ruleIdPill}>
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="12" r="9" stroke="#223794" strokeWidth={2} />
            <Path d="M12 7v5l3 2" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <Text style={styles.ruleIdText}>{formattedId}</Text>
        </View>

        <View style={styles.cardTopRight}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: typeof rule?.status !== "undefined" && rule?.status != "null" ? getBackgroundStatusColor(Number(rule.status)) : '#F1F5F9' },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: typeof rule?.status !== "undefined" && rule?.status != "null" ? getStatusColor(Number(rule.status)) : '#64748B' },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: typeof rule?.status !== "undefined" && rule?.status != "null" ? getStatusColor(Number(rule.status)) : '#64748B' },
              ]}
            >
              {typeof rule?.status !== "undefined" && rule?.status != "null" ? (isEnabled ? "Enable" : "Disable") : "-"}
            </Text>
          </View>

          <TouchableOpacity
            ref={itemRef}
            onPress={() => onMorePress(rule, itemRef.current)}
            style={styles.moreBtn}
            activeOpacity={0.7}
          >
            <ThreeDotIcon />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.ruleTitle} numberOfLines={2}>
        {rule?.ruleName ? rule.ruleName : "-"}
      </Text>

      <View style={styles.metricsGrid}>
        <View style={styles.metricTile}>
          <View style={styles.metricIconBadge}>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
            </Svg>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.metricLabel}>Days Left</Text>
            <Text style={styles.metricValue}>{rule?.daysLeft ? `${rule.daysLeft} Days` : "-"}</Text>
          </View>
        </View>

        <View style={[styles.metricTile, styles.metricTileHighlight]}>
          <View style={[styles.metricIconBadge, { backgroundColor: '#DCFCE7' }]}>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path d="M19 5 5 19M6.5 6.5h.01M17.5 17.5h.01" stroke="#15803D" strokeWidth={2.2} strokeLinecap="round" />
              <Circle cx="6.5" cy="6.5" r="2" stroke="#15803D" strokeWidth={1.8} />
              <Circle cx="17.5" cy="17.5" r="2" stroke="#15803D" strokeWidth={1.8} />
            </Svg>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.metricLabel}>Deduction</Text>
            <Text style={[styles.metricValue, { color: '#15803D' }]}>
              {rule?.deductionPercentage !== undefined && rule?.deductionPercentage !== null && rule?.deductionPercentage !== ""
                ? `${rule.deductionPercentage}%`
                : "-"}
            </Text>
          </View>
        </View>
      </View>
    </AnimatedAdminCard>
  );
});

const ExpiryRulesAdmin = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const ExpiryRules = useSelector((state: RootState) => state.product.expiryRules);
  const loading = useSelector((state: RootState) => state.product.loading);
  const dispatch: AppDispatch = useDispatch();
  const { session } = useSelector((state: RootState) => state?.auth);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [showConfirmAlert, setShowConfirmAlert] = useState<{ status: boolean; type: any }>({
    status: false,
    type: null,
  });
  const insets = useSafeAreaInsets();
  const [, setCurrentLanguage] = useState("de");
  const [refreshing, setRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0 });
  const [isActionMenuVisible, setActionMenuVisible] = useState(false);
  const [selectedRule, setSelectedRule] = useState<any>(null);
  const [currentExpiryId, setCurrentExpiryId] = useState<any>();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [subBarHeight, setSubBarHeight] = useState(92);
  const isFocused = useIsFocused();

  const { headerHeight, headerTranslateY, headerOpacity, onHeaderLayout, onScroll, resetHeader } = useCollapsibleHeader(66);

  const onSubBarLayout = useCallback((e: LayoutChangeEvent) => {
    const h = Math.round(e.nativeEvent.layout.height);
    if (h > 0) setSubBarHeight((prev) => (prev !== h ? h : prev));
  }, []);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader])
  );

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLang = await AsyncStorage.getItem("language");
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch {
            setCurrentLanguage(currentLang);
          }
        }
      } catch {}
    };
    fetchLanguage();
  }, []);

  const filteredList = useMemo(() => {
    const base = Array.isArray(ExpiryRules) ? ExpiryRules : [];
    const q = searchText.trim().toLowerCase();
    return base.filter((rule: any) => {
      if (statusFilter === "enabled" && Number(rule?.status) !== 1) return false;
      if (statusFilter === "disabled" && Number(rule?.status) === 1) return false;
      if (!q) return true;
      return (
        String(rule?.ruleName || "").toLowerCase().includes(q) ||
        String(rule?.daysLeft || "").toLowerCase().includes(q) ||
        String(rule?.deductionPercentage || "").toLowerCase().includes(q) ||
        String(rule?.id || "").toLowerCase().includes(q)
      );
    });
  }, [ExpiryRules, searchText, statusFilter]);

  const handleEdit = (id: any) => {
    navigation.navigate('CreateExpiryRules', { expiryRuleId: id });
    setActionMenuVisible(false);
  };

  const handleDelete = (deleteExpiryRuleID: any, type: any) => {
    setCurrentExpiryId(deleteExpiryRuleID);
    setShowConfirmAlert({ status: true, type });
    setActionMenuVisible(false);
  };

  const currentUserActionHandler = (id: any, type: any) => {
    setCurrentExpiryId(id);
    setActionMenuVisible(false);
    setShowConfirmAlert({ status: true, type });
  };

  const options = [
    hasPermission("edit-expiry-rules", session?.user?.alias) &&
    //@ts-ignore
    { label: `${t("adminMenu.orderSection.View")}`, onPress: () => handleEdit(selectedRule?.id) },
    hasPermission("delete-expiry-rules", session?.user?.alias) &&
    //@ts-ignore
    { label: `${t("adminMenu.orderSection.Delete")}`, onPress: () => handleDelete(selectedRule?.id, "delete rule") },
    //@ts-ignore
    { label: selectedRule?.status == 1 ? `Disable` : `Enable`, onPress: () => currentUserActionHandler(selectedRule?.id, "update rule status") },
  ];

  useEffect(() => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      setIsInitialLoading(true);
      dispatch(getExpiryRulesList({ config }))
        ?.unwrap()
        ?.catch(() => {})
        ?.finally(() => setIsInitialLoading(false));
    } else {
      setIsInitialLoading(false);
    }
  }, [session, isFocused, dispatch]);

  const handleMorePress = useCallback((rule: any, ref: any) => {
    if (ref) {
      ref.measureInWindow((x: any, y: any, _width: any, height: any) => {
        let validX = isNaN(x) ? 0 : x;
        const validY = isNaN(y) ? 0 : y + height;
        if (validX + menuWidth + margin > screenWidth) {
          validX = screenWidth - menuWidth - margin;
        }
        setIconPosition({ x: validX, y: validY });
        setSelectedRule(rule);
        setActionMenuVisible(true);
      });
    }
  }, []);

  const refreshList = async () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      setRefreshing(true);
      dispatch(getExpiryRulesList({ config }))
        .unwrap()
        .catch(() => {})
        .finally(() => {
          setRefreshing(false);
        });
    }
  };

  const changeStatus = async (ruleId: any) => {
    try {
      const rule: any = (Array.isArray(ExpiryRules) ? ExpiryRules : []).find((r: any) => r.id === ruleId);
      const formValues = {
        ...rule,
        status: !Number(rule?.status),
      };
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(createExpiryRule({ formValues, config, ruleId }))
        .unwrap()
        .then((res) => {
          if (res?.status === 1) {
            setShowConfirmAlert({ status: false, type: null });
            toast.show(res?.message || "Expiry rule status updated", {
              type: "success",
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
            refreshList();
          }
        })
        .catch(() => {});
    } catch {}
  };

  const removeExpiryRule = (ruleId: any) => {
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        dispatch(deleteExpiryRule({ ruleId, config }))
          .unwrap()
          .then((res) => {
            if (res?.status === 1) {
              setShowConfirmAlert({ status: false, type: null });
              toast.show(res?.message || "Expiry rule deleted", {
                type: "success",
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
              });
              refreshList();
            }
          })
          .catch(() => {});
      }
    } catch {}
  };

  const renderExpiryCard = useCallback(({ item }: any) => {
    return <ExpiryRuleCard rule={item} onMorePress={handleMorePress} />;
  }, [handleMorePress]);

  const handleYesButton = (type: any) => {
    switch (type) {
      case "delete rule":
        removeExpiryRule(currentExpiryId);
        break;
      case "update rule status":
        changeStatus(currentExpiryId);
        break;
      default:
        break;
    }
  };

  const handleNoButton = () => {
    setShowConfirmAlert({ status: false, type: null });
  };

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
              onSearch={setSearchText}
              setSearchText={setSearchText}
              searchText={searchText}
              searchPlaceholder="Search Expiry Rules..."
            />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        onLayout={onSubBarLayout}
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
              <Text style={styles.pageTitle}>{t('adminMenu.subProducts.ExpiryRules')}</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{filteredList.length}</Text>
              </View>
            </View>
            {(statusFilter !== "all" || searchText.trim().length > 0) && (
              <TouchableOpacity
                style={styles.resetChip}
                onPress={() => {
                  setStatusFilter("all");
                  setSearchText("");
                }}
                activeOpacity={0.75}
              >
                <Text style={styles.resetChipText}>{t("filter.Reset", "Reset")}</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsRow}>
            {(["all", "enabled", "disabled"] as const).map((key) => {
              const active = statusFilter === key;
              const label = key === "all" ? "All Rules" : key === "enabled" ? "Enabled" : "Disabled";
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setStatusFilter(key)}
                  activeOpacity={0.8}
                >
                  {active && <View style={styles.filterChipDot} />}
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Animated.View>

      {isInitialLoading && loading && filteredList.length === 0 ? (
        <View style={{ flex: 1, paddingTop: headerHeight + subBarHeight }}>
          <AdminLoading title={`${t("loading.PleaseWaitLoading")}...`} />
        </View>
      ) : filteredList.length > 0 ? (
        <FlatList
          data={filteredList}
          keyExtractor={(item: any, idx: number) => item?.id?.toString() ?? `rule-${idx}`}
          renderItem={renderExpiryCard}
          contentContainerStyle={[
            styles.containerFlatList,
            { paddingTop: headerHeight + subBarHeight + 10 },
          ]}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshList}
              tintColor={COLOURS.blue}
              progressViewOffset={headerHeight + subBarHeight}
            />
          }
        />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.containerFlatList,
            { paddingTop: headerHeight + subBarHeight + 24, flexGrow: 1, justifyContent: "center" },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshList}
              tintColor={COLOURS.blue}
              progressViewOffset={headerHeight + subBarHeight}
            />
          }
        >
          <AdminEmptyState
            title="No Expiry Rules Found"
            subtitle="Create an expiry rule to automatically apply discounts as products approach expiration."
            icon={
              <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
                <Circle cx="12" cy="12" r="9" stroke="#223794" strokeWidth={1.8} />
                <Path d="M12 7v5l3 2" stroke="#223794" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            }
          />
        </ScrollView>
      )}

      <ConfirmDialogPopup
        visible={showConfirmAlert.status}
        title={t("confirmAfter.Confirm") || "Confirm"}
        message={`Are you sure you want to ${showConfirmAlert.type}?`}
        onConfirm={() => handleYesButton(showConfirmAlert.type)}
        onCancel={handleNoButton}
        confirmText={t("confirmAfter.Yes") || "Yes"}
        cancelText={t("confirmAfter.No") || "No"}
        iconType={showConfirmAlert.type === "delete rule" ? "delete" : "warning"}
      />

      <ActionMenu
        isVisible={isActionMenuVisible}
        onClose={() => setActionMenuVisible(false)}
        position={iconPosition}
        options={options}
      />

      {hasPermission("create-expiry-rules", session?.user?.alias) && (
        <AnimatedFab
          bottomOffset={Math.max(insets.bottom, 14)}
          onPress={() => navigation.navigate("CreateExpiryRules", { randomValue: Math.random() })}
        />
      )}
    </View>
  );
};

export default ExpiryRulesAdmin;
