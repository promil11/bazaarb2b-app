import React from "react";
import { View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import styles from "./DropDown";

const DropDown = ({
  dropdownData,
  placeholder,
  dropDownStyle,
  onChangeMethodFilters,
  value,
}: any) => {
  return (
    <View style={styles.container}>
      <Dropdown
        style={[styles.dropdown, dropDownStyle]}
        placeholderStyle={[styles.placeholderStyle]}
        iconStyle={styles.iconStyle}
        maxHeight={200}
        data={dropdownData}
        itemContainerStyle={{ minWidth: 200 }}
        itemTextStyle={{ marginVertical: -35, fontSize: 14,color: "#555555" }}
        //@ts-ignore
        labelField="label"
        //@ts-ignore
        valueField="value"
        placeholder={placeholder}
        value={value}
        onChange={onChangeMethodFilters}
        autoScroll={false}
        selectedTextStyle={{color: "#858383"}}
      />
    </View>
  );
};

export default DropDown;
