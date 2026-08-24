import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import DropDown from "../DropDown/DropDown.tsx";
import styles from "./index";


const Filters = ({
  navigation,
  onChange,
  sortByRecent_AvailabilityValue,
  onNumberOfProductsChange,
  viewType,
  onToggleViewType,
}: any) => {
  const { t } = useTranslation()

  const sortByItems = [
    { label: "Recent", value: "recent" },
    { label: "Availability", value: "availability" },
  ];
  
  const numberOfProductsItems = [
    { label: "10", value: "10" },
    { label: "20", value: "20" },
    { label: "30", value: "30" },
  ];
  
  return (
    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
      <View style={styles.dropdownRow}>
        <DropDown
          dropdownData={sortByItems}
          placeholder={t("placholders.sortBy")}
          dropDownStyle={styles.dropDownContainer}
          onChangeMethodFilters={onChange}
          value={sortByRecent_AvailabilityValue}
        />
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={{
            flexDirection: "row",
            backgroundColor: "#ffffff",
            justifyContent: "space-between",
            borderWidth: 1,
            borderRadius: 30,
            minHeight: 10,
            padding: 4,
            minWidth: 80,
            borderColor: "#d9dade",
            paddingHorizontal: 8,
          }}
        >
          <Text>{t("placholders.Show")}</Text>
          <Icon
            name="filter-list"
            size={20}
            color="#000"
            style={styles.iconFilter}
          />
        </TouchableOpacity>

        <DropDown
          dropdownData={numberOfProductsItems}
          placeholder={t("placholders.Show")}
          dropDownStyle={styles.dropDownContainer}
          onChangeMethodFilters={onNumberOfProductsChange}
        />

        <TouchableOpacity
          onPress={() => onToggleViewType("list")}
          style={{
            flexDirection: "row",
            backgroundColor: "#ffffff",
            justifyContent: "space-between",
            borderWidth: 1,
            borderRadius: 30,
            minHeight: 10,
            padding: 4,
            minWidth: 80,
            borderColor: "#d9dade",
            paddingHorizontal: 8,
            marginHorizontal: 5,
          }}
        >
          <Icon
            name="view-list"
            size={20}
            color={viewType === "list" ? "#223794" : "#A9A9A9"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onToggleViewType("grid")}
          style={{
            flexDirection: "row",
            backgroundColor: "#ffffff",
            justifyContent: "space-between",
            borderWidth: 1,
            borderRadius: 30,
            minHeight: 10,
            padding: 4,
            minWidth: 80,
            borderColor: "#d9dade",
            paddingHorizontal: 8,
          }}
        >
          <Icon
            name="view-module"
            size={20}
            color={viewType === "grid" ? "#223794" : "#A9A9A9"}
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Filters;
