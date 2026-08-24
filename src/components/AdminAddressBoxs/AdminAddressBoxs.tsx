import { useIsFocused } from '@react-navigation/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import { getAddressListing } from '../../redux/slices/address/addressSlice';
import { RootState } from '../../redux/store';
import ApiService from '../../services/ApiService';
import { COLOURS } from '../../Util/Color';
import AdminAddressForm from '../AdminAddressForm/AdminAddressForm';
import AdminAddressBox from './AdminAddressBox';

const AdminAddressBoxs = ({getProductList, handleSubmit, handleAddress, disply, adminPannel, userId, orderAddress, modifyAddressAlert, userPage, setNewUserAddressList, newUserAddressList,userSelected, isPaidOrder}: any) => {
  const toast = useToast();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [isDisabled, setIsDisabled] = useState(false);
  const addressFromStore = useSelector((state: RootState) => state?.address.address) || [];
  const address = !userId ? newUserAddressList : addressFromStore;
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [modalVisible, setModalVisible] = useState(false);
  const [formAddress, setFormAddress] = useState<any>(null);
  const [defaultShipping, setDefaultShipping] = useState({});
  const [defaultBilling, setDefaultBilling] = useState({});
  const [shippingAddressList, setShippingAddressList] = useState(
    address?.filter((key: any) => key?.addressType == 1) || { addressType: 1 } || [
      {
        addressType: 1,
      },
    ]
  );
  const [billingAddressList, setBillingAddressList] = useState(
    address?.filter((key: any) => key?.addressType == 2) || { addressType: 2 } || [
      {
        addressType: 2,
      },
    ]
  );
  const [activeAddress, setActiveAddress] = useState({
    id: null,
    addressId: null,
  });
  const isFocused = useIsFocused();


  useEffect(() => {
    if (session && session?.user?.status == "authenticated" && session?.user?.accessToken) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      //@ts-ignore
      dispatch(getAddressListing({ config, userId }));
    }
  }, [session?.user?.status, isFocused]);

  useEffect(() => {
    setShippingAddressList(
      orderAddress && modifyAddressAlert
        ? [orderAddress?.shippingAddress]
        : Array.isArray(address)
          ? address.filter((key) => key?.addressType == 1) || {
            addressType: 1,
          } || [
            {
              addressType: 1,
            },
          ]
          : []
    );
    setDefaultShipping(
      orderAddress && modifyAddressAlert
        ? orderAddress?.shippingAddress
        : (Array.isArray(address) &&
          address.find(
            (key) => key?.addressType == 1 && key?.isDefault == 1
          )) ||
        {}
    );
    
    setDefaultBilling(
      orderAddress && modifyAddressAlert
        ? orderAddress?.billingAddress
        : (Array.isArray(address) &&
          address.find(
            (key) => key?.addressType == 2 && key?.isDefault == 1
          )) ||
        {}
    );
    setBillingAddressList(
      orderAddress && modifyAddressAlert
        ? [orderAddress?.billingAddress]
        : Array.isArray(address)
          ? address.filter((key) => key?.addressType == 2) || {
            addressType: 2,
          } || [
            {
              addressType: 2,
            },
          ]
          : []
    );
  }, [address, modifyAddressAlert]);

  const createSameAddress = (forAddress: any) => {
    const defaultAddress = address.find(
      (addressItem: any) =>
        addressItem.addressType !== forAddress?.addressType &&
        addressItem.isDefault == 1
    );

    const remainingAddresses = address.filter(
      (addressItem: any) => addressItem.addressType !== forAddress?.addressType
    );

    const addressToDisplay = defaultAddress || remainingAddresses[0];
    const { id, ...rest } = addressToDisplay;

    const formValues = {
      ...rest,
      addressType: forAddress?.addressType,
      userId: adminPannel ? userId : null,
    };
    handleSubmit(formValues);
  };
  const handleAddOREditIcon = (currentAddress: any) => {
    setFormAddress(currentAddress);
    setModalVisible(true);
  };
  const handleDeleteAddress = async (addressId: any, index: any) => {
    try {
      if (!userId && index ) {
      setNewUserAddressList((prevList: any) =>
        prevList.filter((item: any) => {
          return item.addressUID !== index;
        })
      );
      
      } else {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        const response = await ApiService.delete(
          `/address/${addressId}`,
          config
        );
        const data = await response.json();
        if (data?.status === 1) {
          //@ts-ignore
          dispatch(getAddressListing({ config, userId }));
          toast.show(`${data?.message}`, {
            type: 'sucess',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  return (
    <View style={styles.mainAddressContainer}>
      <ScrollView style={styles.container}>
        {//@ts-ignore
          !defaultShipping?.firstName && !activeAddress?.id ? (
            <AdminAddressBox
              //@ts-ignore
              key={defaultShipping?.id}
              activeAddress={activeAddress}
              userSelected={userSelected}
              setActiveAddress={setActiveAddress}
              setIsDisabled={setIsDisabled}
              isDisabled={isDisabled}
              createSameAddress={createSameAddress}
              //@ts-ignore
              isOtherAddressAvailable={!!defaultShipping?.id}
              handleDeleteAddress={handleDeleteAddress}
              address={{ addressType: 1 }}
              handleAddOREditIcon={handleAddOREditIcon}
              modifyAddressAlert={modifyAddressAlert}
            />
          ) : shippingAddressList?.length > 0 ? (
            shippingAddressList
              ?.sort((a: any, b: any) => b.isDefault - a.isDefault)
              ?.map((key: any, index: any) => (
                <React.Fragment key={key?.id || `shipping-${index}`}>
                  {key?.isDefault && !activeAddress?.id ? (
                    <AdminAddressBox
                    key={`shipping-${index}`}
                      address={key}
                      userSelected={userSelected}
                      activeAddress={activeAddress}
                      setIsDisabled={setIsDisabled}
                      isDisabled={isDisabled}
                      setActiveAddress={setActiveAddress}
                      createSameAddress={createSameAddress}
                      handleDeleteAddress={handleDeleteAddress}
                      handleAddOREditIcon={handleAddOREditIcon}
                      // isOtherAddressAvailable={!!defaultShipping?.id}
                      modifyAddressAlert={modifyAddressAlert}
                    />
                  ) : (
                    activeAddress?.id == "ShippingAddress" && (
                      <AdminAddressBox
                        key="ShippingAddress"
                        index={index + 1}
                        userSelected={userSelected}
                        addressUID={key?.addressUID}
                        setIsDisabled={setIsDisabled}
                        isDisabled={isDisabled}
                        address={key}
                        activeAddress={activeAddress}
                        setActiveAddress={setActiveAddress}
                        createSameAddress={createSameAddress}
                        //@ts-ignore
                        isOtherAddressAvailable={!!defaultBilling?.id}
                        handleDeleteAddress={handleDeleteAddress}
                        handleAddOREditIcon={handleAddOREditIcon}
                        modifyAddressAlert={modifyAddressAlert}
                      />
                    )
                  )}
                </React.Fragment>
              ))
          ) : (
            activeAddress?.id == "ShippingAddress" && (
              <AdminAddressBox
                key="ShippingAddress-default"
                address={{ addressType: 1 }}
                activeAddress={activeAddress}
                userSelected={userSelected}
                setActiveAddress={setActiveAddress}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
                createSameAddress={createSameAddress}
                //@ts-ignore
                isOtherAddressAvailable={!!defaultBilling?.id}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
                modifyAddressAlert={modifyAddressAlert}
              />
            )
          )}

        {//@ts-ignore
          !defaultBilling?.firstName && !activeAddress?.id ? (
            <AdminAddressBox
              //@ts-ignore
              key={defaultBilling?.id}
              userSelected={userSelected}
              // address={billingAddresses}
              address={{ addressType: 2 }}
              activeAddress={activeAddress}
              setActiveAddress={setActiveAddress}
              setIsDisabled={setIsDisabled}
              isDisabled={isDisabled}
              createSameAddress={createSameAddress}
              //@ts-ignore
              isOtherAddressAvailable={!!defaultShipping?.id}
              handleDeleteAddress={handleDeleteAddress}
              handleAddOREditIcon={handleAddOREditIcon}
              modifyAddressAlert={modifyAddressAlert}
            />
          ) : billingAddressList?.length > 0 ? (
            billingAddressList
              ?.sort((a: any, b: any) => b.isDefault - a.isDefault)
              ?.map((key: any, index: any) => (
                <React.Fragment key={key?.id || `billing-${index}`}>
                  {key?.isDefault && !activeAddress?.id ? (
                    <AdminAddressBox
                    key={`billing-${index}`}
                      //  address={billingAddresses}
                      address={key}
                      userSelected={userSelected}
                      activeAddress={activeAddress}
                      setActiveAddress={setActiveAddress}
                      createSameAddress={createSameAddress}
                      setIsDisabled={setIsDisabled}
                      isDisabled={isDisabled}
                      handleDeleteAddress={handleDeleteAddress}
                      handleAddOREditIcon={handleAddOREditIcon}
                      //  isOtherAddressAvailable={!!defaultShipping?.id}
                      modifyAddressAlert={modifyAddressAlert}
                    />
                  ) : (
                    activeAddress?.id == "BillingAddress" && (
                      <AdminAddressBox
                        key="BillingAddress"
                        index={index + 1}
                        addressUID={key?.addressUID}
                        // address={billingAddresses}
                        address={key}
                        userSelected={userSelected}
                        activeAddress={activeAddress}
                        setIsDisabled={setIsDisabled}
                        isDisabled={isDisabled}
                        setActiveAddress={setActiveAddress}
                        createSameAddress={createSameAddress}
                        //@ts-ignore
                        isOtherAddressAvailable={!!defaultShipping?.id}
                        handleDeleteAddress={handleDeleteAddress}
                        handleAddOREditIcon={handleAddOREditIcon}
                        modifyAddressAlert={modifyAddressAlert}
                      />
                    )
                  )}
                </React.Fragment>
              ))
          ) : (
            activeAddress?.id == "BillingAddress" && (
              <AdminAddressBox
                key="BillingAddress-default"
                address={{ addressType: 2 }}
                activeAddress={activeAddress}
                setActiveAddress={setActiveAddress}
                userSelected={userSelected}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
                createSameAddress={createSameAddress}
                //@ts-ignore
                isOtherAddressAvailable={!!defaultShipping?.id}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
                modifyAddressAlert={modifyAddressAlert}
              />
            )
          )}
        {activeAddress?.id && (
          <View style={styles.footerContainer}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => {
                if (userId) {
                  //@ts-ignore
                  const makeDefaultAddress = address.find(
                    (item: any) => item?.id == activeAddress?.addressId)
                  //@ts-ignore
                  handleSubmit({
                    ...makeDefaultAddress,
                    isDefault: 1,
                  });
                }
                setActiveAddress({ id: null, addressId: null });
              }}
            >
              <Text style={styles.buttonText}>
              {t("thankyouModal.SaveAndNext")}
              </Text>
            </TouchableOpacity>

            {activeAddress?.id && (
              <TouchableOpacity
                style={styles.addNewContainer}
                onPress={() =>
                  handleAddOREditIcon({
                    addressType: activeAddress?.id === "ShippingAddress" ? 1 : 2,
                    // isDefault: 1,
                  })
                }
              >
                <Text style={styles.addNewText}>
                + {t("thankyouModal.AddNew")}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <AdminAddressForm
        getProductList={getProductList}
          setModalVisible={setModalVisible}
          t={t}
          COLOURS={COLOURS}
          formAddress={formAddress}
          CheckoutForm={true}
          userId={userId}
          handleAddressData={handleAddress}
        />
      </Modal>
    </View>
  )
}

export default AdminAddressBoxs
