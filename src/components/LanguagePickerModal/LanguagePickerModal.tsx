import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useDispatch } from 'react-redux';
import i18n from '../../../i18n';
import { COLOURS } from '../../Util/Color';
import { windowWidth } from '../../constants/common.constants';
import { setIsLanguageSelected } from '../../redux/slices/translate/translate';
import { AppDispatch } from '../../redux/store';
import Header from '../AppHeader/Header';

interface LanguagePickerModalProps {
    visible: boolean;
    onClose: () => void;
}

const isTablet = windowWidth >= 600;

const LanguagePickerModal: React.FC<LanguagePickerModalProps> = ({ visible, onClose }) => {
    const { t } = useTranslation();
    const dispatch: AppDispatch = useDispatch();
    const [activeLanguage, setActiveLanguage] = useState<string | null>(null);

    useEffect(() => {
        if (!visible) return;
        AsyncStorage.getItem('language').then((stored) => {
            if (!stored) return;
            try {
                setActiveLanguage(JSON.parse(stored));
            } catch {
                setActiveLanguage(stored);
            }
        });
    }, [visible]);

    const selectLanguage = async (lang: string) => {
        await AsyncStorage.setItem('language', lang);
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
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
                <Header title="" onScreenChange={onClose} />
                <View style={styles.container}>
                    <Text style={styles.title}>{t('languagePage.ChooseLanguage')}</Text>
                    <Text style={styles.subtitle}>{t('languagePage.PleaseSelectPreferredLanguage')}</Text>
                    <View style={styles.outerButtonContainer}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.languageOption,
                                activeLanguage === 'en' ? styles.languageSelected : null,
                                pressed ? styles.pressedStyleItem : null,
                            ]}
                            onPress={() => selectLanguage('en')}
                        >
                            <Text style={[styles.languageText, activeLanguage === 'en' ? styles.languageTextSelected : null]}>
                                English
                            </Text>
                            <View style={[styles.radioOuter, activeLanguage === 'en' ? styles.radioOuterSelected : null]}>
                                {activeLanguage === 'en' && <View style={styles.radioInner} />}
                            </View>
                        </Pressable>
                        <Pressable
                            style={({ pressed }) => [
                                styles.languageOption,
                                activeLanguage === 'de' ? styles.languageSelected : null,
                                pressed ? styles.pressedStyleItem : null,
                            ]}
                            onPress={() => selectLanguage('de')}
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
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: isTablet ? 100 : 20,
        backgroundColor: '#F8F9FA',
        alignItems: 'stretch',
    },
    title: {
        fontSize: isTablet ? 32 : 26,
        fontWeight: '800',
        color: '#1E293B',
        marginVertical: 16,
        textAlign: "center",
        fontFamily: "SF Pro Text",
    },
    subtitle: {
        fontSize: isTablet ? 18 : 14,
        color: '#64748B',
        marginBottom: 32,
        fontWeight: "500",
        textAlign: "center",
        fontFamily: "SF Pro Text",
    },
    languageOption: {
        backgroundColor: "#ffffff",
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: "#E2E8F0",
        paddingHorizontal: 20,
        paddingVertical: 18,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 1,
    },
    languageSelected: {
        borderColor: '#223794',
        borderWidth: 2,
    },
    languageText: {
        fontSize: isTablet ? 20 : 16,
        fontWeight: "700",
        color: "#1E293B",
        fontFamily: "SF Pro Text",
    },
    languageTextSelected: {
        color: '#223794',
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: "#94A3B8",
        justifyContent: "center",
        alignItems: "center",
    },
    radioOuterSelected: {
        borderColor: "#223794",
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#223794",
    },
    outerButtonContainer: {
        width: "100%",
        marginTop: 10,
    },
    pressedStyleItem: {
        backgroundColor: COLOURS.touchEffect,
        borderRadius: 16,
    },
});

export default LanguagePickerModal;
