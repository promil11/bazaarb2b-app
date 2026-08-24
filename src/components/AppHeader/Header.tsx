import React from "react";
import { Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import BackArrow from "../BackArrow/BackArrow";
import styles from "./style";

type props = {
  title: string;
  onScreenChange?: () => void;
};

const Header = ({ title, onScreenChange }: props) => {
  return (
    <LinearGradient
      colors={["#F1ECFF", "#FFFFFF"]}
      style={{ marginTop: 10 }}
    >
      <View style={styles.header}>
        <View style={styles.backButton}>
          <BackArrow onScreenChange={onScreenChange} />
        </View>
        <View>
          <Text style={styles.headerText}>{title}</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

export default Header;
