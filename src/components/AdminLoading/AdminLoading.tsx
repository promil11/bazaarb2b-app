import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from "react-native";
import { windowWidth } from "../../constants/common.constants";

interface AdminLoadingProps {
  title?: string;
}

const AdminLoading: React.FC<AdminLoadingProps> = ({ title }) => {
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
        {/* Pulsing Admin Logo */}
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
          <Text style={[styles.loadingText, { fontSize: isTablet ? 18 : 14 }]}>
            {title}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC", // Sleek soft slate background
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    width: "80%",
    maxWidth: 300,
  },
  logo: {
    width: 90,
    height: 90,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingText: {
    color: "#64748B", // Soft slate-500 text
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: 0.3,
    fontFamily: "System",
  },
});

export default AdminLoading;
