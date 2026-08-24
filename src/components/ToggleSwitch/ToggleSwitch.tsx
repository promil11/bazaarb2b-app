import React from 'react';
import { Switch, Text, useColorScheme, View } from 'react-native';
import styles from '.';
import { COLOURS } from '../../Util/Color';

const ToggleSwitch = ({ label, value, onValueChange }: any) => {
    const colorScheme = useColorScheme(); // Detects 'light' or 'dark'
  
   const trackColor = {
    false: colorScheme === 'dark' ? '#555' : '#767577',
    true: colorScheme === 'dark' ? '#ccc' : 'rgb(var(--primary-rgb))',
  };
const thumbColor = value
    ? colorScheme === 'dark'
      ? COLOURS.blue
      : 'rgb(var(--primary-rgb))'
    : colorScheme === 'dark'
      ? '#ccc'
      : '#f4f3f4';
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={trackColor}
        thumbColor={thumbColor}
        // ios_backgroundColor="#3e3e3e"
        style={styles.switch}
      />
    </View>
  );
};


export default ToggleSwitch;
