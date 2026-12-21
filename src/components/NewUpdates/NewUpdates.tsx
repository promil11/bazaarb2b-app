import React from "react";
import { useTranslation } from "react-i18next";
import { Image, Text, View } from "react-native";
import styles from "./index";

const ChevronRight = () => (
  <View style={styles.chevronContainer}>
    <View style={styles.chevron} />
  </View>
);

const WhatsNewComponent = () => {
  const { t } = useTranslation();

  const data = [
    {
      id: 1,
      title: `${t("landingPage.OurRecentUpdates.UnveilingTomorrow.title")}`,
      description: `${t(
        "landingPage.OurRecentUpdates.UnveilingTomorrow.subtitle"
      )}`,
      icon: require("../../assets/images/energy-drink.webp"),
      category: t("landingPage.OurRecentUpdates.categories.announcement", "ANNOUNCEMENT"),
      color: '#3B82F6', // Royal Blue/Cyan
      bgLight: '#EFF6FF',
    },
    {
      id: 2,
      title: `${t("landingPage.OurRecentUpdates.SavorSuccess.title")}`,
      description: `${t("landingPage.OurRecentUpdates.SavorSuccess.subtitle")}`,
      icon: require("../../assets/images/appetizer.webp"),
      category: t("landingPage.OurRecentUpdates.categories.promotion", "PROMOTION"),
      color: '#F59E0B', // Amber
      bgLight: '#FEF3C7',
    },
    {
      id: 3,
      title: `${t("landingPage.OurRecentUpdates.GlobalTriumphs.title")}`,
      description: `${t(
        "landingPage.OurRecentUpdates.GlobalTriumphs.subtitle"
      )}`,
      icon: require("../../assets/images/productHand.webp"),
      category: t("landingPage.OurRecentUpdates.categories.newLaunch", "NEW LAUNCH"),
      color: '#10B981', // Emerald
      bgLight: '#ECFDF5',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionHeader}>
        {t("landingPage.OurRecentUpdates.heading")}
      </Text>
      {data.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: item.bgLight }]}>
            <Image source={item.icon} style={styles.icon} />
          </View>
          <View style={styles.textContainer}>
            <View style={[styles.categoryPill, { backgroundColor: item.bgLight }]}>
              <Text style={[styles.category, { color: item.color }]}>{item.category}</Text>
            </View>
            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
          </View>
          <ChevronRight />
        </View>
      ))}
    </View>
  );
};

export default WhatsNewComponent;

