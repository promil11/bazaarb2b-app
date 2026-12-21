import { IMAGE_BASE_URL } from "@envModule";
import React from "react";
import { Text, View } from "react-native";
import FastImage from "react-native-fast-image";
import styles from "./index.ts";

const TILE_PALETTE = [
  "#EEF2FF", // Soft Indigo
  "#ECFDF5", // Soft Mint
  "#FFFBEB", // Soft Amber
  "#F0F9FF", // Soft Sky
  "#FDF2F8", // Soft Rose
  "#F5F3FF", // Soft Lavender
];

const SubcategoriesCart = ({ category, selectedCategory, index }: any) => {
  const isSelected = selectedCategory === category.categorySlug;
  const tileBg = TILE_PALETTE[index % TILE_PALETTE.length];
  const imageUri = category?.categoryImage
    ? `${IMAGE_BASE_URL}/${category.categoryImage}`
    : "https://bazaarb2b.de/images/default-pro.jpg";

  return (
    <View style={styles.tileWrapper} key={index}>
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: isSelected ? "#DCE4FF" : tileBg },
          isSelected && styles.selectedIconContainer,
        ]}
      >
        <FastImage
          source={{ uri: imageUri, priority: FastImage.priority.normal }}
          style={styles.iconImage}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
      <Text
        style={[
          styles.text,
          isSelected && styles.selectedText,
        ]}
        numberOfLines={2}
      >
        {category.name}
      </Text>
    </View>
  );
};

export default SubcategoriesCart;
