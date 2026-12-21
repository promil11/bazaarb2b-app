import { IMAGE_BASE_URL } from "@envModule";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from "@react-navigation/core";
import React, { useEffect, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import Swiper from "react-native-swiper";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store.ts";
import styles from "./index.ts";


const SliderComponent = () => {
  const isFocused = useIsFocused();
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const { bannerList } = useSelector((state: RootState) => state?.banner)
  const { isLanguageSelected } = useSelector(
    (state: RootState) =>
      state?.translate
  );

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLang = await AsyncStorage.getItem("language");
        // If currentLang is not null and is a valid JSON, parse it
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch (parseError) {
            setCurrentLanguage(currentLang); // Store as a plain string
          }
        }
      } catch (error) {
        
      }
    };
    fetchLanguage()
  }, [isLanguageSelected])

  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, 1120) - 32;
  const bannerHeight = Math.min(360, Math.max(175, Math.round(contentWidth * 0.5)));

  return (
    <View style={[styles.outerContainer, { height: bannerHeight }]}>
      <View style={[styles.container, { height: bannerHeight }]}>
        <Swiper
          style={[styles.wrapper, { height: bannerHeight }]}
          showsButtons={false}
          height={bannerHeight}
          autoplay={isFocused}
          autoplayTimeout={5}
          paginationStyle={styles.pagination}
          dot={<View style={styles.inactiveDot} />}
          activeDot={<View style={styles.activeDot} />}
        >
          {bannerList.map((slide: any) => {
            const titleText = currentLanguage == "en" ? slide?.title : slide?.titleDe;
            const subtitleText = currentLanguage == "en" ? slide?.subtitle : slide?.subtitleDe;
            const descText = currentLanguage == "en" ? slide?.description : slide?.descriptionDe;
            const hasText = Boolean(titleText?.trim() || subtitleText?.trim() || descText?.trim());

            return (
              <View style={styles.slide} key={slide?.id}>
                <View style={styles.card}>
                  <FastImage
                    source={{
                      uri: `${IMAGE_BASE_URL}/${slide?.imagePath || "images/default-pro.jpg"}`,
                      priority: FastImage.priority.high,
                    }}
                    style={styles.image}
                    resizeMode={FastImage.resizeMode.cover}
                  >
                    {hasText ? (
                      <LinearGradient
                        colors={["transparent", "rgba(15, 23, 42, 0.58)", "rgba(15, 23, 42, 0.90)"]}
                        style={styles.textContainer}
                      >
                        {titleText?.trim() ? (
                          <Text style={styles.exclusiveOffer} numberOfLines={1}>
                            {titleText}
                          </Text>
                        ) : null}
                        {subtitleText?.trim() ? (
                          <Text style={styles.weSupply} numberOfLines={1}>
                            {subtitleText}
                          </Text>
                        ) : null}
                        {descText?.trim() ? (
                          <Text style={styles.description} numberOfLines={2}>
                            {descText}
                          </Text>
                        ) : null}
                      </LinearGradient>
                    ) : null}
                  </FastImage>
                </View>
              </View>
            );
          })}
        </Swiper>
      </View>
    </View>
  );
};


export default SliderComponent;
