import React from "react";
import { useTranslation } from "react-i18next";
import { Animated, Modal, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { redirectToPlayStore } from "../../constants/common.constants";
import { RootState } from "../../redux/store";
import CrossIcon from "../Icons/Cross/CrossIcon";
import Update3dIcon from "../Icons/Update3D/Update3d";
import styles from ".";

const UpdateArrowIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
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

const VersionUpdateBanner = ({
  visible,
  onClose,
  setDeleteModalVisible,
}: any) => {
  const { t } = useTranslation();
  const { versionUpdateType }: any = useSelector(
    (state: RootState) => state?.version,
  );

  if (!visible) return null;

  const handleDismiss = () => {
    setDeleteModalVisible(false);
    onClose();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <View style={styles.modalOverlayDelete}>
        <Animated.View style={styles.modalContainerDelete}>
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBannerHeader}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.closeButton}
              onPress={handleDismiss}
            >
              <View style={styles.closeIconScale}>
                <CrossIcon />
              </View>
            </TouchableOpacity>

            <View style={styles.heroBadgePill}>
              <Text style={styles.heroBadgeText}>
                {versionUpdateType?.values
                  ? `v${versionUpdateType.values}`
                  : "New Update"}
              </Text>
            </View>

            <View style={styles.iconHalo}>
              <Update3dIcon />
            </View>
          </LinearGradient>

          <View style={styles.bodyContent}>
            <Text style={styles.modalText}>
              {t("common.UpdateToLatestVersion")}!
            </Text>
            <Text style={styles.modalTextAvailable}>
              {t("common.forcedUpdateMsg") ||
                "Click below to update for the latest features and improvements."}
            </Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleDismiss}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>
                  {t("popupmessage.close")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={redirectToPlayStore}
                style={[styles.modalButton, styles.confirmButton]}
              >
                <UpdateArrowIcon />
                <Text style={styles.buttonText}>{t("common.UpdateNow")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default VersionUpdateBanner;
