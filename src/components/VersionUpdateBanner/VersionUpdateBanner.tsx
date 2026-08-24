import React from "react";
import { useTranslation } from "react-i18next";
import { Animated, Modal, Text, TouchableOpacity, View } from "react-native";
import styles from ".";
import { redirectToPlayStore } from "../../constants/common.constants";
import CrossIcon from "../Icons/Cross/CrossIcon";
import Update3dIcon from "../Icons/Update3D/Update3d";

const VersionUpdateBanner = ({ visible, onClose, setDeleteModalVisible }: any) => {
  const {t} = useTranslation()

  if (!visible) return null;

  return (
    <>
    <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={() => {
            setDeleteModalVisible(false)
            onClose()
          }
        }
      >
        <View style={styles.modalOverlayDelete}>
          <Animated.View style={styles.modalContainerDelete}>
          <TouchableOpacity style={styles.closeButton} onPress={() => {
            setDeleteModalVisible(false)
            onClose()
          }}>
            <CrossIcon />
          </TouchableOpacity>
            <View style={{display: "flex", flexDirection: "column"}}>
              <View style={{alignItems: "center"}}><Update3dIcon /></View>
              <View><Text style={styles.modalText}>{t("common.UpdateToLatestVersion")}!</Text></View>
            </View>
            <View style={styles.buttonRow}>
            <TouchableOpacity
                onPress={() => {
                  setDeleteModalVisible(false)
                  onClose()
                }}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.buttonText}>{t("popupmessage.close")}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={redirectToPlayStore} style={[styles.modalButton, styles.confirmButton]}>
            <Text style={styles.buttonText}>{t("common.UpdateNow")}</Text>
           </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
      </>
  );
};



export default VersionUpdateBanner;
