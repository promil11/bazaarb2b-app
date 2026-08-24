import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerActions, NavigationProp, ParamListBase, useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, TouchableOpacity, View } from "react-native";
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
import styles from "../SearchBar/index";

interface CommonSearchProps {
  showArrow?: boolean;
  showMenu?: boolean;
  showNotificationIcon?: boolean;
  onCloseFilter?: () => void;
  onSearch?: (text: string) => void;
  searchPlaceholder?: string;
  showSearches: any;
  searchText?: string,
  setSearchText?: any
}

const AdminCommonSearch: React.FC<CommonSearchProps> = ({ searchText, setSearchText, showArrow = false, showMenu = false, onCloseFilter, onSearch, searchPlaceholder = "Search", showSearches = true }) => {
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const { t } = useTranslation();
  const toast = useToast();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [toolTipState, setToolTipState] = useState<any>(true)
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const { needUpdateVersion }: any = useSelector(
    (state: RootState) => state?.version
  );
  const dispatch: AppDispatch = useDispatch();
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)
  const searchInputRef = useRef<TextInput>(null);
  useEffect(() => {
    if (needUpdateVersion) {
      setTooltipVisible(true);
    }
  }, [needUpdateVersion]);

  useEffect(() => {
    const fetchLanguage = async () => {
      const toolTip: any = await AsyncStorage.getItem("setToolTip");
      const toolParsed = JSON.parse(toolTip)
      setToolTipState(toolParsed);
    };
    fetchLanguage();
  }, []);

  const handlePressNotification = () => {
    try {
      navigation.navigate("notification");
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  return (
    <View>
      <View style={[styles.header]}>
        <View style={{ padding: 10 }}>
          {showArrow && <BackArrow onCloseFilter={onCloseFilter} />}
          {showMenu && (
            <>
              {needUpdateVersion && toolTipState && session?.user?.accessToken ? (
                <Tooltip
                  isVisible={tooltipVisible}  // Tooltip visibility state
                  content={<Text style={{ color: "#545353" }}>{t("common.latestVersionMsg")}!</Text>} // Tooltip content
                  placement="bottom" // Tooltip placement (can be adjusted as needed)
                  onClose={() => {
                    setTooltipVisible(false);
                    AsyncStorage.setItem("setToolTip", JSON.stringify(false));
                  }}
                >
                  <Pressable
                    onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                    style={({ pressed }) => [
                      styles.button,
                      pressed ? styles.pressedStyle : null,
                    ]}
                  >
                    <MenuBarIcon />
                  </Pressable>
                </Tooltip>) :
                <Pressable
                  onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                  style={({ pressed }) => [
                    styles.button,
                    pressed ? styles.pressedStyle : null,
                  ]}
                >
                  <MenuBarIcon />
                </Pressable>
              }
            </>
          )}
        </View>
        {showSearches ?
          <View style={styles.searchContainer}>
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
              placeholderTextColor="#ccc"
              onChangeText={onSearch}
              value={searchText}
            />
          </View> : <View style={{ backgroundColor: "transparent", width: "44%" }}></View>}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken ? (
          <TouchableOpacity
            style={{ marginLeft: 10, top: 3 }}
            onPress={handlePressNotification}
          >
            <Notification />
          </TouchableOpacity>
        ) : null}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role != 0 && session?.user?.role != 4 && !comeFromAdminPanel &&
          <TouchableOpacity
            style={{ marginLeft: 10, top: 3 }}
            onPress={() => {
              dispatch(setComeFromAdminPanel(true))
            }}
          >
            <AdminHome />
          </TouchableOpacity>
        }


      </View>
    </View>
  );
};



export default AdminCommonSearch;
