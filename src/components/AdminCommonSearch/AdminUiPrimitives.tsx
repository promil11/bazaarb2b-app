import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";

const useNative = Platform.OS !== "web";

/**
 * Tactile animated card wrapper with subtle mount fade and spring press scale.
 */
export const AnimatedAdminCard = ({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}) => {
  const mountAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(mountAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: useNative,
    }).start();
  }, [mountAnim]);

  const translateY = mountAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  });

  const animatedStyle = [
    style,
    {
      opacity: mountAnim,
      transform: [{ translateY }, { scale: pressAnim }],
    },
  ];

  if (!onPress) {
    return <Animated.View style={animatedStyle}>{children}</Animated.View>;
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(pressAnim, {
          toValue: 0.985,
          friction: 8,
          tension: 180,
          useNativeDriver: useNative,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(pressAnim, {
          toValue: 1,
          friction: 6,
          tension: 140,
          useNativeDriver: useNative,
        }).start();
      }}
    >
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </Pressable>
  );
};

/**
 * Animated filter chip with active indigo pill styling and crisp chevron.
 */
export const AnimatedFilterChip = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => {
  const pressAnim = useRef(new Animated.Value(1)).current;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(pressAnim, {
          toValue: 0.94,
          friction: 8,
          tension: 200,
          useNativeDriver: useNative,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(pressAnim, {
          toValue: 1,
          friction: 7,
          tension: 150,
          useNativeDriver: useNative,
        }).start();
      }}
    >
      <Animated.View
        style={[
          chipStyles.pill,
          active && chipStyles.pillActive,
          { transform: [{ scale: pressAnim }] },
        ]}
      >
        {active && <View style={chipStyles.activeDot} />}
        <Text
          style={[chipStyles.label, active && chipStyles.labelActive]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 9l6 6 6-6"
            stroke={active ? "#223794" : "#64748B"}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </Pressable>
  );
};

/**
 * Animated gradient Floating Action Button for admin create actions.
 */
export const AnimatedFab = ({
  onPress,
  bottomOffset = 14,
}: {
  onPress: () => void;
  bottomOffset?: number;
}) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 120,
      useNativeDriver: useNative,
    }).start();
  }, [scaleAnim]);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(scaleAnim, {
          toValue: 0.9,
          friction: 7,
          tension: 200,
          useNativeDriver: useNative,
        }).start();
      }}
      onPressOut={() => {
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 140,
          useNativeDriver: useNative,
        }).start();
      }}
      style={[fabStyles.wrapper, { bottom: bottomOffset }]}
    >
      <Animated.View
        style={[fabStyles.shadowWrap, { transform: [{ scale: scaleAnim }] }]}
      >
        <LinearGradient
          colors={["#2B45B5", "#223794", "#182972"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={fabStyles.gradient}
        >
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 5v14M5 12h14"
              stroke="#FFFFFF"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </Svg>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

/**
 * Modern empty-state card for admin lists.
 */
export const AdminEmptyState = ({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
}) => (
  <View style={emptyStyles.container}>
    <View style={emptyStyles.card}>
      <View style={emptyStyles.iconHalo}>{icon}</View>
      <Text style={emptyStyles.title}>{title}</Text>
      {subtitle ? <Text style={emptyStyles.subtitle}>{subtitle}</Text> : null}
    </View>
  </View>
);

const chipStyles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  pillActive: {
    backgroundColor: "#EEF2FF",
    borderColor: "#223794",
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#223794",
  },
  label: {
    color: "#475569",
    fontSize: 12.5,
    fontWeight: "600",
    fontFamily: "SF Pro Text",
  },
  labelActive: {
    color: "#223794",
    fontWeight: "700",
  },
});

const fabStyles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    right: 18,
    zIndex: 30,
  },
  shadowWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 8,
  },
  gradient: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
});

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 28,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  iconHalo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
    fontFamily: "SF Pro Text",
  },
});
