import AsyncStorage from '@react-native-async-storage/async-storage';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import styles from '.';
import { setCategoryFilter, setProductsOnSaleChecked } from '../../redux/slices/productSlice/productSlice';
import { RootState } from '../../redux/store';
import RightArrowIcon from '../Icons/RightArrow/RightArrow';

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
    <LinearGradient
      colors={["#223794", "#162565"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{t("common.DealOfTheDay")}</Text>
        </View>
        <TouchableOpacity style={styles.viewAllBtn} onPress={() => dealOfTheDayFun()}>
          <Text style={styles.viewAll}>{t("common.ViewAll")}</Text>
          <Text style={{ marginVertical: "auto" }}><RightArrowIcon /></Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

export default DealOfTheDayComponent;