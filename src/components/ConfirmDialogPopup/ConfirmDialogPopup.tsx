import React from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import styles from ".";
import CrossIcon from "../Icons/Cross/CrossIcon";
import CartIcon from "../Icons/Cart/CartIcon";
import DeleteIcon from "../Icons/Delete/DeleteIcon";
import InfoIcon from "../Icons/Info/Info";

interface ConfirmDialogProps {
  visible: boolean;
  title?: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  closeOrderAgainPopup?: () => void;
  iconType?: "cart" | "delete" | "warning";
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
  iconType
}: any) => {

  const { t } = useTranslation()
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.container}>
        <View style={styles.dialogBox}>
           {/* Cross Icon */}
           <TouchableOpacity style={styles.closeButton} onPress={() => {
            typeof closeOrderAgainPopup !== 'undefined' ? closeOrderAgainPopup() : onCancel()
           }}>
            <CrossIcon />
          </TouchableOpacity>

          {/* Top Dynamic Icon Badge */}
          <View style={[
            styles.iconContainer,
            iconType === "delete" && { backgroundColor: "#FEF2F2" },
            iconType === "warning" && { backgroundColor: "#FFFBEB" }
          ]}>
            {iconType === "delete" ? (
              <DeleteIcon />
            ) : iconType === "warning" ? (
              <InfoIcon />
            ) : (
              <CartIcon />
            )}
          </View>

          <Text style={styles.title}>{title ? title : t("confirmAfter.Confirm")}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={onConfirm} style={styles.button}>
              <Text style={styles.buttonText}>{confirmText}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onCancel} style={styles.buttonCancel}>
              <Text style={styles.buttonTextCancel}>{cancelText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmDialogPopup;
