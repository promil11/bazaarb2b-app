import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, } from "react-native";
import styles from ".";

const PrimaryButton = ({ onPress,  loading, style, disabled, children, width = 144, height,justifyContent}: any) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      styles.button,
      style,
      disabled && styles.disabled,
      {
        ...(width !== undefined && { width }),
        ...(height !== undefined && { height }),
        ...(justifyContent !== undefined && { justifyContent }),
      },
    ]}
    disabled={disabled}
  >
    {loading ? (
      <ActivityIndicator size="small" color="#ffffff" />
    ) : typeof children === "string" ? (
      <Text style={styles.buttonText}>{children}</Text>
    ) : (
      children
    )}
  </TouchableOpacity>
);

export default PrimaryButton;
