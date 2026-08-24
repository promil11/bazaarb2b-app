import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import styles from '.';

const RoleAssignmentModal = ({isOpen,onClose, roleTypesData, userRolesData,assignRole,}:any) => {
  const [roleType, setRoleType] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const {t} = useTranslation()
  
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isOpen}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.dropdownContainer}>
            <View style={styles.dropdownWrapper}>
              <Text style={styles.label}>{t("common.RoleType")}</Text>
              <Dropdown
                style={styles.dropdown}
                data={roleTypesData}
                labelField="label"
                valueField="value"
                placeholder={t("placholders.selectRoleType")}
                value={roleType}
                autoScroll={false}
                onChange={(item:any) => {
                  setRoleType(item.value);
                  setUserRole(null);  // Reset user role when role type changes
                }}
              />
            </View>

            <View style={styles.dropdownWrapper}>
              <Text style={styles.label}>{t("common.UsersRoles")}</Text>
              <Dropdown
                style={styles.dropdown}
                data={userRolesData}
                labelField="label"
                valueField="value"
                placeholder={t("placholders.selectUserRole")}
                value={userRole}
                onChange={(item:any) => setUserRole(item.value)}
                disable={!roleType}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, (!roleType || !userRole) && styles.buttonDisabled]}
            disabled={!roleType || !userRole}
            onPress={() => {
              assignRole(roleType, userRole);
              onClose();
            }}
          >
            <Text style={styles.buttonText}>{t("loading.AssignRole")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};


export default RoleAssignmentModal;
