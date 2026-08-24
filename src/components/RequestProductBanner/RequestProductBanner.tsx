import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useNavigation } from "@react-navigation/core";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import styles from "./index";

const RequestProductBanner = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  const handlePress = () => {
    navigation.navigate("RequestProduct");
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#223794", "#162565"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.bannerGradient}
      >
        {/* Transparent background package illustration */}
        <View style={styles.iconWrapper} pointerEvents="none">
          <Svg
            width={130}
            height={130}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <Path d="M3.27 6.96L12 12.01l8.73-5.05" />
            <Path d="M12 22.08V12" />
          </Svg>
        </View>

        {/* Banner Sourcing Badge
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {t("productRequest.fields.targetPrice", "B2B SOURCING")}
          </Text>
        </View> */}

        {/* Content Section */}
        <View style={styles.contentContainer}>
          <View style={styles.textSection}>
            <Text style={styles.title}>
              {t("productRequest.ctaHeading", "Looking for something not in our catalog?")}
            </Text>
            <Text style={styles.description}>
              {t(
                "productRequest.ctaText",
                "Let us source it for your business at competitive B2B wholesale rates."
              )}
            </Text>

            {/* Action CTA Button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handlePress}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>
                {t("productRequest.buttonText", "Request a Product")}
              </Text>
              <Svg
                width={14}
                height={14}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#223794"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <Path d="M5 12h14M12 5l7 7-7 7" />
              </Svg>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default RequestProductBanner;
