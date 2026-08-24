import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { COLOURS } from "../../Util/Color.ts";
import LeftArrowIcon from "../Icons/LeftArrow/LeftArrowIcon.tsx";

const BackArrow = ({ onCloseFilter, onScreenChange}: any) => {
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable
      onPress={
        onCloseFilter
          ? onCloseFilter
          : onScreenChange
          ? onScreenChange
          : () => navigation.goBack()
      }
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      style={({ pressed }) => [
        styles.button,
        isPressed || pressed ? styles.pressedStyle : null,
      ]}
    >
      <View style={styles.iconWrapper}>
        <LeftArrowIcon />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    // padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  pressedStyle: {
    backgroundColor: COLOURS.touchEffect, // Gray color for the circle
    borderRadius: 100, // Makes it circular
  },
  iconWrapper: {
    padding: 5,
    borderRadius: 100,
    overflow: "hidden",
  },
});

export default BackArrow;
