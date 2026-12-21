import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import DeviceInfo from "react-native-device-info";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import { redirectToPlayStore } from "../../constants/common.constants.ts";
import {
  getVersionList,
  setNeedUpdateVersion,
  setVersionUpdateType,
} from "../../redux/slices/versions/versionSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import styles from "./index.ts";

const RocketHeroIcon = () => (
  <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.5 16.5C3 17.76 2.5 21.5 2.5 21.5C2.5 21.5 6.24 21 7.5 19.5C8.21 18.66 8.2 17.37 7.41 16.59C6.63 15.8 5.34 15.79 4.5 16.5Z"
      stroke="#FFFFFF"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 15L9 12C9.53214 10.6194 10.2022 9.29607 11 8.05C12.1652 6.18699 13.7876 4.65305 15.713 3.5941C17.6384 2.53514 19.8027 1.98637 22 2C22 4.72 21.22 9.5 16 13C14.7369 13.7987 13.3968 14.4687 12 15Z"
      stroke="#FFFFFF"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9 12H4C4 12 4.55 8.97 6 8C7.62 6.92 11 8 11 8M12 15V20C12 20 15.03 19.45 16 18C17.08 16.38 16 13 16 13"
      stroke="#FFFFFF"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ArrowUpCircleIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 16V8M12 8L8 12M12 8L16 12"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckBadgeIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#16A34A"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const VersionControlPopup = ({ setForcedUpdate, forcedUpdate }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [targetVersionLabel, setTargetVersionLabel] = useState<string>("");

  const { versionList, loading } = useSelector(
    (state: RootState) => state.version,
  );
  const parseVersion = (version: string) =>
    version.split(".").map((num) => parseInt(num, 10));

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
      if (version.settingSlug === "significant-update")
        significantVersion = version;
      if (version.settingSlug === "minor-update") minorVersion = version;
    });

    const isForced =
      forcedVersion && compareVersions(currentVersion, forcedVersion.values) < 0;
    const isSignificant =
      significantVersion &&
      compareVersions(currentVersion, significantVersion.values) < 0;
    const isMinor =
      minorVersion && compareVersions(currentVersion, minorVersion.values) < 0;

    if (isForced) {
      setTargetVersionLabel(forcedVersion?.values || "");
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
        } catch {
          toast?.show?.(`${t("toast.ErrorFetchingVersions")}:`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      };

      getVersions();
    } catch {
      toast?.show?.(`${t("toast.ErrorFetchingVersions")}:`, {
        type: "danger",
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

  const currentVersion = DeviceInfo.getVersion();

  return (
    <Modal visible={forcedUpdate} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.topSection}
          >
            <View style={styles.versionPillRow}>
              <View style={styles.versionBadge}>
                <Text style={styles.versionBadgeText}>
                  v{currentVersion}
                  {targetVersionLabel ? ` → v${targetVersionLabel}` : ""}
                </Text>
              </View>
            </View>

            <View style={styles.heroIconHalo}>
              <View style={styles.heroIconInner}>
                <RocketHeroIcon />
              </View>
            </View>

            <Text style={styles.heroTagline}>BazaarB2B · New Release</Text>
          </LinearGradient>

          <View style={styles.contentSection}>
            <View style={styles.brandLogoFrame}>
              <FastImage
                source={require("../../assets/images/BazaarAppLogo.png")}
                style={styles.brandLogo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.mainTitle}>
              {t("common.UpdateToLatestVersion") || "Update To Latest Version"}
            </Text>
            <Text style={styles.subDescription}>
              {t("common.forcedUpdateMsg") ||
                "We have moved to BazaarB2B for an improved experience! Click on the button below to see the new features and latest offers."}
            </Text>

            <View style={styles.highlightsBox}>
              <View style={styles.highlightRow}>
                <View style={styles.highlightIcon}>
                  <CheckBadgeIcon />
                </View>
                <Text style={styles.highlightText}>
                  Faster checkout & updated product catalog
                </Text>
              </View>
              <View style={[styles.highlightRow, { marginBottom: 0 }]}>
                <View style={styles.highlightIcon}>
                  <CheckBadgeIcon />
                </View>
                <Text style={styles.highlightText}>
                  Improved stability & security enhancements
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={redirectToPlayStore}
              style={styles.primaryUpdateButton}
              activeOpacity={0.85}
            >
              <ArrowUpCircleIcon />
              <Text style={styles.primaryUpdateButtonText}>
                {t("common.UpdateNow") || "Update Now"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default VersionControlPopup;
