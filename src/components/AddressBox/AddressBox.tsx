import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import { EuropeanCountries } from "../../constants/common.constants";
import BillingIcon from "../Icons/Billing/BillingIcon";
import DeleteIcon from "../Icons/Delete/DeleteIcon";
import EditPencilIcon from "../Icons/EditPencil/EditPencil";
import PlusIcon from "../Icons/Plus/PlusIcon";
import ShippingIcon from "../Icons/Shipping/Shipping";
import styles from "./style";

const AddressBox = ({
  address,
  index,
  setActiveAddress,
  activeAddress,
  isOtherAddressAvailable,
  createSameAddress,
  handleAddOREditIcon,
  handleDeleteAddress,
  isDisabled,
  setIsDisabled,
}: any) => {
  const { t } = useTranslation();
  const isActive = activeAddress?.addressId
    ? activeAddress?.addressId === address?.id
    : address?.isDefault;

  useEffect(() => {
    if (isDisabled) {
      const timer = setTimeout(() => setIsDisabled(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isDisabled]);

  const handlePress = (addr: any) => {
    if (!isDisabled) {
      createSameAddress(addr);
      setIsDisabled(true);
    }
  };

  const isShipping = address?.addressType === 1;
  const isSelectMode = Boolean(address?.id && activeAddress?.id);

  if (!address?.firstName) {
    return (
      <View style={styles.emptyDashedSection}>
        <View style={styles.headerRow}>
          <View style={styles.subHeader}>
            <View
              style={[
                styles.subHeaderIconContainer,
                isShipping ? styles.shippingIconBg : styles.billingIconBg,
              ]}
            >
              {isShipping ? <ShippingIcon /> : <BillingIcon />}
            </View>
            <Text style={styles.subHeaderAddressText}>
              {isShipping
                ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                : t("adminMenu.userSection.createUserForm.BillingAddress")}
            </Text>
          </View>
          <Pressable
            onPress={() => handleAddOREditIcon(address)}
            style={styles.addCircleButton}
          >
            <PlusIcon />
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={styles.emptyBodyRow}>
          <Text style={styles.emptyLocationText}>
            {t("adminMenu.userSection.createUserForm.AddYourLocation")}
          </Text>
          {isOtherAddressAvailable && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePress(address)}
              style={styles.sameAsPill}
            >
              <Text style={styles.sameAsPillText}>
                {isShipping
                  ? t("adminMenu.userSection.createUserForm.SameAsBillingAddress")
                  : t("adminMenu.userSection.createUserForm.SameAsShippingAddress")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.section,
        isSelectMode && isActive && styles.sectionSelected,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.subHeader}>
          <View
            style={[
              styles.subHeaderIconContainer,
              isShipping ? styles.shippingIconBg : styles.billingIconBg,
            ]}
          >
            {isShipping ? <ShippingIcon /> : <BillingIcon />}
          </View>
          <View style={styles.titleBadgeWrap}>
            <Text style={styles.subHeaderAddressText} numberOfLines={1}>
              {isShipping
                ? t("adminMenu.userSection.createUserForm.ShippingAddress")
                : t("adminMenu.userSection.createUserForm.BillingAddress")}
              {index ? ` ${index}` : ""}
            </Text>
            {address?.isDefault == 1 && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>Default</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actionHeaderButtons}>
          {activeAddress?.id ? (
            <Pressable
              onPress={() => handleAddOREditIcon(address)}
              style={styles.iconButton}
            >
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

          {address?.id && activeAddress?.id && (
            <Pressable
              onPress={() => handleDeleteAddress(address?.id)}
              style={[styles.iconButton, styles.deleteIconButton]}
            >
              <DeleteIcon />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.addressDetailsCard}>
        <View style={styles.radioButtonContainer}>
          {isSelectMode && (
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.radioOuter,
                isActive && styles.radioOuterSelected,
              ]}
              onPress={() =>
                setActiveAddress({
                  ...activeAddress,
                  addressId: address?.id,
                })
              }
            >
              {isActive && <View style={styles.radioInner} />}
            </TouchableOpacity>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.addressNameText}>
              {`${address.firstName} ${address.lastName}`}
            </Text>
            {address.companyName ? (
              <Text style={styles.addressCompanyText}>
                {address.companyName}
              </Text>
            ) : null}
            <Text style={styles.addressText}>{address.streetAddress}</Text>
            <Text style={styles.addressText}>{address.town}</Text>
            <Text style={styles.addressText}>
              {EuropeanCountries.find((o) => o.value == address?.country)?.label}
              {address.zipcode ? `, ${address.zipcode}` : ""}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default AddressBox;
