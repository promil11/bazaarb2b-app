import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import CrossIcon from "../Icons/Cross/CrossIcon";

interface CartModalProps {
  visible: boolean;
  onClose: () => void;
  onLogin: () => void;
  AccessFeature: string;
}

const LockCartBadgeIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 6H21"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M15 11C15 12.6569 13.6569 14 12 14C10.3431 14 9 12.6569 9 11"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ArrowRightWhite = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12H19M13 6L19 12L13 18"
      stroke="#FFFFFF"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LoginCartModal: React.FC<CartModalProps> = ({
  visible,
  onClose,
  AccessFeature,
}) => {
  const navigation = useNavigation();
  const { t } = useTranslation();

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (visible) {
          onClose();
          return true;
        }
        return false;
      },
    );

    return () => backHandler.remove();
  }, [visible, onClose]);

  const handleLoginPress = () => {
    //@ts-ignore
    navigation.navigate("Login");
    setTimeout(() => {
      onClose();
    }, 300);
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheetCard} onPress={() => {}}>
          <View style={styles.dragHandle} />

          <View style={styles.topRow}>
            <View style={styles.iconSquircle}>
              <LockCartBadgeIcon />
            </View>
            <TouchableOpacity
              activeOpacity={0.75}
              style={styles.closeButton}
              onPress={onClose}
            >
              <View style={styles.closeIconScale}>
                <CrossIcon />
              </View>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>
            {t("common.NeedLoggIn")} {AccessFeature}.
          </Text>
          <Text style={styles.subtitle}>{t("loginPage.loginMsg")}</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryBtn}
            onPress={handleLoginPress}
          >
            <Text style={styles.primaryBtnText}>{t("loginPage.Login")}</Text>
            <ArrowRightWhite />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.dismissBtn}
            onPress={onClose}
          >
            <Text style={styles.dismissBtnText}>
              {t("popupmessage.close") || "Close"}
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  sheetCard: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 28,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 18,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  iconSquircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  closeIconScale: {
    transform: [{ scale: 0.72 }],
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    fontFamily: "SF Pro Text",
    lineHeight: 26,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
    fontFamily: "SF Pro Text",
    marginBottom: 22,
  },
  primaryBtn: {
    backgroundColor: "#223794",
    width: "100%",
    height: 50,
    borderRadius: 14,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    fontFamily: "SF Pro Text",
  },
  dismissBtn: {
    marginTop: 10,
    width: "100%",
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  dismissBtnText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
});

export default LoginCartModal;
