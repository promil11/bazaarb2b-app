import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { EuropeanCountries, windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
import BillingIcon from "../Icons/Billing/BillingIcon";
import DeleteIcon from "../Icons/Delete/DeleteIcon";
import EditPencilIcon from "../Icons/EditPencil/EditPencil";
import PlusIcon from "../Icons/Plus/PlusIcon";
import ShippingIcon from "../Icons/Shipping/Shipping";
import styles from "./style";


const AddressBox = ({ address, index, setActiveAddress, activeAddress, isOtherAddressAvailable, createSameAddress, handleAddOREditIcon, handleDeleteAddress,  isDisabled, setIsDisabled}: any) => {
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
  
  const isShipping = address?.addressType === 1;

  if (!address?.firstName) {
    return (
      <View style={[styles.section, { marginHorizontal: 16, borderStyle: "dashed", borderColor: "#94A3B8", borderWidth: 1.5, backgroundColor: "#F8FAFC" }]}>
        <View style={styles.headerRow}>
          <View style={styles.subHeader}>
            <View style={[styles.subHeaderIconContainer, isShipping ? styles.shippingIconBg : styles.billingIconBg]}>
              {isShipping ? <ShippingIcon /> : <BillingIcon />}
            </View>
            <Text style={styles.subHeaderAddressText}>
              {isShipping
                ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                : t("adminMenu.userSection.createUserForm.BillingAddress")}
            </Text>
          </View>
          <Pressable onPress={() => handleAddOREditIcon(address)} style={styles.iconButton}>
            <PlusIcon />
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={{ paddingVertical: 8 }}>
          <Text style={{ color: "#64748B", fontSize: 13, fontWeight: "600" }}>
            {t("adminMenu.userSection.createUserForm.AddYourLocation")}
          </Text>
          {isOtherAddressAvailable && (
            <TouchableOpacity onPress={() => handlePress(address)} style={{ marginTop: 8 }}>
              <Text style={{ color: "#223794", fontWeight: "700", fontSize: 13, textDecorationLine: "underline" }}>
                {isShipping ? t("adminMenu.userSection.createUserForm.SameAsBillingAddress") : t("adminMenu.userSection.createUserForm.SameAsShippingAddress")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.section, { marginHorizontal: 16 }]}>
      <View style={styles.headerRow}>
        <View style={styles.subHeader}>
          <View style={[styles.subHeaderIconContainer, isShipping ? styles.shippingIconBg : styles.billingIconBg]}>
            {isShipping ? <ShippingIcon /> : <BillingIcon />}
          </View>
          <Text style={styles.subHeaderAddressText}>
            {isShipping
              ? t("adminMenu.userSection.createUserForm.ShippingAddress")
              : t("adminMenu.userSection.createUserForm.BillingAddress")}{index ? ` ${index}` : ""}
          </Text>
        </View>

        <View style={styles.actionHeaderButtons}>
          {/* Edit/Add Icon */}
          {activeAddress?.id ? (
            <Pressable onPress={() => handleAddOREditIcon(address)} style={styles.iconButton}>
              <EditPencilIcon />
            </Pressable>
          ) : (
            <Pressable
              style={styles.iconButton}
              onPress={() =>
                setActiveAddress({
                  id: isShipping ? "ShippingAddress" : "BillingAddress",
                  addressId: null,
                })
              }
            >
              <EditPencilIcon />
            </Pressable>
          )}

          {/* Delete Icon */}
          {address?.id && activeAddress?.id && (
            <Pressable onPress={() => handleDeleteAddress(address?.id)} style={styles.iconButton}>
              <DeleteIcon />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.radioButtonContainer}>
        {address?.id && activeAddress?.id && (
          <TouchableOpacity
            style={{
              height: 20,
              width: 20,
              borderRadius: 10,
              borderWidth: 2,
              borderColor: isActive ? "#223794" : "#94A3B8",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
              marginTop: 4,
            }}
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
                  height: 10,
                  width: 10,
                  borderRadius: 5,
                  backgroundColor: "#223794",
                }}
              />
            )}
          </TouchableOpacity>
        )}

        <View style={{ flex: 1 }}>
          <Text style={styles.addressNameText}>{`${address.firstName} ${address.lastName}`}</Text>
          {address.companyName ? <Text style={styles.addressText}>{address.companyName}</Text> : null}
          <Text style={styles.addressText}>{address.streetAddress}</Text>
          <Text style={styles.addressText}>{address.town}</Text>
          <Text style={styles.addressText}>
            {EuropeanCountries.find((o) => o.value == address?.country)?.label}, {address.zipcode}
          </Text>
      </View>
    </View>
    </View>
  );
};

export default AddressBox;
