import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, NavigationProp, ParamListBase, useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import FastImage from "react-native-fast-image";
import { useToast } from "react-native-toast-notifications";
import Tooltip from "react-native-walkthrough-tooltip";
import { useDispatch, useSelector } from "react-redux";
import { setComeFromAdminPanel } from "../../redux/slices/userSlice/userSlice";
import { AppDispatch, RootState } from "../../redux/store";
import Notification from "../../screens/Notification/Notification";
import BackArrow from "../BackArrow/BackArrow";
import AdminHome from "../Icons/AdminHome/AdminHome";
import MenuBarIcon from "../Icons/MenuBar/MenuBarIcon";
import SearchCrossIcon from "../Icons/SearchCrossIcon/SearchCrossIcon";

interface CommonSearchProps {
  showArrow?: boolean;
  showMenu?: boolean;
  showNotificationIcon?: boolean;
  onCloseFilter?: () => void;
  onSearch?: (text: string) => void;
  searchPlaceholder?: string;
  showSearches: any;
  searchText?: string;
  setSearchText?: any;
}

const AdminCommonSearch: React.FC<CommonSearchProps> = ({
  searchText,
  setSearchText,
  showArrow = false,
  showMenu = false,
  onCloseFilter,
  onSearch,
  searchPlaceholder = "Search",
  showSearches = true,
}) => {
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const { t } = useTranslation();
  const toast = useToast();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [toolTipState, setToolTipState] = useState<any>(true);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { needUpdateVersion }: any = useSelector((state: RootState) => state?.version);
  const dispatch: AppDispatch = useDispatch();
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel);
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (needUpdateVersion) {
      setTooltipVisible(true);
    }
  }, [needUpdateVersion]);

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const toolTip: any = await AsyncStorage.getItem("setToolTip");
        if (toolTip !== null) {
          setToolTipState(JSON.parse(toolTip));
        }
      } catch {}
    };
    fetchLanguage();
  }, []);

  const handlePressNotification = () => {
    try {
      navigation.navigate("notification");
    } catch (error) {
      toast.show(`${error}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  const handleClearSearch = () => {
    setSearchText?.("");
    onSearch?.("");
    searchInputRef.current?.clear();
  };

  const menuTrigger = (
    <Pressable
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      style={({ pressed }) => [
        styles.iconPillBtn,
        pressed ? styles.pressedPill : null,
      ]}
    >
      <MenuBarIcon />
    </Pressable>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {showArrow ? (
          <View style={styles.iconPillBtn}>
            <BackArrow onCloseFilter={onCloseFilter} />
          </View>
        ) : null}

        {showMenu ? (
          needUpdateVersion && toolTipState && session?.user?.accessToken ? (
            <Tooltip
              isVisible={tooltipVisible}
              content={<Text style={{ color: "#545353" }}>{t("common.latestVersionMsg")}!</Text>}
              placement="bottom"
              onClose={() => {
                setTooltipVisible(false);
                AsyncStorage.setItem("setToolTip", JSON.stringify(false));
              }}
            >
              {menuTrigger}
            </Tooltip>
          ) : (
            menuTrigger
          )
        ) : null}

        {showSearches ? (
          <View style={[styles.searchBox, isFocused && styles.searchBoxFocused]}>
            <Pressable onPress={() => searchInputRef.current?.focus()}>
              <FastImage
                source={require("../../assets/images/search.png")}
                style={styles.searchIcon}
                resizeMode="contain"
              />
            </Pressable>
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder={searchPlaceholder}
              placeholderTextColor="#94A3B8"
              onChangeText={onSearch}
              value={searchText}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
            {Boolean(searchText && searchText.length > 0) && (
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleClearSearch}
                style={styles.clearBtn}
              >
                <SearchCrossIcon />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        <View style={styles.actionsGroup}>
          {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.iconPillBtn}
              onPress={handlePressNotification}
            >
              <Notification />
            </TouchableOpacity>
          ) : null}

          {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken &&
          session?.user?.role != 0 &&
          session?.user?.role != 4 &&
          !comeFromAdminPanel ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.iconPillBtn}
              onPress={() => {
                dispatch(setComeFromAdminPanel(true));
              }}
            >
              <AdminHome />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    maxWidth: 1020,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconPillBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(34, 55, 148, 0.12)",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  pressedPill: {
    backgroundColor: "#EEF2FF",
  },
  searchBox: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 12,
    height: 44,
    overflow: "hidden",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchBoxFocused: {
    borderColor: "#223794",
    borderWidth: 1.5,
  },
  searchIcon: {
    width: 17,
    height: 17,
    tintColor: "#223794",
    marginRight: 4,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 8,
    backgroundColor: "transparent",
    color: "#0F172A",
    height: 44,
    fontSize: 14,
    fontFamily: "SF Pro Text",
    ...(Platform.OS === "web"
      ? ({ outlineStyle: "none", outlineWidth: 0 } as any)
      : {}),
  },
  clearBtn: {
    padding: 6,
  },
  actionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});

export default AdminCommonSearch;
