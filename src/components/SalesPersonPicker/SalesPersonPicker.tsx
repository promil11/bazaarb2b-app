import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import styles from '.';

interface SelectListProps {
  label?: string;
  items: { label: string; value: string }[];
  onValueChange: (value: string) => void;
  placeholder?: string;
}

const SelectList: React.FC<SelectListProps> = ({ label, items, onValueChange, placeholder }) => {
  const {t} = useTranslation()
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <RNPickerSelect
        onValueChange={onValueChange}
        items={items}
        placeholder={{ label: placeholder || t("placholders.selectOption"), value: null }}
        style={{
          inputIOS: styles.input,
          inputAndroid: styles.input,
        }}
      />
    </View>
  );
};



export default SelectList;
