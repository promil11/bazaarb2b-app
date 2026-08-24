import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { DimensionValue, Pressable, Text, View } from "react-native";
import styles from "./CustomButton";

type customButtonProps = {
  onPress: any;
  width: DimensionValue | undefined;
};

const CustomButton = ({ onPress, width }: customButtonProps) => {
  const { t } = useTranslation();
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.button,
      isPressed || pressed ? styles.pressedStyle : null,
    ]}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      >
      <View style={styles.iconWrapper}>
        <Text style={[styles.buttonText, { width: width }]}>
          {t(`${"common.apply"}`)}
        </Text>
      </View>
    </Pressable>
  );
};

export default CustomButton;
