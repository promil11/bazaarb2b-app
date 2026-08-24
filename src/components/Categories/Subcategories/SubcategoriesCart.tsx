import React from "react";
import { Text, View } from "react-native";
import Svg, { Defs, FeColorMatrix, Filter, Image as SvgImage, } from "react-native-svg";
import { windowWidth } from "../../../constants/common.constants.ts";
import styles from "./index.ts";

const SubcategoriesCart = ({ category, selectedCategory, index }: any) => {
  const isSelected = selectedCategory === category.categorySlug;

  return (
    <View style={{ alignItems: "center" }} key={index}>
      <View style={[styles.iconContainer, isSelected && styles.selectedIconContainer]}>
        <Svg
          height={windowWidth >= 600 ? 36 : 30}
          width={windowWidth >= 600 ? 36 : 30}
          style={styles.icon}
        >
          <Defs>
            <Filter id="whiteFilter">
              <FeColorMatrix
                type="matrix"
                values="1 1 1 0 0  1 1 1 0 0  1 1 1 0 0  1 1 1 0 0"
              />
            </Filter>
          </Defs>
          <SvgImage
            href={"https://bazaarb2b.de/" + category.categoryImage}
            height="100%"
            width="100%"
            preserveAspectRatio="xMidYMid slice"
            filter={isSelected ? "url(#whiteFilter)" : undefined}
          />
        </Svg>
      </View>
      <Text
        style={[
          styles.text,
          isSelected && styles.selectedText
        ]}
        numberOfLines={2}
      >
        {category.name}
      </Text>
    </View>
  );
};

export default SubcategoriesCart;
