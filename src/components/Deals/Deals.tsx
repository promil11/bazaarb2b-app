import AsyncStorage from '@react-native-async-storage/async-storage';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import { setCategoryFilter, setProductsOnSaleChecked } from '../../redux/slices/productSlice/productSlice';
import { RootState } from '../../redux/store';

const DealOfTheDayComponent = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { categoryFilter } = useSelector((state: RootState) => state.product);
  const { t } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState("de")
  const { isLanguageSelected } = useSelector(
    (state: RootState) =>
      state?.translate
  );
  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        let currentLang = await AsyncStorage.getItem("language");
        if (currentLang) {
          try {
            setCurrentLanguage(JSON.parse(currentLang));
          } catch (parseError) {
            setCurrentLanguage(currentLang);
          }
        }
      } catch (error) {

      }
    };
    fetchLanguage()
  }, [isLanguageSelected])
  const dealOfTheDayFun = () => {
    dispatch(setCategoryFilter(categoryFilter || ""));
    dispatch(setProductsOnSaleChecked(true));
    navigation.navigate("ShoppingWithFilterDrawer")
  }

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => dealOfTheDayFun()}>
      <LinearGradient
        colors={["#1E2F8A", "#223794", "#3B5BDB"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View style={styles.flashIconCircle}>
              <Svg width={15} height={15} viewBox="0 0 24 24" fill="#FDE047">
                <Path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
              </Svg>
            </View>
            <Text style={styles.title} numberOfLines={1}>{t("common.DealOfTheDay")}</Text>
          </View>
          <View style={styles.viewAllBtn}>
            <Text style={styles.viewAll}>{t("common.ViewAll")}</Text>
            <Svg
              width={13}
              height={13}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#223794"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <Path d="M5 12h14M12 5l7 7-7 7" />
            </Svg>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default DealOfTheDayComponent;