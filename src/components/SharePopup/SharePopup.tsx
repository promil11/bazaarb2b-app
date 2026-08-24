import Clipboard from '@react-native-clipboard/clipboard';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Modal, Text, TouchableOpacity, View } from 'react-native';
import { useToast } from 'react-native-toast-notifications';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Icon from 'react-native-vector-icons/MaterialIcons';
import styles from '.';
import { shareLoginLink } from '../../Util/Utilities';

const SharePopup = ({ visible, onClose, id }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const link = shareLoginLink(id, '')
  const copyToClipboard = () => {
    if (!link) {
      toast.show(`Unable to generate login link. Please try again.`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
      return;
    }
    Clipboard.setString(link);
    toast.show(`${t("toast.CopiedToClipboard")}`, {
      type: 'info',
      placement: "bottom",
      duration: 2000,
      animationType: "zoom-in",
    });
  };

  const shareViaWhatsApp = () => {
    if (!link) {
      Alert.alert("Error", "Unable to generate login link. Please try again.");
      return;
    }
    const message = `Check out this link: ${link}`;

    Linking.canOpenURL(`whatsapp://send?text=${encodeURIComponent(message)}`)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(`whatsapp://send?text=${encodeURIComponent(message)}`);
        } else {
          Alert.alert("Error", "WhatsApp is not installed on this device.");
        }
      })
      .catch((err) => {

        Alert.alert("Error", "Something went wrong. Please try again.");
      });
  };

  const shareViaEmail = () => {
    if (!link) {
      Alert.alert("Error", "Unable to generate login link. Please try again.");
      return;
    }
    const recipientName = "Customer";
    const subject = "Login Link";
    const body =
      `Dear ${recipientName},` +
      "\n\n" +
      `Please use the following link to log in to your account directly. This link will allow you to access your account without needing to enter your email and password.` +
      "\n\n" +
      `${link}` +
      "\n\n" +
      `For your security, this link is valid for a limited time. If you encounter any issues or have any questions, please do not hesitate to contact our support team.` +
      "\n" +
      `Thank you for your attention.` +
      "\n\n" +
      `Best regards,` +
      "\n" +
      `Kundenservice-Team,` +
      "\n" +
      `BazaarB2B.de`;

    Linking.openURL(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.container}>
        <View style={styles.popup}>
          <Text style={styles.title}>{"Share Login Link"}</Text>

          <TouchableOpacity onPress={copyToClipboard} style={styles.linkContainer} activeOpacity={0.7}>
            <Text style={styles.linkText} numberOfLines={1} ellipsizeMode="tail">
              {link}
            </Text>
            <View style={styles.copyIconBadge}>
              <Icon name="content-copy" size={16} color="#64748B" />
            </View>
          </TouchableOpacity>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.whatsappButton} onPress={shareViaWhatsApp}>
              <FontAwesome name="whatsapp" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>{t("confirmAfter.ShareViaWhatsApp")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.emailButton} onPress={shareViaEmail}>
              <Icon name="email" size={20} color="#FFFFFF" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>{t("confirmAfter.ShareViaEmail")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>{t("confirmAfter.Okay") || "Okay"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};


export default SharePopup;
