import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import CartIcon from "../Icons/Cart/CartIcon";
import styles from ".";

interface ConfirmDialogProps {
  visible: boolean;
  title?: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  closeOrderAgainPopup?: () => void;
  iconType?: "cart" | "delete" | "warning" | "mail";
}

const ConfirmDialogPopup: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText,
  cancelText,
  closeOrderAgainPopup,
  iconType,
}: any) => {
  const { t } = useTranslation();
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      animValue.setValue(0);
      Animated.spring(animValue, {
        toValue: 1,
        friction: 8,
        tension: 90,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    }
  }, [visible, animValue]);

  const handleClose = () => {
    if (typeof closeOrderAgainPopup === "function") {
      closeOrderAgainPopup();
    } else {
      onCancel?.();
    }
  };

  const isDelete = iconType === "delete";
  const isWarning = iconType === "warning";
  const isMail = iconType === "mail";

  const haloBg = isDelete
    ? "#FEF2F2"
    : isWarning
      ? "#FFFBEB"
      : "#EEF2FF";
  const haloBorder = isDelete
    ? "#FECACA"
    : isWarning
      ? "#FDE68A"
      : "#C7D2FE";
  const innerBg = isDelete
    ? "#FEE2E2"
    : isWarning
      ? "#FEF3C7"
      : "#E0E7FF";

  const renderBadgeIcon = () => {
    if (isDelete) {
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
            stroke="#DC2626"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    }
    if (isWarning) {
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"
            stroke="#D97706"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    }
    if (isMail) {
      return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
            stroke="#223794"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="m22 6-10 7L2 6"
            stroke="#223794"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    }
    return <CartIcon />;
  };

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  });
  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  return (
    <Modal
      transparent={true}
      animationType="none"
      visible={Boolean(visible)}
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.container, { opacity: animValue }]}>
        <Pressable style={styles.backdropHit} onPress={handleClose} />
        <Animated.View
          style={[
            styles.dialogBox,
            {
              opacity: animValue,
              transform: [{ scale }, { translateY }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.75}
          >
            <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
              <Path
                d="M18 6 6 18M6 6l12 12"
                stroke="#475569"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </Svg>
          </TouchableOpacity>

          <View
            style={[
              styles.haloRing,
              { backgroundColor: haloBg, borderColor: haloBorder },
            ]}
          >
            <View style={[styles.iconContainer, { backgroundColor: innerBg }]}>
              {renderBadgeIcon()}
            </View>
          </View>

          <Text style={styles.title}>
            {title ? title : t("confirmAfter.Confirm")}
          </Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={onCancel}
              style={styles.buttonCancel}
              activeOpacity={0.78}
            >
              <Text style={styles.buttonTextCancel}>
                {cancelText || t("confirmAfter.No")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={[styles.button, isDelete && styles.buttonDelete]}
              activeOpacity={0.82}
            >
              <Text style={styles.buttonText}>
                {confirmText || t("confirmAfter.Yes")}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default ConfirmDialogPopup;
