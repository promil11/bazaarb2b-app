import React from "react";
import { Animated, LayoutChangeEvent, StyleSheet } from "react-native";

type CollapsibleHeaderOverlayProps = {
  headerTranslateY: Animated.AnimatedInterpolation<number | string>;
  headerOpacity?: Animated.AnimatedInterpolation<number | string>;
  onLayout?: (e: LayoutChangeEvent) => void;
  children: React.ReactNode;
};

/**
 * Shared absolute animated wrapper for Zepto/Blinkit-style collapsible headers.
 */
const CollapsibleHeaderOverlay = ({
  headerTranslateY,
  headerOpacity,
  onLayout,
  children,
}: CollapsibleHeaderOverlayProps) => {
  return (
    <Animated.View
      onLayout={onLayout}
      style={[
        styles.overlay,
        headerOpacity !== undefined ? { opacity: headerOpacity } : null,
        { transform: [{ translateY: headerTranslateY }] },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
});

export default CollapsibleHeaderOverlay;
