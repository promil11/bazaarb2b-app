import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Text, TouchableOpacity, View, } from "react-native";
import DeviceInfo from "react-native-device-info";
import FastImage from "react-native-fast-image";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { redirectToPlayStore } from "../../constants/common.constants.ts";
import { getVersionList, setNeedUpdateVersion, setVersionUpdateType } from "../../redux/slices/versions/versionSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import styles from "./index.ts";

const VersionControlPopup = ({ setForcedUpdate, forcedUpdate }: any) => {
  const toast = useToast();
  const { t } = useTranslation();

  const dispatch: AppDispatch = useDispatch();

  const { versionList, loading } = useSelector((state: RootState) => state.version);
  const parseVersion = (version: string) => version.split(".").map((num) => parseInt(num, 10));

  const compareVersions = (v1: string, v2: string) => {
    const v1Parts = parseVersion(v1);
    const v2Parts = parseVersion(v2);
    const maxLength = Math.max(v1Parts.length, v2Parts.length);

    for (let i = 0; i < maxLength; i++) {
      const part1 = v1Parts[i] || 0;
      const part2 = v2Parts[i] || 0;
      if (part1 > part2) return 1;
      if (part1 < part2) return -1;
    }
    return 0;
  };

  const checkForUpdates = async () => {
    const currentVersion = DeviceInfo.getVersion();

    let forcedVersion: any = null;
    let significantVersion: any = null;
    let minorVersion: any = null;

    versionList.forEach((version: any) => {
      if (version.settingSlug === "force-update") forcedVersion = version;
      if (version.settingSlug === "significant-update") significantVersion = version;
      if (version.settingSlug === "minor-update") minorVersion = version;
    });

    const isForced = forcedVersion && compareVersions(currentVersion, forcedVersion.values) < 0;
    const isSignificant = significantVersion && compareVersions(currentVersion, significantVersion.values) < 0;
    const isMinor = minorVersion && compareVersions(currentVersion, minorVersion.values) < 0;

    if (isForced) {
      setForcedUpdate(true);
    } else if (isSignificant || isMinor) {
      const updateVersion = isSignificant ? significantVersion : minorVersion;

      const storedLastVer = await AsyncStorage.getItem("lastNotificationVersion");
      const targetVer = updateVersion?.values || "";
      if (targetVer && storedLastVer !== targetVer) {
        await AsyncStorage.setItem("lastNotificationVersion", targetVer);
        await AsyncStorage.removeItem("showUpdateBannerOnce");
      }

      dispatch(setVersionUpdateType(updateVersion));
      await AsyncStorage.setItem("needVersionUpdate", JSON.stringify(true));
      dispatch(setNeedUpdateVersion(true));
    } else {
      dispatch(setVersionUpdateType(null));
      await AsyncStorage.setItem("needVersionUpdate", JSON.stringify(false));
      dispatch(setNeedUpdateVersion(false));
    }
  };

  useEffect(() => {
    try {
      const getVersions = async () => {

        try {
          await dispatch(getVersionList()).unwrap();
        } catch (error: any) {
          toast.show(`${t("toast.ErrorFetchingVersions")}:`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }

      };

      getVersions();
    } catch {
      toast.show(`${t("toast.ErrorFetchingVersions")}:`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, [dispatch]);

  useEffect(() => {
    if (versionList?.length > 0) {
      checkForUpdates();
    }
  }, [versionList, loading]);

  return (
    <Modal visible={forcedUpdate} transparent={true} animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Top half with Illustration */}
          <View style={styles.topSection}>
            <FastImage
              source={{
                uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSeo8dlB-2Z1IADOD2FqAwhWw18vh90I0OJQ&s",
              }}
              style={styles.illustrationImage}
              resizeMode="contain"
            />
          </View>

          {/* Bottom Section with Content and Button */}
          <View style={styles.contentSection}>
            <FastImage
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <Text style={styles.mainTitle}>{t("common.UpdateToLatestVersion") || "Update To Latest Version"}</Text>
            <Text style={styles.subDescription}>
              {t("common.forcedUpdateMsg") || "We have moved to BazaarB2B for an improved experience! Click on the button below to see the new features and latest offers."}
            </Text>

            <TouchableOpacity
              onPress={redirectToPlayStore}
              style={styles.primaryUpdateButton}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryUpdateButtonText}>{t("common.UpdateNow") || "Update Now"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default VersionControlPopup;
