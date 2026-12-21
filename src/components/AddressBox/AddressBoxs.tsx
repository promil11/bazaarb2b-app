import { useIsFocused } from '@react-navigation/core'
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useToast } from 'react-native-toast-notifications'
import { useDispatch, useSelector } from 'react-redux'
import { addAddress, getAddressListing, updateAddress } from '../../redux/slices/address/addressSlice'
import { AppDispatch, RootState } from '../../redux/store'
import ApiService from '../../services/ApiService'
import { COLOURS } from '../../Util/Color'
import AddressForm from '../AddressForm/AddressForm'
import AddressBox from './AddressBox'
import styles from './index'

const AddressBoxs = ({ onScroll, extraTopPadding = 0 }: any = {}) => {
  const dispatch: AppDispatch = useDispatch();
  const { t } = useTranslation();
  const toast = useToast();
  const [modalVisible, setModalVisible] = useState(false);
  const address = useSelector((state: RootState) => state?.address.address);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const [formAddress, setFormAddress] = useState(null);
  const [defaultShipping, setDefaultShipping] = useState({});
  const [defaultBilling, setDefaultBilling] = useState({});
  const [shippingAddresses, setShippingAddresses] = useState(Array.isArray(address) ? address.filter((key) => key?.addressType == 1) || { addressType: 1 } || [{ addressType: 1 }] : []);
  const [billingAddresses, setBillingAddresses] = useState(Array.isArray(address) ? address.filter((key) => key?.addressType == 2) || { addressType: 2 } || [{ addressType: 2, }] : []);
  const [activeAddress, setActiveAddress] = useState({
    id: null,
    addressId: null,
  });
  const isFocused = useIsFocused();
  const [isDisabled, setIsDisabled] = useState(false);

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
                  .then(() => { });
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
      (addressItem: any) =>
        addressItem.addressType !== forAddress?.addressType &&
        addressItem.isDefault == 1
    );
    //@ts-ignore
    const remainingAddresses = address.filter(
      (addressItem: any) => addressItem.addressType !== forAddress?.addressType
    );

    const addressToDisplay = defaultAddress || remainingAddresses[0];
    if (!addressToDisplay) return;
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
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.scrollContent,
          extraTopPadding > 0 ? { paddingTop: 16 + extraTopPadding } : null,
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {//@ts-ignore
          !defaultShipping?.id && !activeAddress?.id ? (
            <AddressBox
              //@ts-ignore
              key={defaultShipping?.id}
              activeAddress={activeAddress}
              setActiveAddress={setActiveAddress}
              createSameAddress={createSameAddress}
              //@ts-ignore
              isOtherAddressAvailable={!!defaultShipping?.id}
              handleDeleteAddress={handleDeleteAddress}
              address={{ addressType: 1 }}
              handleAddOREditIcon={handleAddOREditIcon}
              setIsDisabled={setIsDisabled}
              isDisabled={isDisabled}
            />
          ) : shippingAddresses?.length > 0 ? (
            shippingAddresses
              ?.sort((a, b) => b.isDefault - a.isDefault)
              ?.map((key, index) => (
                <React.Fragment key={String(key.id)}>
                  {key?.isDefault && !activeAddress?.id ? (
                    <AddressBox
                      key={String(key?.id)}
                      address={key}
                      activeAddress={activeAddress}
                      setActiveAddress={setActiveAddress}
                      createSameAddress={createSameAddress}
                      handleDeleteAddress={handleDeleteAddress}
                      handleAddOREditIcon={handleAddOREditIcon}
                      setIsDisabled={setIsDisabled}
                      isDisabled={isDisabled}
                    // isOtherAddressAvailable={!!defaultShipping?.id}
                    />
                  ) : (
                    activeAddress?.id == "ShippingAddress" && (
                      <AddressBox
                        key="ShippingAddress"
                        index={index + 1}
                        address={key}
                        activeAddress={activeAddress}
                        setActiveAddress={setActiveAddress}
                        createSameAddress={createSameAddress}
                        //@ts-ignore
                        isOtherAddressAvailable={!!defaultBilling?.id}
                        handleDeleteAddress={handleDeleteAddress}
                        handleAddOREditIcon={handleAddOREditIcon}
                        setIsDisabled={setIsDisabled}
                        isDisabled={isDisabled}
                      />
                    )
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
                createSameAddress={createSameAddress}
                //@ts-ignore
                isOtherAddressAvailable={!!defaultBilling?.id}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
              />
            )
          )}

        {//@ts-ignore
          !defaultBilling?.id && !activeAddress?.id ? (
            <AddressBox
              //@ts-ignore
              key={defaultBilling?.id}
              // address={billingAddresses}
              address={{ addressType: 2 }}
              activeAddress={activeAddress}
              setActiveAddress={setActiveAddress}
              createSameAddress={createSameAddress}
              //@ts-ignore
              isOtherAddressAvailable={!!defaultBilling?.id}
              handleDeleteAddress={handleDeleteAddress}
              handleAddOREditIcon={handleAddOREditIcon}
              setIsDisabled={setIsDisabled}
              isDisabled={isDisabled}
            />
          ) : billingAddresses?.length > 0 ? (
            billingAddresses
              ?.sort((a, b) => b.isDefault - a.isDefault)
              ?.map((key, index) => (
                <React.Fragment key={String(key.id)}>
                  {key?.isDefault && !activeAddress?.id ? (
                    <AddressBox
                      key={String(key?.id)}
                      //  address={billingAddresses}
                      address={key}
                      activeAddress={activeAddress}
                      setActiveAddress={setActiveAddress}
                      createSameAddress={createSameAddress}
                      handleDeleteAddress={handleDeleteAddress}
                      handleAddOREditIcon={handleAddOREditIcon}
                      setIsDisabled={setIsDisabled}
                      isDisabled={isDisabled}
                    //  isOtherAddressAvailable={!!defaultShipping?.id}
                    />
                  ) : (
                    activeAddress?.id == "BillingAddress" && (
                      <AddressBox
                        key="BillingAddress"
                        index={index + 1}
                        // address={billingAddresses}
                        address={key}
                        activeAddress={activeAddress}
                        setActiveAddress={setActiveAddress}
                        createSameAddress={createSameAddress}
                        //@ts-ignore
                        isOtherAddressAvailable={!!defaultShipping?.id}
                        handleDeleteAddress={handleDeleteAddress}
                        handleAddOREditIcon={handleAddOREditIcon}
                        setIsDisabled={setIsDisabled}
                        isDisabled={isDisabled}
                      />
                    )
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
                createSameAddress={createSameAddress}
                //@ts-ignore
                isOtherAddressAvailable={!!defaultShipping?.id}
                handleDeleteAddress={handleDeleteAddress}
                handleAddOREditIcon={handleAddOREditIcon}
                setIsDisabled={setIsDisabled}
                isDisabled={isDisabled}
              />
            )
          )}
        {activeAddress?.id && (
          <View style={styles.footerContainer}>
            {/* Save and Next Button */}
            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => {
                //@ts-ignore
                const makeDefaultAddress = address.find(
                  (item) => item?.id == activeAddress?.addressId)
                //@ts-ignore
                handleSameASSubmit({
                  ...makeDefaultAddress,
                  isDefault: 1,
                });
                setActiveAddress({ id: null, addressId: null });
              }}
            >
              <Text style={styles.buttonText}>
                {t("thankyouModal.SaveAndNext")}
              </Text>
            </TouchableOpacity>

            {/* Add New Link */}
            {activeAddress?.id && (
              <Pressable
                style={({ pressed }) => [
                  styles.button, styles.addNewContainer,
                  pressed ? styles.pressedStyle : null,
                ]}
                onPress={() =>
                  handleAddOREditIcon({
                    addressType: activeAddress?.id === "ShippingAddress" ? 1 : 2,
                    //isDefault: 1,
                  })
                }
              >
                <Text style={styles.addNewText}>
                  + {t("thankyouModal.AddNew")}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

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
          createSameAddress={createSameAddress}
        />
      </Modal>

    </View>
  )
}

export default AddressBoxs