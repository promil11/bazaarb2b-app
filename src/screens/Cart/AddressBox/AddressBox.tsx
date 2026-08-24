import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import BillingIcon from "../../../components/Icons/Billing/BillingIcon";
import DeleteIcon from "../../../components/Icons/Delete/DeleteIcon";
import EditPencilIcon from "../../../components/Icons/EditPencil/EditPencil";
import PlusIcon from "../../../components/Icons/Plus/PlusIcon";
import ShippingIcon from "../../../components/Icons/Shipping/Shipping";
import { EuropeanCountries, windowWidth } from "../../../constants/common.constants";
import { COLOURS } from "../../../Util/Color";
import styles from "./style";


const AddressBox = ({ address, index, setActiveAddress, activeAddress, isOtherAddressAvailable, createSameAddress,setShowAddressListModal, handleAddOREditIcon, handleDeleteAddress, isDisabled, setIsDisabled}: any) => {
  const { t } = useTranslation();
  const isActive = activeAddress?.addressId
  ? activeAddress?.addressId === address?.id
  : address?.isDefault;

  useEffect(() => {
    if (isDisabled) {
      const timer = setTimeout(() => setIsDisabled(false), 1000); // Re-enable after 1 second
      return () => clearTimeout(timer); // Cleanup the timer
    }
  }, [isDisabled]);

  const handlePress = (address: any) => {
    if (!isDisabled) {
      createSameAddress(address);
      setIsDisabled(true); // Disable after the first click
    }
  };
  

  return (
    <View  style={styles.section}>
      <View   style={styles.headerRow}>
        <View  style={styles.subHeader}>
          <View style={styles.headerIconContainer} >
            <View style={styles.subHeaderIconContainer} >
              {address?.addressType === 1 ? <ShippingIcon /> : <BillingIcon />}
            </View>
            <View>
              <View>
                <Text
                  style={styles.subHeaderAddressText}
                >
                  {address?.addressType === 1
                    ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                    : t("adminMenu.userSection.createUserForm.BillingAddress")}{index ? index : ""}
                </Text>
              </View>
              <View style={styles.radioButtonContainer}>
              {address && address?.id && activeAddress?.id &&(
                  <TouchableOpacity
                    style={[
                      {
                        height: 20,
                        width: 20,
                        borderRadius: 12,
                        borderWidth: 2,
                        top:15,
                        right:10,
                        borderColor: isActive ? COLOURS.blue : "gray",
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                    onPress={() =>
                      setActiveAddress({
                        ...activeAddress,
                        addressId: address?.id,
                      })
                    }
                  >
                    {isActive && (
                      <View
                        style={{
                          height: 12,
                          width: 12,
                          borderRadius: 6,
                          backgroundColor: COLOURS.blue,
                        }}
                      />
                    )}
                  </TouchableOpacity>
                )}

                <View>
                  {address && address?.firstName ? (
                    <>
                      <View style={styles.addressContainer}>
                        {address.companyName ? <View style={{ width: windowWidth * 0.5 }}>
                          <Text
                            style={styles.addressText}
                          >{`${address.firstName} ${address.lastName}`}</Text>
                          <Text style={styles.addressText}>{address.companyName}</Text>
                          <Text style={styles.addressText}>{address.streetAddress}</Text>
                          <Text
                            style={styles.addressText}
                          >{`${address.town}`}</Text>
                          <Text style={styles.addressText}>{EuropeanCountries.find((o) => o.value == address?.country)?.label}, {address.zipcode}</Text>
                        </View> : <View style={{ width: windowWidth * 0.5 }}>
                          <Text
                            style={styles.addressText}
                          >{`${address.firstName} ${address.lastName}`}</Text>
                          <Text style={styles.addressText}>{address.streetAddress}</Text>
                          <Text
                            style={styles.addressText}
                          >{`${address.town}`}</Text>
                          <Text style={styles.addressText}>{EuropeanCountries.find((o) => o.value == address?.country)?.label}, {address.zipcode}</Text>
                        </View>}
                        
                      </View>
                    </>
                  ) : (

                    <View style={{top: 10, width: windowWidth*0.7}}>
                      <Text style={{color: "#6c6d70"}}>{t("adminMenu.userSection.createUserForm.AddYourLocation")}</Text>
                      {isOtherAddressAvailable && (
                        <Text onPress={() => handlePress(address)} style={{ textDecorationLine: 'underline', color: COLOURS.blue, width: windowWidth*0.7}} >
                          {" "} {address?.addressType === 1 ? `${t("adminMenu.userSection.createUserForm.SameAsBillingAddress")}`
                            : `${t("adminMenu.userSection.createUserForm.SameAsShippingAddress")}`}
                        </Text>
                      )}
                    </View>

                  )}
                </View>
              </View>
            </View>
          </View>
        </View>
        <View style={{ height: "100%" }}>

          <Pressable onPress={() => handleAddOREditIcon(address)}  style={({ pressed }) => [
              !activeAddress?.id ? {padding : 0} : styles.button,
              pressed ? styles.pressedStyle : null
            ]}>
            {address && address?.id && activeAddress?.id ? (
              <>
                <EditPencilIcon />
              </>
            ) : !activeAddress?.id ? (
              ""
            ) : (
              <PlusIcon />
            )}
          </Pressable>
          
          {!activeAddress?.id && (
            <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed ? styles.pressedStyle : null,
            ]}
              onPress={() =>
                {setShowAddressListModal(true)
                setActiveAddress({
                  id:
                    address?.addressType == 1
                      ? "ShippingAddress"
                      : "BillingAddress",
                  addressId: null,
                })}
              }
            >
              <EditPencilIcon />
            </Pressable>
          )}
          {address && address?.id && activeAddress?.id && (
            <Pressable onPress={() => handleDeleteAddress(address?.id)} style={({ pressed }) => [
              styles.button,
              pressed ? styles.pressedStyle : null,
            ]}><View>
            <Text><DeleteIcon /></Text>
          </View></Pressable>
          )}
        </View>
      </View>
    </View >
  );
};

export default AddressBox;
