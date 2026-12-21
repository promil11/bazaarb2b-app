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
      colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
      style={styles.gradientWrapper}
    >
      <View style={styles.header}>
        <View style={styles.backButton}>
          <BackArrow onScreenChange={onScreenChange} />
        </View>
        <Text style={styles.headerText} numberOfLines={1}>{title}</Text>
      </View>
    </LinearGradient>
  );
};

export default Header;
