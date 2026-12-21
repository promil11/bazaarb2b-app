import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import BillingIcon from "../../../components/Icons/Billing/BillingIcon";
import EditPencilIcon from "../../../components/Icons/EditPencil/EditPencil";
import PlusIcon from "../../../components/Icons/Plus/PlusIcon";
import ShippingIcon from "../../../components/Icons/Shipping/Shipping";
import { EuropeanCountries } from "../../../constants/common.constants";
import styles from "./style";

const TrashSvg = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
      stroke="#DC2626"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AddressBox = ({
  address,
  index,
  setActiveAddress,
  activeAddress,
  isOtherAddressAvailable,
  createSameAddress,
  setShowAddressListModal,
  handleAddOREditIcon,
  handleDeleteAddress,
  isDisabled,
  setIsDisabled,
}: any) => {
  const { t } = useTranslation();
  const isInModal = Boolean(activeAddress?.id);
  const isActive = activeAddress?.addressId
    ? activeAddress?.addressId === address?.id
    : address?.isDefault;

  useEffect(() => {
    if (isDisabled) {
      const timer = setTimeout(() => setIsDisabled(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isDisabled, setIsDisabled]);

  const handlePress = (addr: any) => {
    if (!isDisabled) {
      createSameAddress(addr);
      setIsDisabled(true);
    }
  };

  const selectThisAddress = () => {
    if (isInModal && address?.id) {
      setActiveAddress({
        ...activeAddress,
        addressId: address.id,
      });
    }
  };

  const isShipping = address?.addressType === 1;
  const countryLabel = EuropeanCountries.find(
    (o) => o.value == address?.country,
  )?.label;

  const CardWrapper: any = isInModal && address?.id ? TouchableOpacity : View;

  return (
    <CardWrapper
      {...(isInModal && address?.id
        ? { activeOpacity: 0.85, onPress: selectThisAddress }
        : {})}
      style={[
        styles.section,
        isInModal && isActive ? styles.sectionSelected : null,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.subHeader}>
          {address && address?.id && isInModal && (
            <View
              style={[
                styles.radioOuter,
                isActive ? styles.radioOuterActive : null,
              ]}
            >
              {isActive && <View style={styles.radioInner} />}
            </View>
          )}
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
              {index ? ` #${index}` : ""}
            </Text>
            {address?.isDefault ? (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultBadgeText}>Default</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.actionButtonsRow}>
          {address && address?.id && isInModal ? (
            <Pressable
              onPress={() => handleAddOREditIcon(address)}
              style={({ pressed }) => [
                styles.iconActionButton,
                pressed ? styles.pressedStyle : null,
              ]}
            >
              <EditPencilIcon />
            </Pressable>
          ) : isInModal ? (
            <Pressable
              onPress={() => handleAddOREditIcon(address)}
              style={({ pressed }) => [
                styles.iconActionButton,
                pressed ? styles.pressedStyle : null,
              ]}
            >
              <PlusIcon />
            </Pressable>
          ) : null}

          {!isInModal && (
            <Pressable
              style={({ pressed }) => [
                styles.iconActionButton,
                pressed ? styles.pressedStyle : null,
              ]}
              onPress={() => {
                setShowAddressListModal(true);
                setActiveAddress({
                  id:
                    address?.addressType == 1
                      ? "ShippingAddress"
                      : "BillingAddress",
                  addressId: address?.id || null,
                });
              }}
            >
              <EditPencilIcon />
            </Pressable>
          )}

          {address && address?.id && isInModal && (
            <Pressable
              onPress={() => handleDeleteAddress(address?.id)}
              style={({ pressed }) => [
                styles.deleteActionButton,
                pressed ? styles.pressedStyle : null,
              ]}
            >
              <TrashSvg />
            </Pressable>
          )}
        </View>
      </View>

      {address && address?.firstName ? (
        <View style={styles.addressBodyWrap}>
          <Text style={styles.addressName}>
            {`${address.firstName} ${address.lastName}`}
          </Text>
          {address.companyName ? (
            <Text style={styles.addressCompany}>{address.companyName}</Text>
          ) : null}
          <Text style={styles.addressText}>{address.streetAddress}</Text>
          <Text style={styles.addressText}>
            {[address.town, countryLabel, address.zipcode]
              .filter(Boolean)
              .join(", ")}
          </Text>
        </View>
      ) : (
        <View style={styles.emptyAddressWrap}>
          <Text style={styles.emptyAddressText}>
            {t("adminMenu.userSection.createUserForm.AddYourLocation")}
          </Text>
          {isOtherAddressAvailable && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePress(address)}
              style={styles.sameAsBtn}
            >
              <Text style={styles.sameAsText}>
                {isShipping
                  ? t("adminMenu.userSection.createUserForm.SameAsBillingAddress")
                  : t("adminMenu.userSection.createUserForm.SameAsShippingAddress")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </CardWrapper>
  );
};

export default AddressBox;
