import Clipboard from '@react-native-clipboard/clipboard';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import styles from '.';
import { shareLoginLink } from '../../Util/Utilities';

const ShareBadgeSvg = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5" r="3" stroke="#223794" strokeWidth={2} />
    <Circle cx="6" cy="12" r="3" stroke="#223794" strokeWidth={2} />
    <Circle cx="18" cy="19" r="3" stroke="#223794" strokeWidth={2} />
    <Path
      d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const LinkSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CopySvg = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Rect x="9" y="9" width="13" height="13" rx="2" stroke="#223794" strokeWidth={2} />
    <Path
      d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const WhatsAppSvg = () => (
  <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MailSvg = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Rect x="2" y="4" width="20" height="16" rx="2" stroke="#FFFFFF" strokeWidth={2} />
    <Path
      d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SharePopup = ({ visible, onClose, id }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const link = shareLoginLink(id, '');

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
      .catch(() => {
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.container} onPress={onClose}>
        <Pressable style={styles.popup} onPress={() => { }}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.iconSquircle}>
                <ShareBadgeSvg />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{t("adminMenu.orderSection.ShareLoginLink") || "Share Login Link"}</Text>
                <Text style={styles.subtitle}>Send or copy direct sign-in access</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                <Path d="M18 6 6 18M6 6l12 12" stroke="#475569" strokeWidth={2.2} strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>DIRECT LOGIN URL</Text>
          <TouchableOpacity onPress={copyToClipboard} style={styles.linkContainer} activeOpacity={0.75}>
            <View style={styles.linkIconWrap}>
              <LinkSvg />
            </View>
            <Text style={styles.linkText} numberOfLines={1} ellipsizeMode="middle">
              {link}
            </Text>
            <View style={styles.copyPill}>
              <CopySvg />
              <Text style={styles.copyPillText}>Copy</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.whatsappButton} onPress={shareViaWhatsApp} activeOpacity={0.85}>
              <WhatsAppSvg />
              <Text style={styles.buttonText}>{t("confirmAfter.ShareViaWhatsApp")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.emailButton} onPress={shareViaEmail} activeOpacity={0.85}>
              <MailSvg />
              <Text style={styles.buttonText}>{t("confirmAfter.ShareViaEmail")}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.cancelBtnText}>{t("confirmAfter.Okay") || "Okay"}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default SharePopup;
