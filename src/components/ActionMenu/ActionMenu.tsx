import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DeleteAdminIcon from '../Icons/DeleteAdmin/DeleteAdmin';
import DisapproveAdminIcon from '../Icons/DisapproveAdmin/DisapproveAdmin';
import EditAdminIcon from '../Icons/EditAdmin/EditAdmin';
import PersonApproveIcon from '../Icons/PersonApprove/PersonApprove';
import ShareAdminIcon from '../Icons/ShareAdmin/ShareAdmin';
import VisibleAdminIcon from '../Icons/VisibleAdmin/VisibleAdmin';

const ActionMenu = ({ isVisible, onClose, position, options }: any) => {
  const { t } = useTranslation();
  if (!isVisible) return null;

  const renderOption = (option: any) => {
    if (!option || !option.label) return null;
    let IconName;
    switch (option.label) {
      case `${t("adminMenu.orderSection.View")}`:
        IconName = VisibleAdminIcon;
        break;
      case `${t("adminMenu.orderSection.Edit")}`:
        IconName = EditAdminIcon;
        break;
      case `${t("adminMenu.orderSection.DeletePermanantely")}`:
      case `${t("adminMenu.orderSection.Delete")}`:
        IconName = DeleteAdminIcon;
        break;
      case `${t("adminMenu.orderSection.ShareLoginLink")}`:
        IconName = ShareAdminIcon;
        break;
      case `${t("adminMenu.orderSection.Approve")}`:
        IconName = PersonApproveIcon;
        break;
      case `Enable`:
        IconName = PersonApproveIcon;
        break;
      case `${t("adminMenu.orderSection.Disapprove")}`:
        IconName = DisapproveAdminIcon;
        break;
      case `Disable`:
        IconName = DisapproveAdminIcon;
        break;
      default:
        IconName = EditAdminIcon;
        break;
    }

    return (
      <View key={option.label}>
        <TouchableOpacity key={option.label} onPress={option.onPress} style={styles.menuItem}>
          <IconName width={18} height={18} />
          <Text style={styles.menuText}>{option.label}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} onPress={onClose}>
        <View style={[styles.menuContainer, { top: position.y, left: position.x }]}>
          {options.map(renderOption)}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  menuContainer: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9', // ultra soft border
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
});

export default ActionMenu;
