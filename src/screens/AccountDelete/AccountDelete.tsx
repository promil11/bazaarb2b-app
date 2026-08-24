import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/core';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import Header from '../../components/AppHeader/Header';
import CrossIcon from '../../components/Icons/Cross/CrossIcon';
import { logout } from '../../redux/slices/authSlice';
import { setBrandsChecked, setCategoryFilter } from '../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../redux/store';
import ApiService from '../../services/ApiService';

const AccountDelete = () => {
  const toast = useToast();
  const {t} = useTranslation()
  const dispatch: AppDispatch = useDispatch();
  const [password, setPassword] = useState('');
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false)


  const requestForDeleteAccount = async () => {
    try {
      const payload = {
        password: password,
      };
      const config = {
        accessToken: session?.user?.accessToken,
      };
      const url = `/delete-my-account`;
      let response = await ApiService.post(url, payload, config);
      const data = await response.json();
      if (response.ok && data?.status === 1) {
        toast.show(`${t("AccountDeletion.AccountDeleteSuccessfully")}`, {
          type: 'success',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
        setShowDeleteAccountModal(false)
        dispatch(setCategoryFilter(null))
        dispatch(setBrandsChecked(null))
        dispatch(logout());
        navigation.navigate("ShoppingWithFilterDrawer");
      } else {
        setShowDeleteAccountModal(false)
        setPassword("")
        toast.show(`${data?.message}`, {
          type: 'success',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
    } catch (error) {
      toast.show(t("toast.SomethingWentWrong"), {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8F9FA" }}>
      <View style={{ flex: 1 }}>
        <Header title={t("AccountDeletion.AccountDeletion")} />
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.warningCard}>
            <Text style={styles.header}>{t("AccountDeletion.DataAccountDeletion")}</Text>
            <Text style={styles.subHeader}>{t("AccountDeletion.HeadingMain")}</Text>
            <View style={styles.list}>
              <Text style={styles.listItem}>• {t("AccountDeletion.Point1")}</Text>
              <Text style={styles.listItem}>• {t("AccountDeletion.Point2")}</Text>
              <Text style={styles.listItem}>• {t("AccountDeletion.Point3")}</Text>
            </View>
            <Text style={styles.body}>
              {t("AccountDeletion.HeadingSub")}
            </Text>
            <TouchableOpacity style={styles.button} onPress={() => setShowDeleteAccountModal(true)}>
              <Text style={styles.buttonText}>{t("AccountDeletion.Button")}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      <Modal
        transparent={true}
        animationType="slide"
        visible={showDeleteAccountModal}
        onRequestClose={() => setShowDeleteAccountModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            <View style={styles.modalHeaderBar} />
            <TouchableOpacity style={styles.crossIcon} onPress={() => setShowDeleteAccountModal(false)}>
              <CrossIcon />
            </TouchableOpacity>
            <Text style={styles.headerDeleteModal}>{t("AccountDeletion.Button")}</Text>
            <Text style={styles.subHeaderDeleteModal}>
              {t("AccountDeletion.ConfirmDeletionRequest")}
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder={t("AccountDeletion.EnterPasswordConfirm")}
                placeholderTextColor="#94A3B8"
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
                autoFocus={true}
              />
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.goBackButton} onPress={() => setShowDeleteAccountModal(false)}>
                <Text style={styles.goBackText}>{t("AccountDeletion.GoBack")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteButtonDeleteModal, !password && styles.disabledButton]}
                onPress={requestForDeleteAccount}
                disabled={!password}
              >
                <Text style={styles.deleteText}>{t("AccountDeletion.DeleteAccount")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};


export default AccountDelete;

