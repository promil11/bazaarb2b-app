import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, SafeAreaView, Text, useWindowDimensions, View } from "react-native";
import DeviceInfo from "react-native-device-info";
import LinearGradient from "react-native-linear-gradient";
import { useDispatch } from "react-redux";
import styles from ".";
import { getBannerList } from "../../redux/slices/banner/bannerSlice";
import { AppDispatch } from "../../redux/store";

const useNative = Platform.OS !== "web";

const SplashScreen = () => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 600;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const slideUpAnim = useRef(new Animated.Value(18)).current;
  const haloAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const dispatch: AppDispatch = useDispatch();
  const [currentLanguage, setCurrentLanguage] = useState("de");

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const lang = await AsyncStorage.getItem("language");
        if (lang) {
          try {
            setCurrentLanguage(JSON.parse(lang));
          } catch {
            setCurrentLanguage(lang);
          }
        }
      } catch {}
    };
    fetchLanguage();
  }, []);

  useEffect(() => {
    const setBannersData = async () => {
      dispatch(getBannerList())
        .unwrap()
        .then(() => {})
        .catch(() => {});
    };
    setBannersData();
  }, [dispatch]);

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 70,
        useNativeDriver: useNative,
      }),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
    ]);

    const haloPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1.08,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
      ]),
    );

    const progressSweep = Animated.loop(
      Animated.sequence([
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(progressAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: useNative,
        }),
      ]),
    );

    entrance.start();
    haloPulse.start();
    progressSweep.start();

    return () => {
      entrance.stop();
      haloPulse.stop();
      progressSweep.stop();
    };
  }, [fadeAnim, scaleAnim, slideUpAnim, haloAnim, progressAnim]);

  const progressTranslate = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-110, 210],
  });

  const subtitleText =
    currentLanguage === "de"
      ? "Ihr B2B-Großhandel für Lebensmittel & Getränke"
      : "Your B2B Wholesale Food & Beverage Partner";

  const loadingText =
    currentLanguage === "de"
      ? "Sortiment wird vorbereitet..."
      : "Preparing your storefront...";

  return (
    <LinearGradient
      colors={["#DCE6FF", "#EEF3FF", "#F8FAFC", "#FFFFFF"]}
      locations={[0, 0.35, 0.72, 1]}
      style={styles.gradientRoot}
    >
      {/* Decorative soft ambient orbs */}
      <View style={styles.orbTopRight} pointerEvents="none" />
      <View style={styles.orbBottomLeft} pointerEvents="none" />

      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          {/* Animated ambient halo + elevated logo card */}
          <View style={styles.heroCluster}>
            <Animated.View
              style={[
                styles.outerHalo,
                isTablet && styles.outerHaloTablet,
                { transform: [{ scale: haloAnim }] },
              ]}
            />
            <Animated.View
              style={[
                styles.logoCard,
                isTablet && styles.logoCardTablet,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }, { translateY: slideUpAnim }],
                },
              ]}
            >
              <View style={[styles.logoFrame, isTablet && styles.logoFrameTablet]}>
                <Image
                  source={require("../../assets/images/BazaarAppLogo.png")}
                  style={[styles.logo, isTablet && styles.logoTablet]}
                  resizeMode="contain"
                />
              </View>
            </Animated.View>
          </View>

          {/* Brand Pill & Tagline */}
          <Animated.View
            style={[
              styles.brandTextWrap,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideUpAnim }],
              },
            ]}
          >
            <View style={styles.b2bPill}>
              <View style={styles.b2bDot} />
              <Text style={styles.b2bPillText}>BAZAAR B2B WHOLESALE</Text>
            </View>
            <Text style={styles.taglineText}>{subtitleText}</Text>
          </Animated.View>

          {/* Modern Shimmer Progress Bar */}
          <Animated.View style={[styles.loaderSection, { opacity: fadeAnim }]}>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressRunner,
                  { transform: [{ translateX: progressTranslate }] },
                ]}
              >
                <LinearGradient
                  colors={["#3B5BDB", "#223794", "#1E2F8A"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.progressGradient}
                />
              </Animated.View>
            </View>
            <Text style={styles.loadingHint}>{loadingText}</Text>
          </Animated.View>
        </View>

        {/* Clean Footer Version Pill */}
        <Animated.View style={[styles.versionContainer, { opacity: fadeAnim }]}>
          <View style={styles.versionPill}>
            <Text style={styles.versionLabel}>App Version</Text>
            <View style={styles.versionDivider} />
            <Text style={styles.versionValue}>v{DeviceInfo.getVersion()}</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default SplashScreen;
