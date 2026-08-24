import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Image, Text, View } from "react-native";
import { windowWidth } from "../../constants/common.constants.ts";
import styles from "./index.ts";

const Loading = ({ title }: any) => {
  const isTablet = windowWidth >= 600;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.95,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Pulsing App Logo */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginBottom: 24 }}>
          <Image
            source={require("../../assets/images/BazaarAppLogo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Brand Activity Spinner */}
        <ActivityIndicator size="large" color="#223794" style={styles.spinner} />

        {/* Custom Text Title */}
        {title ? (
          <Text style={[styles.loadingText, { fontSize: isTablet ? 18 : 15 }]}>
            {title}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

export default Loading;
