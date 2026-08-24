import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
import LoginCartIcon from "../Icons/LoginCart/LoginCart";

interface CartModalProps {
  visible: boolean;
  onClose: () => void;
  onLogin: () => void;
  AccessFeature: string;
}
const isTablet = windowWidth >= 600

const LoginCartModal: React.FC<CartModalProps> = ({ visible,onClose,AccessFeature,}) => {
  const navigation = useNavigation();
  const { t } = useTranslation()

    // Prevent Android back button from closing the modal
    useEffect(() => {
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          if (visible) {
            return true; // prevent default behavior (closing modal)
          }
          return false;
        }
      );
  
      return () => backHandler.remove();
    }, [visible]);

  const handleLoginPress = () => {
    //@ts-ignore
    navigation.navigate("Login");
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  // Handle both login and close actions
  const handlePress = () => {
    handleLoginPress();
  };
  

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={() => {}}
    >
      <View style={styles.container}>
        <View style={styles.illustrationWrapper}>
          <LoginCartIcon />
        </View>
        <Text style={styles.message}>
          {t("common.NeedLoggIn")} {AccessFeature}.
        </Text>
        <TouchableOpacity style={styles.button} onPress={handlePress}>
          <Text style={styles.buttonText}>{t("loginPage.Login")}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 24,
  },
  illustrationWrapper: {
    marginBottom: 32,
  },
  message: {
    fontSize: isTablet ? 20 : 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 32,
    color: "#1E293B",
    fontFamily: "SF Pro Text",
    lineHeight: 24,
    maxWidth: windowWidth * 0.8,
  },
  button: {
    backgroundColor: COLOURS.blue,
    height: 50,
    width: 220,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLOURS.blue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: isTablet ? 18 : 15,
    fontWeight: "700",
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
});

export default LoginCartModal;
