import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused, useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import { Dimensions, FlatList, Modal, RefreshControl, Text, TouchableOpacity, View, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import ActionMenu from '../../../components/ActionMenu/ActionMenu';
import AdminCommonSearch from '../../../components/AdminCommonSearch/AdminCommonSearch';
import ThreeDotIcon from '../../../components/Icons/ThreeDot/ThreeDot';
import { getBackgroundStatusColor, getStatusColor, windowWidth } from '../../../constants/common.constants';
import { createExpiryRule, deleteExpiryRule, getExpiryRulesList } from '../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../redux/store';
import { hasPermission } from '../../../Util/Utilities';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const screenWidth = Dimensions.get('window').width;

const menuWidth = 150;
const margin = 80;
const isTablet = windowWidth >= 600

const ConfirmAlert = ({ visible, message, onYes, onNo }: any) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.containerModal}>
          <Text style={styles.title}>Confirm</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={onNo} style={[styles.button, styles.cancelButton]}>
              <Text style={styles.cancelText}>No</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onYes} style={[styles.button, styles.confirmButton]}>
              <Text style={styles.confirmText}>Yes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ExpiryRulesAdmin = () => {
  const { t } = useTranslation();
  const ExpiryRules = useSelector((state: RootState) => state.product.expiryRules);
  const dispatch: AppDispatch = useDispatch();
  const { netConnection, session } = useSelector((state: RootState) => state?.auth);
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [showConfirmAlert, setShowConfirmAlert] = useState({
    status: false,
    type: null,
  });
  const insets = useSafeAreaInsets();
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const [refreshing, setRefreshing] = useState(false);
  const [iconPosition, setIconPosition] = useState({ x: 0, y: 0 });
  const [isActionMenuVisible, setActionMenuVisible] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);

  const [currentExpiryId, setCurrentExpiryId] = useState();
  const [filteredList, setFilteredList] = useState(ExpiryRules || []);
  const isFocused = useIsFocused();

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

      }
    }
    fetchLanguage()
  }, [])

  useEffect(() => {
    setFilteredList(ExpiryRules);
    settingData();
  }, [ExpiryRules]);

  let listFilterData = {
    orignalData: ExpiryRules,
    dataSetter: setFilteredList,
    filterOption: [],
  };

  const settingData = () => {
    listFilterData = {
      orignalData: ExpiryRules,
      dataSetter: setFilteredList,
      filterOption: [],
    };
  };

  const handleEdit = (id: any) => {
    navigation.navigate('CreateExpiryRules', { expiryRuleId: id })
    setActionMenuVisible(false);
  };

  //comment: This Functionality is using for "Are you sure you want to delete this product?" modal
  const handleDelete = (deleteExpiryRuleID: any, type: any) => {
    setCurrentExpiryId(deleteExpiryRuleID);
    setShowConfirmAlert({ status: true, type });
    setActionMenuVisible(false)
  };

  const currentUserActionHandler = (id: any, type: any) => {
    setCurrentExpiryId(id);
    setActionMenuVisible(false)
    setShowConfirmAlert({ status: true, type });
  }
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
      dispatch(getExpiryRulesList({ config }))?.unwrap()?.then((res) => {
      }).catch(() => { })
    }
  }, [session, isFocused]);


  const handleMorePress = (rule: any, ref: any) => {
    if (ref) {
      ref.measureInWindow((x: any, y: any, width: any, height: any) => {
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
  };

  const ExpiryRuleCard = React.memo(({ rule }: any) => {
    //@ts-ignore
    const userRef = useRef<TouchableOpacity>(null);
    return (
      <TouchableOpacity onPress={() => handleMorePress(rule, userRef.current)}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={{ display: "flex", flexDirection: "row", maxWidth: windowWidth * 0.8, alignItems: "center" }}>
              <Text style={styles.name}>{rule?.id ? rule?.id < 10 ? `#0${rule?.id}` : rule?.id : "-"}</Text>
              <Text style={[styles.subTitle, { maxWidth: windowWidth * 0.7 }]} numberOfLines={1}>{rule?.ruleName ? rule?.ruleName : "-"}</Text>
            </View>
            <TouchableOpacity ref={userRef} onPress={() => handleMorePress(rule, userRef.current)} style={{ width: 40, height: 30, justifyContent: 'center', alignItems: 'flex-end' }}>
              <ThreeDotIcon />
            </TouchableOpacity>
          </View>
          <View style={styles.line} />
          <View style={styles.lineAlign}>
            <View style={styles.metricsContainer}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Days Left</Text>
                <Text style={styles.metricValue}>{rule.daysLeft ? rule.daysLeft : "-"}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Deduction</Text>
                <Text style={styles.metricValue}>{rule.deductionPercentage ? `${rule?.deductionPercentage}%` : "-"}</Text>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getBackgroundStatusColor(Number(rule.status)) }]}>
              {typeof rule?.status !== "undefined" && rule?.status != "null" ? (
                Number(rule?.status) == 1 ? (
                  <Text style={[styles.statusText, { color: getStatusColor(Number(rule.status)) }]}>Enable</Text>
                ) : (
                  <Text style={[styles.statusText, { color: getStatusColor(Number(rule.status)) }]}>Disable</Text>
                )
              ) : <Text style={[styles.statusText, { color: '#64748B' }]}>-</Text>}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  });

  const refreshList = async () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      setRefreshing(true)
      dispatch(getExpiryRulesList({ config }))
        .unwrap()
        .then((res) => res)
        .catch(() => { })
        .finally(() => {
          setRefreshing(false)
        })
    }
  };

  const changeStatus = async (ruleId: any) => {
    try {
      const rule: any = filteredList.find((rule: any) => rule.id === ruleId);
      let formValues = {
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
            refreshList();
          }
        })
        .catch(() => { });
    } catch (error: any) {
    }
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
              refreshList();
            }
          })
          .catch(() => { });
      }
    } catch (error: any) {
    }
  };


  const renderExpiryCard = ({ item }: any) => {
    return <ExpiryRuleCard rule={item} />;
  }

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
      <LinearGradient colors={["#F1ECFF", "#FFFFFF"]} style={[styles.headerGradient, { paddingTop: Platform.OS === 'ios' ? insets.top : 12 }]}>
        <View style={styles.searchContainer}>
          <AdminCommonSearch
            showArrow={false}
            showMenu={true}
            showSearches={false}
            searchPlaceholder={`${t("adminMenu.orderSection.SearchOrders")}`}
          />
        </View >
      </LinearGradient >
      {showConfirmAlert.status && (
        <ConfirmAlert
          visible={showConfirmAlert.status}
          message={`Are you sure you want to ${showConfirmAlert.type}?`}
          onYes={() => handleYesButton(showConfirmAlert.type)}
          onNo={handleNoButton}
        />
      )}
      <FlatList
        data={filteredList}
        keyExtractor={(item: any) => item?.id?.toString()}
        renderItem={renderExpiryCard}
        contentContainerStyle={styles.containerFlatList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshList}
          />
        }
      />


      <ActionMenu
        isVisible={isActionMenuVisible}
        onClose={() => setActionMenuVisible(false)}
        position={iconPosition}
        options={options}
      />


      {hasPermission("create-expiry-rules", session?.user?.alias) && <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("CreateExpiryRules", { randomValue: Math.random() })}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>}
    </View>
  )
}

export default ExpiryRulesAdmin
