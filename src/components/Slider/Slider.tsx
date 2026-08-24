import { IMAGE_BASE_URL } from "@envModule";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from "@react-navigation/core";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import FastImage from "react-native-fast-image";
import Swiper from "react-native-swiper";
import { useSelector } from "react-redux";
import { windowWidth } from "../../constants/common.constants.ts";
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

  const isTablet = windowWidth >= 600;
  return (
    <View style={styles.outerContainer}>
      <View style={styles.container}>
        <Swiper
          style={styles.wrapper}
          showsButtons={false}
          height={isTablet ? 350 : 260}
          autoplay={isFocused}
          autoplayTimeout={5}
          paginationStyle={styles.pagination}
          dot={<View style={styles.inactiveDot} />}
          activeDot={<View style={styles.activeDot} />}
        >
          {bannerList.map((slide: any) => {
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
                    <View style={styles.textContainer}>
                      <Text style={styles.exclusiveOffer} numberOfLines={1}>
                        {currentLanguage == "en" ? slide?.title : slide?.titleDe}
                      </Text>
                      <Text style={styles.weSupply} numberOfLines={1}>
                        {currentLanguage == "en" ? slide?.subtitle : slide?.subtitleDe}
                      </Text>
                      <Text style={styles.description} numberOfLines={2}>
                        {currentLanguage == "en" ? slide?.description : slide?.descriptionDe}
                      </Text>
                    </View>
                  </FastImage>
                </View>
              </View>
            )
          })}
        </Swiper>
      </View>
    </View>
  );
};


export default SliderComponent;
