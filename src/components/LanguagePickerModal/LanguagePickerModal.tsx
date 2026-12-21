import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useDispatch } from "react-redux";
import i18n from "../../../i18n";
import { windowWidth } from "../../constants/common.constants";
import { setIsLanguageSelected } from "../../redux/slices/translate/translate";
import { AppDispatch } from "../../redux/store";
import Header from "../AppHeader/Header";

interface LanguagePickerModalProps {
  visible: boolean;
  onClose: () => void;
}

const isTablet = windowWidth >= 600;

const GlobeHeroIcon = () => (
  <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M2 12H22M12 2C14.5013 4.73835 15.9228 8.29203 16 12C15.9228 15.708 14.5013 19.2616 12 22C9.49872 19.2616 8.07725 15.708 8 12C8.07725 8.29203 9.49872 4.73835 12 2Z"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckMarkIcon = () => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#FFFFFF"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LANGUAGE_OPTIONS = [
  {
    code: "en",
    badge: "EN",
    title: "English",
    subtitle: "International · English",
  },
  {
    code: "de",
    badge: "DE",
    title: "German",
    subtitle: "Deutsch · Deutschland",
  },
];

export const LanguageSelectorContent: React.FC<{
  activeLanguage: string | null;
  onSelectLanguage: (lang: string) => void;
}> = ({ activeLanguage, onSelectLanguage }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.heroIconCircle}>
        <GlobeHeroIcon />
      </View>

      <Text style={styles.title}>{t("languagePage.ChooseLanguage")}</Text>
      <Text style={styles.subtitle}>
        {t("languagePage.PleaseSelectPreferredLanguage")}
      </Text>

      <View style={styles.outerButtonContainer}>
        {LANGUAGE_OPTIONS.map((option) => {
          const isSelected = activeLanguage === option.code;
          return (
            <Pressable
              key={option.code}
              style={({ pressed }) => [
                styles.languageOption,
                isSelected && styles.languageSelected,
                pressed && styles.pressedStyleItem,
              ]}
              onPress={() => onSelectLanguage(option.code)}
            >
              <View style={styles.optionLeft}>
                <View
                  style={[
                    styles.langCodeBadge,
                    isSelected && styles.langCodeBadgeSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.langCodeText,
                      isSelected && styles.langCodeTextSelected,
                    ]}
                  >
                    {option.badge}
                  </Text>
                </View>

                <View style={styles.optionTextCol}>
                  <Text
                    style={[
                      styles.languageText,
                      isSelected && styles.languageTextSelected,
                    ]}
                  >
                    {option.title}
                  </Text>
                  <Text style={styles.languageSubText}>{option.subtitle}</Text>
                </View>
              </View>

              <View
                style={[
                  styles.radioOuter,
                  isSelected && styles.radioOuterSelected,
                ]}
              >
                {isSelected && <CheckMarkIcon />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const LanguagePickerModal: React.FC<LanguagePickerModalProps> = ({
  visible,
  onClose,
}) => {
  const dispatch: AppDispatch = useDispatch();
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    AsyncStorage.getItem("language").then((stored) => {
      if (!stored) return;
      try {
        setActiveLanguage(JSON.parse(stored));
      } catch {
        setActiveLanguage(stored);
      }
    });
  }, [visible]);

  const selectLanguage = async (lang: string) => {
    await AsyncStorage.setItem("language", lang);
    i18n.changeLanguage(lang);
    setActiveLanguage(lang);
    dispatch(setIsLanguageSelected(true));
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
      statusBarTranslucent={false}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
        <Header title="" onScreenChange={onClose} />
        <LanguageSelectorContent
          activeLanguage={activeLanguage}
          onSelectLanguage={selectLanguage}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 32,
    backgroundColor: "#F8FAFC",
  },
  heroIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  subtitle: {
    fontSize: isTablet ? 16 : 14,
    color: "#64748B",
    marginBottom: 28,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 20,
    fontFamily: "SF Pro Text",
  },
  outerButtonContainer: {
    width: "100%",
    gap: 12,
  },
  languageOption: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  languageSelected: {
    backgroundColor: "#EEF2FF",
    borderColor: "#223794",
    borderWidth: 2,
  },
  pressedStyleItem: {
    opacity: 0.85,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  langCodeBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  langCodeBadgeSelected: {
    backgroundColor: "#223794",
    borderColor: "#223794",
  },
  langCodeText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#334155",
    fontFamily: "SF Pro Text",
  },
  langCodeTextSelected: {
    color: "#FFFFFF",
  },
  optionTextCol: {
    flex: 1,
  },
  languageText: {
    fontSize: isTablet ? 18 : 16,
    fontWeight: "800",
    color: "#0F172A",
    fontFamily: "SF Pro Text",
  },
  languageTextSelected: {
    color: "#223794",
  },
  languageSubText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
    fontFamily: "SF Pro Text",
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelected: {
    borderColor: "#223794",
    backgroundColor: "#223794",
  },
});

export default LanguagePickerModal;
