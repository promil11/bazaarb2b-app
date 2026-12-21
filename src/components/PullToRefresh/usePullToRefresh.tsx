import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

const PULL_THRESHOLD = 62;
const MAX_PULL = 96;
const BRAND_BLUE = "#223794";

interface UsePullToRefreshOptions {
  onRefresh: () => Promise<any> | void;
  progressViewOffset?: number;
}

const getTouchY = (event: any): number | null => {
  const y =
    event?.nativeEvent?.pageY ??
    event?.nativeEvent?.touches?.[0]?.pageY ??
    event?.touches?.[0]?.pageY ??
    null;
  return typeof y === "number" ? y : null;
};

export const usePullToRefresh = ({
  onRefresh,
  progressViewOffset = 0,
}: UsePullToRefreshOptions) => {
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);

  const isRefreshingRef = useRef(false);
  const scrollYRef = useRef(0);
  const startYRef = useRef<number | null>(null);
  const pullDistanceRef = useRef(0);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  const updatePullDistance = useCallback((value: number) => {
    pullDistanceRef.current = value;
    setPullDistance(value);
  }, []);

  const handleRefresh = useCallback(async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    setRefreshing(true);
    try {
      await Promise.resolve(onRefreshRef.current());
    } catch {
      // Keep UI responsive even if a refresh call fails
    } finally {
      isRefreshingRef.current = false;
      setRefreshing(false);
      updatePullDistance(0);
    }
  }, [updatePullDistance]);

  const composeOnScroll = useCallback(
    (existingOnScroll?: (event: any) => void) => (event: any) => {
      const y = event?.nativeEvent?.contentOffset?.y ?? 0;
      scrollYRef.current = y;
      if (y > 2 && startYRef.current !== null) {
        startYRef.current = null;
        if (pullDistanceRef.current > 0) {
          updatePullDistance(0);
        }
      }
      existingOnScroll?.(event);
    },
    [updatePullDistance],
  );

  const isWeb = Platform.OS === "web";

  const refreshControl = useMemo(() => {
    if (isWeb) return undefined;
    return (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={handleRefresh}
        colors={[BRAND_BLUE]}
        tintColor={BRAND_BLUE}
        progressBackgroundColor="#FFFFFF"
        progressViewOffset={progressViewOffset}
      />
    );
  }, [isWeb, refreshing, handleRefresh, progressViewOffset]);

  const webContainerProps = useMemo(() => {
    if (!isWeb) return {};
    return {
      onTouchStart: (event: any) => {
        if (isRefreshingRef.current || scrollYRef.current > 1) {
          startYRef.current = null;
          return;
        }
        startYRef.current = getTouchY(event);
      },
      onTouchMove: (event: any) => {
        if (
          isRefreshingRef.current ||
          startYRef.current === null ||
          scrollYRef.current > 1
        ) {
          return;
        }
        const currentY = getTouchY(event);
        if (currentY === null) return;
        const delta = currentY - startYRef.current;
        if (delta <= 0) {
          startYRef.current = null;
          if (pullDistanceRef.current > 0) {
            updatePullDistance(0);
          }
          return;
        }
        const damped = Math.min(MAX_PULL, Math.round(delta * 0.52));
        updatePullDistance(damped);
      },
      onTouchEnd: () => {
        if (startYRef.current === null && pullDistanceRef.current === 0) return;
        startYRef.current = null;
        if (pullDistanceRef.current >= PULL_THRESHOLD && !isRefreshingRef.current) {
          handleRefresh();
        } else {
          updatePullDistance(0);
        }
      },
      onTouchCancel: () => {
        startYRef.current = null;
        if (!isRefreshingRef.current) {
          updatePullDistance(0);
        }
      },
    };
  }, [isWeb, handleRefresh, updatePullDistance]);

  const pullIndicator = useMemo(() => {
    if (!isWeb || (!refreshing && pullDistance <= 4)) return null;
    const progress = Math.min(1, pullDistance / PULL_THRESHOLD);
    const isArmed = pullDistance >= PULL_THRESHOLD;
    const topOffset = progressViewOffset + (refreshing ? 14 : Math.max(0, pullDistance - 30));
    const rotateDeg = Math.round(progress * 300);

    return (
      <View
        pointerEvents="none"
        style={[
          styles.indicatorWrapper,
          { top: topOffset, opacity: refreshing ? 1 : Math.min(1, progress * 1.25) },
        ]}
      >
        <View style={[styles.indicatorCircle, isArmed && styles.indicatorCircleArmed]}>
          {refreshing ? (
            <ActivityIndicator size="small" color={BRAND_BLUE} />
          ) : (
            <View style={{ transform: [{ rotate: `${rotateDeg}deg` }] }}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M21 12a9 9 0 11-2.64-6.36M21 3v6h-6"
                  stroke={BRAND_BLUE}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          )}
        </View>
      </View>
    );
  }, [isWeb, refreshing, pullDistance, progressViewOffset]);

  return {
    refreshing,
    handleRefresh,
    refreshControl,
    webContainerProps,
    composeOnScroll,
    pullIndicator,
  };
};

const styles = StyleSheet.create({
  indicatorWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 50,
  },
  indicatorCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },
  indicatorCircleArmed: {
    backgroundColor: "#EEF2FF",
    borderColor: "#C7D2FE",
  },
});
