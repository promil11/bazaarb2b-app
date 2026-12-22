import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, useColorScheme, View } from "react-native";
import { MD3DarkTheme, MD3LightTheme, Provider as PaperProvider, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { ToastProvider } from "react-native-toast-notifications";
import { useSelector } from "react-redux";
import WifiOffIcon from "../../components/Icons/WifiOff/WifiOff.tsx";
import VersionUpdateBanner from "../../components/VersionUpdateBanner/VersionUpdateBanner.tsx";
import { windowWidth } from "../../constants/common.constants.ts";
import { RootState } from "../../redux/store.ts";
import { isAdmin } from "../../Util/Utilities.tsx";
import AdminLayout from "../AdminLayout/AdminLayout.tsx";
import FrontLayout from "../FrontLayout/FrontLayout.tsx";
import { CustomToast } from "../../components/CustomToast/CustomToast";

const MainLayout = ({ isConnected }: any) => {
  const { t } = useTranslation();
  const scheme = useColorScheme();
  const [showUpdateBanner, setShowUpdateBanner] = useState(true);//once setup code in updateVersion.js file we need to comment this state
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(true);
  const [versionUpdateVisible, setVersionUpdateVisible] = useState(true);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { versionUpdateType }: any = useSelector((state: RootState) => state?.version);
  const theme = scheme === 'dark' ? MD3DarkTheme : MD3LightTheme;

  //comment: useEffect is using for fetch appVersion value from AsyncStorage
  //once setup code in updateVersion.js file we need to comment this useEffect
  useEffect(() => {
    const getVersion = async () => {
      const appVersion: any = await AsyncStorage.getItem("needVersionUpdate");
      const appVersionParsed = JSON.parse(appVersion);
      if (appVersionParsed) {
        const showUpdateBanner: any = await AsyncStorage.getItem("showUpdateBannerOnce");
        const showUpdateBannerParsed = JSON.parse(showUpdateBanner);
        setShowUpdateBanner(showUpdateBannerParsed);
      }
    };
    getVersion();
  }, []);


  return (
    <PaperProvider theme={theme}>
      <SafeAreaView
        edges={{ top: "additive", left: "additive", right: "additive", bottom: "off" }}
        style={{ flex: 1 }}
      >
        {/* comment: this is the version popup component that popup on top of application for give warning of minor and significant update */}
        <VersionUpdateBanner
          visible={versionUpdateVisible && showUpdateBanner === null && versionUpdateType && isDeleteModalVisible}
          setDeleteModalVisible={setDeleteModalVisible}
          onClose={() => {
            AsyncStorage.setItem("setToolTip", "true")
            setVersionUpdateVisible(false);
            AsyncStorage.setItem("showUpdateBannerOnce", JSON.stringify(false));
          }}
        />
        {!isConnected ? (
          <View style={styles.noInternetBanner}>
            <WifiOffIcon />
            <Text style={styles.bannerText}>{t("notificationToDisplay.NoInternetConnection")}</Text>
          </View>
        ) :
          null
        }
        {/* comment: on the basis of user role layout division */}
        {isAdmin(session, session?.user?.accessToken) ? (
          <ToastProvider
            offsetBottom={60}
            renderToast={(toast) => <CustomToast toast={toast} />}
          >
            <AdminLayout />
          </ToastProvider>
        ) : (
          <ToastProvider
            offsetBottom={60}
            renderToast={(toast) => <CustomToast toast={toast} />}
          >
            <FrontLayout />
          </ToastProvider>
        )}
      </SafeAreaView>
    </PaperProvider>

  );
};
const styles = StyleSheet.create({
  noInternetBanner: {
    height: 50,
    width: windowWidth,
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  bannerText: {
    color: "#fff",
    marginLeft: 10,
  },
  backOnlineBanner: {
    height: 50,
    width: windowWidth,
    backgroundColor: "#0b9c03",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    position: "absolute",
    top: 0,
    zIndex: 1,
  },
});
export default MainLayout;
