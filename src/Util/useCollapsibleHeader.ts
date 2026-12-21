import { useCallback, useRef, useState } from "react";
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
} from "react-native";

export const useCollapsibleHeader = (initialHeight = 64) => {
  const [headerHeight, setHeaderHeight] = useState(initialHeight);
  const collapseAnim = useRef(new Animated.Value(0)).current;
  const isCollapsedRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const useNative = Platform.OS !== "web";

  const animateTo = useCallback(
    (collapsed: boolean) => {
      if (isCollapsedRef.current === collapsed) return;
      isCollapsedRef.current = collapsed;
      Animated.timing(collapseAnim, {
        toValue: collapsed ? 1 : 0,
        duration: collapsed ? 220 : 190,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }).start();
    },
    [collapseAnim, useNative],
  );

  const resetHeader = useCallback(() => {
    lastScrollYRef.current = 0;
    animateTo(false);
  }, [animateTo]);

  const onHeaderLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const measured = Math.round(e.nativeEvent.layout.height);
      if (measured > 0 && measured !== headerHeight) {
        setHeaderHeight(measured);
      }
    },
    [headerHeight],
  );

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const contentHeight = e.nativeEvent.contentSize?.height ?? 0;
      const layoutHeight = e.nativeEvent.layoutMeasurement?.height ?? 0;

      if (y <= 10) {
        lastScrollYRef.current = Math.max(0, y);
        animateTo(false);
        return;
      }

      // Ignore iOS bottom rubber-band bounce from popping the header open accidentally
      if (contentHeight > layoutHeight && y + layoutHeight >= contentHeight - 6) {
        lastScrollYRef.current = y;
        return;
      }

      const delta = y - lastScrollYRef.current;
      if (Math.abs(delta) < 6) {
        return;
      }

      lastScrollYRef.current = y;

      if (delta > 0 && y > Math.max(headerHeight * 0.45, 24)) {
        animateTo(true);
      } else if (delta < 0) {
        animateTo(false);
      }
    },
    [animateTo, headerHeight],
  );

  const headerTranslateY = collapseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -headerHeight],
  });

  const headerOpacity = collapseAnim.interpolate({
    inputRange: [0, 0.75, 1],
    outputRange: [1, 0.25, 0],
  });

  return {
    headerHeight,
    collapseAnim,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  };
};
