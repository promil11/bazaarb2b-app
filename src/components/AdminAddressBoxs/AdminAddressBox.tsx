import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { Button } from "react-native-paper";
import { EuropeanCountries, windowWidth } from "../../constants/common.constants";
import { COLOURS } from "../../Util/Color";
import styles from "../AddressBox/style";
import BillingIcon from "../Icons/Billing/BillingIcon";
import DeleteIcon from "../Icons/Delete/DeleteIcon";
import EditPencilIcon from "../Icons/EditPencil/EditPencil";
import PlusIcon from "../Icons/Plus/PlusIcon";
import ShippingIcon from "../Icons/Shipping/Shipping";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";


const AdminAddressBox = ({ handleAddOREditIcon, createSameAddress, address, index, isOtherAddressAvailable, handleDeleteAddress, setActiveAddress, activeAddress, modifyAddressAlert, addressUID, isDisabled, setIsDisabled, userSelected }: any) => {
  const { t } = useTranslation();
  const [initialLoad, setInitialLoad] = useState(true);
  const isActive = activeAddress?.addressId ? activeAddress?.addressId == address?.id : address?.isDefault;
  useEffect(() => {
    if (initialLoad && address?.isDefault) {
      setActiveAddress({
        ...activeAddress,
        addressId: address?.id,
      });
      setInitialLoad(false);
    }
  }, [initialLoad, address, activeAddress, setActiveAddress]);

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
    <View style={[styles.section, isActive ? { borderColor: COLOURS.blue, borderWidth: 1.5 } : {}]}>
      <View style={styles.headerRow}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", }}>
          <View style={{ flexDirection: "row", width: "80%", }} >
            <View style={{ borderRadius: 10, marginRight: 18, }} >
              {address?.addressType === 1 ? <ShippingIcon /> : <BillingIcon />}
            </View>
            <View>
              <View>
                <Text style={{ color: "#000", fontSize: 17, fontWeight: "500" }} >
                  {address?.addressType === 1 ? t("adminMenu.userSection.createUserForm.ShippingAddress") : t("adminMenu.userSection.createUserForm.BillingAddress")}{index ? index : ""}
                </Text>
              </View>
              <View style={styles.radioButtonContainer}>
                {address?.id && activeAddress?.id && (
                  <TouchableOpacity
                    style={[
                      {
                        height: 20,
                        width: 20,
                        borderRadius: 12,
                        borderWidth: 2,
                        top: 15,
                        right: 10,
                        borderColor: isActive ? COLOURS.blue : "gray",
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                    onPress={() => {
                      setActiveAddress({
                        ...activeAddress,
                        addressId: address?.id,
                      });
                    }}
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
                        <View style={{ width: windowWidth * 0.5 }}>
                          <Text
                            style={[styles.addressText, { fontWeight: '600', color: '#1E293B' }]}
                          >{`${address.firstName} ${address.lastName}`}</Text>
                          {address.companyName ? <Text style={styles.addressText}>{address.companyName}</Text> : null}
                          <Text style={styles.addressText}>
                            {`${address.streetAddress || ""} ${address.town || ""}`.trim()}
                          </Text>
                          <Text style={styles.addressText}>
                            {`${address.state || ""} ${EuropeanCountries.find((o) => o.value == address?.country)?.label || address?.country || ""}, ${address.zipcode || ""}`.trim()}
                          </Text>
                          {userSelected?.email ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                              {/* @ts-ignore */}
                              <Icon name="email-outline" size={16} color="#64748B" style={{ marginRight: 6 }} />
                              <Text style={styles.addressText}>{userSelected.email}</Text>
                            </View>
                          ) : null}
                          {userSelected?.number || userSelected?.phoneNumber ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                              {/* @ts-ignore */}
                              <Icon name="phone" size={16} color="#64748B" style={{ marginRight: 6 }} />
                              <Text style={styles.addressText}>{userSelected.number || userSelected?.phoneNumber}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    </>
                  ) : (
                    <View style={{ top: 10 }}>
                      <Text style={{ color: "#6c6d70" }}>{t("adminMenu.userSection.createUserForm.AddYourLocation")}</Text>
                      {isOtherAddressAvailable && (
                        <Text onPress={() => handlePress(address)} style={{ textDecorationLine: 'underline', color: COLOURS.blue }} >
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
          {!modifyAddressAlert && (
            <View>
              <Pressable onPress={() => handleAddOREditIcon(address)} style={({ pressed }) => [
                !activeAddress?.id ? { padding: 0 } : styles.button,
                pressed ? styles.pressedStyle : null
              ]}>
                {address && index && activeAddress?.id ? (
                  <>{address?.id && (
                    <EditPencilIcon />
                  )}
                  </>
                ) : !activeAddress?.id ? (
                  ""
                ) : (
                  <PlusIcon />
                )}
              </Pressable>

              {!activeAddress?.id && (
                <Button
                  onPress={() =>
                    setActiveAddress({
                      id:
                        address?.addressType == 1
                          ? "ShippingAddress"
                          : "BillingAddress",
                      addressId: null,
                    })
                  }
                >
                  <EditPencilIcon />
                </Button>
              )}
              {address && index && activeAddress?.id && (
                <TouchableOpacity onPress={() => handleDeleteAddress(address?.id, addressUID)} style={{ marginTop: 10 }} ><DeleteIcon /></TouchableOpacity>
              )}
            </View>)}
        </View>
      </View>
    </View>
  );
};

export default AdminAddressBox;
