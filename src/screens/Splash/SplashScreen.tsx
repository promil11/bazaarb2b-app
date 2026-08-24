import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, SafeAreaView, View } from "react-native";
import DeviceInfo from "react-native-device-info";
import { useDispatch } from "react-redux";
import styles from ".";
import { getBannerList } from "../../redux/slices/banner/bannerSlice";
import { AppDispatch } from "../../redux/store";
import { Text } from "react-native-paper";

const SplashScreen = () => {
  const moveAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current; // Initialize scale value
  const dispatch: AppDispatch = useDispatch();
  const [currentLanguage, setCurrentLanguage] = useState("de")

  useEffect(() => {
    const fetchLanguage = async() => {
      try {
        let currentLanguage = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLanguage) {
          try {
            setCurrentLanguage(JSON.parse(currentLanguage));
          } catch (parseError) {
            setCurrentLanguage(currentLanguage); // Store as a plain string
          }
        }
      } catch (error) {
        
      }
    }
   fetchLanguage()
  }, [])

  useEffect(() => {
    const setBannersData = async () => {
      dispatch(getBannerList()).unwrap().then((data: any) => {
      }).catch((error: any)=>{
      })
    };
    setBannersData();
  }, []);


  useEffect(() => {
    // Start the move animation sequence
    const moveAnimation = Animated.sequence([
      Animated.timing(moveAnim, {
        duration: 2000,
        toValue: Dimensions.get("window").width / 1.6,
        delay: 0,
        useNativeDriver: true,
      }),
      Animated.timing(moveAnim, {
        duration: 2000,
        toValue: 0,
        delay: 0,
        useNativeDriver: true,
      }),
    ]);
    moveAnimation.start();

    // Start the fade and bump effect animations
    const parallelAnimation = Animated.parallel([
      Animated.timing(fadeAnim, {
        duration: 2000,
        toValue: 1,
        delay: 2000,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.2, // Bump image to 1.2x size
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1, // Shrink back to original size
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]);
    parallelAnimation.start();

    return () => {
      moveAnimation.stop();
      parallelAnimation.stop();
    };
  }, [moveAnim, fadeAnim, scaleAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.imageContainer}>
        <Animated.Image
          source={require("../../assets/images/BazaarAppLogo.png")}
          style={[
            styles.logo,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }]}, // Apply bump effect to scale
          ]}
        />  
      </View>
      <Animated.View
        style={[
          styles.versionContainer,
          { transform: [{ translateX: moveAnim }] },
        ]}
      >
        <Animated.Text style={[styles.textStyle, { opacity: fadeAnim }]}>
          App Version: <Text style={{color: "#000"}}>v{DeviceInfo.getVersion()}</Text>
        </Animated.Text>
      </Animated.View>
    </SafeAreaView>
  );
};

export default SplashScreen;


