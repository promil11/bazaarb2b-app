import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native";
import { useDispatch } from "react-redux";
import i18n from "../../../i18n";
import Header from "../../components/AppHeader/Header";
import { LanguageSelectorContent } from "../../components/LanguagePickerModal/LanguagePickerModal";
import { setIsLanguageSelected } from "../../redux/slices/translate/translate";
import { AppDispatch } from "../../redux/store";
import styles from ".";

const LanguageSelectionScreen = () => {
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);

  useEffect(() => {
    const fetchLanguage = async () => {
      const selectedLanguage = await AsyncStorage.getItem("language");
      let parsedSelectedLanguage = null;
      try {
        parsedSelectedLanguage = selectedLanguage
          ? JSON.parse(selectedLanguage)
          : null;
      } catch {
        parsedSelectedLanguage = selectedLanguage;
      }
      setActiveLanguage(parsedSelectedLanguage);
    };
    fetchLanguage();
  }, []);

  const handleSelectLanguage = async (lang: string) => {
    await AsyncStorage.setItem("language", lang);
    setActiveLanguage(lang);
    dispatch(setIsLanguageSelected(true));
    i18n.changeLanguage(lang);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Header
        title=""
        onScreenChange={() => {
          dispatch(setIsLanguageSelected(true));
          navigation.goBack();
        }}
      />
      <LanguageSelectorContent
        activeLanguage={activeLanguage}
        onSelectLanguage={handleSelectLanguage}
      />
    </SafeAreaView>
  );
};

export default LanguageSelectionScreen;
