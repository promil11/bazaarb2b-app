import { useIsFocused } from '@react-navigation/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import AddressForm from '../../../components/AddressForm/AddressForm';
import BillingIcon from '../../../components/Icons/Billing/BillingIcon';
import CrossIcon from '../../../components/Icons/Cross/CrossIcon';
import ShippingIcon from '../../../components/Icons/Shipping/Shipping';
import { addAddress, getAddressListing, updateAddress } from '../../../redux/slices/address/addressSlice';
import { AppDispatch, RootState } from "../../../redux/store";
import ApiService from '../../../services/ApiService';
import { COLOURS } from '../../../Util/Color';
import AddressBox from './AddressBox';
import styles from './index';

const AddressBoxs = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [isDisabled, setIsDisabled] = useState(false);
  const [formAddress, setFormAddress] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [defaultBilling, setDefaultBilling] = useState({});
  const [defaultShipping, setDefaultShipping] = useState({});
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [showAddressListModal, setShowAddressListModal] = useState(false);
  const address = useSelector((state: RootState) => state?.address.address);
  const [shippingAddresses, setShippingAddresses] = useState(Array.isArray(address) ? address.filter((key) => key?.addressType == 1) || { addressType: 1 } || [{ addressType: 1 }] : []);
  const [billingAddresses, setBillingAddresses] = useState(Array.isArray(address) ? address.filter((key) => key?.addressType == 2) || { addressType: 2 } || [{ addressType: 2, }] : []);
  const [activeAddress, setActiveAddress] = useState({ id: null, addressId: null });
  const isFocused = useIsFocused();


  //comment: useEffect is using for dispatch api calling, fetch address listing in focused
  useEffect(() => {
    if (isFocused) {
      const fetchAddresses = async () => {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        dispatch(getAddressListing({ config }));
      };
      fetchAddresses();
    }
  }, [isFocused]);

  //comment: useEffect is using for dispatch api calling, fetch address listing
  useEffect(() => {
    try {
      const fetchAddresses = async () => {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        dispatch(getAddressListing({ config }));
      };
      fetchAddresses();
    } catch (error) {
      toast.show(`${error}`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, []);

  //comment: useEffect is using for dividing shipping and billing address from address State
  useEffect(() => {
    if (Array.isArray(address)) {
      const shippingAddresses = Array.isArray(address)
        ? address.filter((key) => key?.addressType == 1) || {
          addressType: 1,
        } || [
          {
            addressType: 1,
          },
        ]
        : [];
      const billingAddresses = Array.isArray(address)
        ? address.filter((key) => key?.addressType == 2) || {
          addressType: 2,
        } || [
          {
            addressType: 2,
          },
        ]
        : [];

      // Set the addresses in state
      setShippingAddresses(shippingAddresses);
      setBillingAddresses(billingAddresses);

      // Set default shipping and billing addresses
      const defaultShipping = address.find((key) => key?.addressType == 1 && key?.isDefault == 1);
      const defaultBilling = address.find((key) => key?.addressType == 2 && key?.isDefault == 1);
      setDefaultShipping(defaultShipping || {});
      setDefaultBilling(defaultBilling || {});

      // If there's only one address, and no default is set, automatically set the first as default

      if (!defaultShipping && shippingAddresses.length == 1) {
        handleSameASSubmit({ ...shippingAddresses[0], isDefault: 1 });
      }
      if (!defaultBilling && billingAddresses.length == 1) {
        handleSameASSubmit({ ...billingAddresses[0], isDefault: 1 });
      }

    }
  }, [address]);



  const handleSameASSubmit = async (formValues: any) => {
    if (session && session?.user?.status === "authenticated" && session?.user?.accessToken) {
      try {
        const config = {
          accessToken: session?.user?.accessToken,
        };

        dispatch(
          formValues?.id
            ? updateAddress({ addressId: formValues?.id, formValues, config })
            : addAddress({ formValues, config })
        ).unwrap()
          .then((res: any) => {
            if (res?.status == 1) {
              if (res.status === 1) {
                dispatch(getAddressListing({ config }))
                  .unwrap()
                  .then(() => { setIsDisabled(false) });
              }
            }
          });
      } catch (error) {
        //@ts-ignore
        toast.show(`${error?.message}`, {
          type: "danger",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
          successColor: "green"
        });
      }
    }
  };

  //comment: createSameAddress functionlity is using to create Same addresses
  const createSameAddress = (forAddress: any) => {
    //@ts-ignore
    const defaultAddress = address.find(
      (addressItem) =>
        addressItem.addressType !== forAddress?.addressType &&
        addressItem.isDefault == 1
    );
    //@ts-ignore
    const remainingAddresses = address.filter(
      (addressItem) => addressItem.addressType !== forAddress?.addressType
    );

    const addressToDisplay = defaultAddress || remainingAddresses[0];
    //@ts-ignore
    const { id, ...rest } = addressToDisplay;

    const formValues = {
      ...rest,
      addressType: forAddress?.addressType,
    };
    //@ts-ignore
    handleSameASSubmit(formValues);
  };

  const handleAddOREditIcon = (currentAddress: any) => {
    setShowAddressListModal(false);
    setFormAddress(currentAddress);
    setModalVisible(true);
  };

  //comment: handleDeleteAddress functionlity is using to delete addresses
  const handleDeleteAddress = async (addressId: any) => {
    try {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      const response = await ApiService.delete(`/address/${addressId}`, config);
      const data = await response.json();
      if (data?.status === 1) {
        dispatch(getAddressListing({ config }));
        toast.show(`${t("popupmessage.AddressDeletedSuccessfully")}`, {
          type: "success",
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
    } catch (error) {
      //@ts-ignore
      toast.show(error?.message, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  };

  return (
    <View>
      <ScrollView style={styles.container}>
        {shippingAddresses?.length > 0 ? (
          shippingAddresses
            ?.sort((a, b) => b.isDefault - a.isDefault)
            ?.filter(item => item?.isDefault && !activeAddress?.id)
            ?.map((key, index) => (
              <AddressBox
                key={key?.id ?? `shipping-${index}`}
                index={index + 1}
                address={key}
                activeAddress={activeAddress}
                setActiveAddress={setActiveAddress}
                showAddressListModal={showAddressListModal}
                setShowAddressListModal={setShowAddressListModal}
                createSameAddress={createSameAddress}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
              />

            ))
        ) : null}

        {billingAddresses?.length > 0 ? (
          billingAddresses
            ?.sort((a, b) => b.isDefault - a.isDefault)
            ?.filter(item => item?.isDefault && !activeAddress?.id)
            ?.map((key, index) => (
              <AddressBox
                key={key?.id ?? `billing-${index}`}
                index={index + 1}
                address={key}
                activeAddress={activeAddress}
                showAddressListModal={showAddressListModal}
                setShowAddressListModal={setShowAddressListModal}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
                setActiveAddress={setActiveAddress}
                createSameAddress={createSameAddress}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
              />
            ))
        ) : null}
      </ScrollView>



      <Modal
        animationType="slide"
        transparent={true}
        visible={showAddressListModal}
        onRequestClose={() => {
          setActiveAddress({ id: null, addressId: null });
          setShowAddressListModal(false);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalView}>
            <View style={styles.modalHeaderBar}>
              <View style={styles.modalHeaderLeft}>
                <View
                  style={[
                    styles.modalHeaderIcon,
                    {
                      backgroundColor:
                        activeAddress?.id === "ShippingAddress"
                          ? "#EEF2FF"
                          : "#ECFDF5",
                    },
                  ]}
                >
                  {activeAddress?.id === "ShippingAddress" ? (
                    <ShippingIcon />
                  ) : (
                    <BillingIcon />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.modalHeaderTitleRow}>
                    <Text style={styles.modalHeaderTitle} numberOfLines={1}>
                      {activeAddress?.id === "ShippingAddress"
                        ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                        : t("adminMenu.userSection.createUserForm.BillingAddress")}
                    </Text>
                    <View style={styles.modalCountPill}>
                      <Text style={styles.modalCountText}>
                        {activeAddress?.id === "ShippingAddress"
                          ? shippingAddresses?.length || 0
                          : billingAddresses?.length || 0}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.modalHeaderSubtitle} numberOfLines={1}>
                    Select, edit, or add an address
                  </Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.closeCircleBtn,
                  pressed ? styles.pressedStyle : null,
                ]}
                onPress={() => {
                  if (activeAddress?.addressId) {
                    //@ts-ignore
                    const makeDefaultAddress = address?.find(
                      (item: any) => item?.id == activeAddress?.addressId
                    );
                    if (makeDefaultAddress) {
                      //@ts-ignore
                      handleSameASSubmit({
                        ...makeDefaultAddress,
                        isDefault: 1,
                      });
                    }
                  }
                  setActiveAddress({ id: null, addressId: null });
                  setShowAddressListModal(false);
                }}
              >
                <CrossIcon />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              {//@ts-ignore
                shippingAddresses?.length > 0 ? (
                  shippingAddresses
                    ?.sort((a, b) => b.isDefault - a.isDefault)
                    ?.map((key, index) => (
                      <React.Fragment key={String(key?.id ?? `shipping-${index}`)}>
                        {activeAddress?.id == "ShippingAddress" && (
                          <AddressBox
                            index={index + 1}
                            address={key}
                            activeAddress={activeAddress}
                            setActiveAddress={setActiveAddress}
                            createSameAddress={createSameAddress}
                            setIsDisabled={setIsDisabled}
                            isDisabled={isDisabled}
                            //@ts-ignore
                            isOtherAddressAvailable={!!defaultBilling?.id}
                            handleDeleteAddress={handleDeleteAddress}
                            handleAddOREditIcon={handleAddOREditIcon}
                          />
                        )}
                      </React.Fragment>
                    ))
                ) : (
                  activeAddress?.id == "ShippingAddress" && (
                    <AddressBox
                      key="ShippingAddress-default"
                      address={{ addressType: 1 }}
                      activeAddress={activeAddress}
                      setActiveAddress={setActiveAddress}
                      setIsDisabled={setIsDisabled}
                      isDisabled={isDisabled}
                      createSameAddress={createSameAddress}
                      //@ts-ignore
                      isOtherAddressAvailable={!!defaultBilling?.id}
                      handleDeleteAddress={handleDeleteAddress}
                      handleAddOREditIcon={handleAddOREditIcon}
                    />
                  )
                )}

              {//@ts-ignore
                billingAddresses?.length > 0 ? (
                  billingAddresses
                    ?.sort((a, b) => b.isDefault - a.isDefault)
                    ?.map((key, index) => (
                      <React.Fragment key={String(key?.id ?? `billing-${index}`)}>
                        {activeAddress?.id == "BillingAddress" && (
                          <AddressBox
                            index={index + 1}
                            address={key}
                            activeAddress={activeAddress}
                            setActiveAddress={setActiveAddress}
                            setIsDisabled={setIsDisabled}
                            isDisabled={isDisabled}
                            createSameAddress={createSameAddress}
                            //@ts-ignore
                            isOtherAddressAvailable={!!defaultShipping?.id}
                            handleDeleteAddress={handleDeleteAddress}
                            handleAddOREditIcon={handleAddOREditIcon}
                          />
                        )}
                      </React.Fragment>
                    ))
                ) : (
                  activeAddress?.id == "BillingAddress" && (
                    <AddressBox
                      key="BillingAddress-default"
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
                    />
                  )
                )}
            </ScrollView>

            {activeAddress?.id && (
              <View style={styles.footerContainer}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.saveButton}
                  onPress={() => {
                    //@ts-ignore
                    const makeDefaultAddress = address.find(
                      (item) => item?.id == activeAddress?.addressId,
                    );
                    if (makeDefaultAddress) {
                      handleSameASSubmit({
                        ...makeDefaultAddress,
                        isDefault: 1,
                      });
                    }
                    setActiveAddress({ id: null, addressId: null });
                    setShowAddressListModal(false);
                  }}
                >
                  <Text style={styles.buttonText}>
                    {t("thankyouModal.SaveAndNext")}
                  </Text>
                </TouchableOpacity>

                <Pressable
                  style={({ pressed }) => [
                    styles.addNewContainer,
                    pressed ? styles.pressedStyle : null,
                  ]}
                  onPress={() =>
                    handleAddOREditIcon({
                      addressType: activeAddress?.id === "ShippingAddress" ? 1 : 2,
                    })
                  }
                >
                  <Text style={styles.addNewText}>
                    + {t("thankyouModal.AddNew")}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>


      {/* comment: This Modal is using for address Form */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <AddressForm
          setModalVisible={setModalVisible}
          t={t}
          COLOURS={COLOURS}
          CheckoutForm={true}
          formAddress={formAddress}
          setShowAddressListModal={setShowAddressListModal}
        />
      </Modal>

    </View>
  )
}

export default AddressBoxs