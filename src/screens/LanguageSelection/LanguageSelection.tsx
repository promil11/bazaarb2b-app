import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, SafeAreaView, Text, View } from 'react-native';
import { useDispatch } from 'react-redux';
import styles from '.';
import i18n from "../../../i18n";
import Header from '../../components/AppHeader/Header';
import { windowWidth } from '../../constants/common.constants';
import { setIsLanguageSelected } from '../../redux/slices/translate/translate';
import { AppDispatch } from '../../redux/store';
import { DrawerNavigationProp } from '@react-navigation/drawer';

const LanguageSelectionScreen = () => {
  const isTablet = windowWidth >= 600
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null); // Manage selected language
  
  useEffect(() => {
    const fetchLanguage = async () => {
      const selectedLanguage = await AsyncStorage.getItem("language")
      let parsedSelectedLanguage = null
      try {
        parsedSelectedLanguage = selectedLanguage ? JSON.parse(selectedLanguage) : null
      } catch {
        parsedSelectedLanguage = selectedLanguage
      }
      setActiveLanguage(parsedSelectedLanguage)
    }
    fetchLanguage()
  }, [])

  return (
    <SafeAreaView style={{ height: "100%", backgroundColor: '#F8F9FA' }}>
      <Header title="" onScreenChange={() => { dispatch(setIsLanguageSelected(true)); navigation.goBack(); }} />
      <View style={styles.container}>
        <Text style={styles.title}>{t("languagePage.ChooseLanguage")}</Text>
        <Text style={styles.subtitle}>{t("languagePage.PleaseSelectPreferredLanguage")}</Text>

        <View style={styles.outerButtonContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.languageOption,
              activeLanguage === 'en' ? styles.languageSelected : null,
              pressed ? styles.pressedStyleItem : null,
            ]}
            onPress={async () => {
              await AsyncStorage.setItem("language", "en");
              setActiveLanguage("en");
              dispatch(setIsLanguageSelected(true));
              i18n.changeLanguage("en");
            }}
          >
            <Text style={[styles.languageText, activeLanguage === 'en' ? styles.languageTextSelected : null]}>
              English
            </Text>
            <View style={[styles.radioOuter, activeLanguage === 'en' ? styles.radioOuterSelected : null]}>
              {activeLanguage === 'en' && <View style={styles.radioInner} />}
            </View>
          </Pressable>


          <Pressable
            style={({pressed}) => [
              styles.languageOption,
              activeLanguage === 'de' ? styles.languageSelected : null,
              pressed ? styles.pressedStyleItem : null,
            ]}
            onPress={async () => {
              await AsyncStorage.setItem("language", "de");
              setActiveLanguage("de");
              dispatch(setIsLanguageSelected(true));
              i18n.changeLanguage("de");
            }}
          >
            <Text style={[styles.languageText, activeLanguage === 'de' ? styles.languageTextSelected : null]}>
              German
            </Text>
            <View style={[styles.radioOuter, activeLanguage === 'de' ? styles.radioOuterSelected : null]}>
              {activeLanguage === 'de' && <View style={styles.radioInner} />}
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView >
  );
};


export default LanguageSelectionScreen;
