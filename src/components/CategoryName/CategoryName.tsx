import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutAnimation,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useDispatch, useSelector } from "react-redux";
import { baseURL } from "@envModule";
import styles from ".";
import { setCategoryFilter } from "../../redux/slices/productSlice/productSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { getImpersonationLoginLink } from "../../Util/Utilities";
import DownArrowIcon from "../Icons/DownArrow/DownArrow";
import UpArrowIcon from "../Icons/UpArrow/UpArrow";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CheckMiniSvg = () => (
  <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke="#FFFFFF"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ExternalMiniSvg = ({ color = "#64748B" }: { color?: string }) => (
  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CategoryName = React.memo(
  ({
    category,
    filterName,
    onCategoryChange,
    setClickedCategory,
    clickedCategory,
    setSelectedCountProduct,
  }: any) => {
    const dispatch: AppDispatch = useDispatch();
    const [localCategory, setLocalCategory] = useState<string | null>(
      category || clickedCategory,
    );
    const [expandedCategories, setExpandedCategories] = useState<{
      [key: string]: boolean;
    }>({});
    const session = useSelector((state: RootState) => state?.auth?.session);

    useEffect(() => {
      if (category && category !== localCategory) {
        setLocalCategory(category);
      } else if (!category) {
        setLocalCategory(null);
      }
    }, [category]);

    useEffect(() => {
      if (clickedCategory && clickedCategory !== localCategory) {
        setLocalCategory(clickedCategory);
      }
    }, [clickedCategory]);

    const activeSlugs = useMemo(() => {
      if (!localCategory) return [];
      try {
        return decodeURIComponent(localCategory).split("+");
      } catch {
        return String(localCategory).split("%2B");
      }
    }, [localCategory]);

    const handleAllCategoriesSelection = (cat: any, param: any) => {
      if (cat?.children?.length > 0) {
        const allCategorySlugs = [
          cat?.categorySlug,
          ...cat.children.map((child: any) => child?.categorySlug),
        ].join("+");

        return param === "all"
          ? encodeURIComponent(allCategorySlugs)
          : allCategorySlugs;
      }

      return cat?.categorySlug || "";
    };

    const handleCategoryPress = (cat: any) => {
      setSelectedCountProduct(cat?.productsCount);

      const selectedCategorySlug =
        cat.children && cat.children.length > 0
          ? encodeURIComponent(
              `${cat.categorySlug}+${handleAllCategoriesSelection(cat, "")}`,
            )
          : cat.categorySlug;
      if (selectedCategorySlug === localCategory) {
        setLocalCategory(null);
        setClickedCategory("");
        onCategoryChange(null);
        dispatch(setCategoryFilter(null));
        return;
      }

      setLocalCategory(selectedCategorySlug);
      setClickedCategory(selectedCategorySlug);
      onCategoryChange(selectedCategorySlug);
      dispatch(setCategoryFilter(selectedCategorySlug));
    };

    const toggleExpand = (categoryId: number) => {
      if (Platform.OS !== "web") {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }
      setExpandedCategories((prevState: any) => ({
        ...prevState,
        [categoryId]: !prevState[categoryId],
      }));
    };

    return (
      <View style={styles.chipsContainer}>
        {filterName?.map((cat: any) => {
          const isExternalCategory =
            cat?.name === "Vapes & Snus" || cat?.name === "Seeds & Herbs";
          const isActive =
            localCategory === cat?.categorySlug ||
            activeSlugs[0] === cat?.categorySlug;
          const hasChildren = Boolean(cat.children && cat.children.length > 0);
          return (
            <View key={cat?.id}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  if (!isExternalCategory) {
                    handleCategoryPress(cat);
                    if (hasChildren) {
                      toggleExpand(cat.id);
                    }
                  } else {
                    if (session?.userDetails?.userId) {
                      getImpersonationLoginLink(session.userDetails.userId)
                        .then((loginLink) => {
                          const redirectPath = encodeURIComponent(
                            "/shop?category=vapes-gas&page=1",
                          );
                          const finalRedirectURL = `${loginLink}&redirect=${redirectPath}`;
                          Linking.openURL(finalRedirectURL).catch(() => {});
                        })
                        .catch(() => {});
                    } else {
                      const base = baseURL || "https://bazaarb2b.de";
                      Linking.openURL(`${base}/shop?category=vapes-gas&page=1`).catch(
                        () => {},
                      );
                    }
                  }
                }}
                style={[styles.chip, isActive && styles.activeCat]}
              >
                <View style={styles.chipLeft}>
                  <View
                    style={[
                      styles.radioCircle,
                      isActive && styles.radioCircleActive,
                    ]}
                  >
                    {isActive && <CheckMiniSvg />}
                  </View>
                  <Text
                    style={[styles.chipText, isActive && styles.activeCatText]}
                    numberOfLines={1}
                  >
                    {cat?.name}
                  </Text>
                </View>

                <View style={styles.chipRight}>
                  <View
                    style={[
                      styles.countPill,
                      isActive && styles.countPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.countPillText,
                        isActive && styles.countPillTextActive,
                      ]}
                    >
                      {cat?.productsCount ?? 0}
                    </Text>
                  </View>
                  {isExternalCategory && <ExternalMiniSvg />}
                  {hasChildren &&
                    (expandedCategories[cat.id] ? (
                      <UpArrowIcon />
                    ) : (
                      <DownArrowIcon />
                    ))}
                </View>
              </TouchableOpacity>

              {hasChildren && expandedCategories[cat.id] && (
                <View style={styles.nestedContainer}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.childChip}
                    onPress={() => {
                      handleCategoryPress({
                        categorySlug: handleAllCategoriesSelection(cat, "all"),
                        name: "All",
                        productsCount: cat.children.reduce(
                          (sum: any, child: any) =>
                            sum + (child.productsCount || 0),
                          0,
                        ),
                      });
                    }}
                  >
                    <Text style={styles.childAllText}>All {cat?.name}</Text>
                  </TouchableOpacity>
                  {cat.children.map((childCat: any) => {
                    const isChildActive =
                      localCategory === childCat.categorySlug;
                    return (
                      <TouchableOpacity
                        key={childCat.id}
                        activeOpacity={0.8}
                        onPress={() => handleCategoryPress(childCat)}
                        style={[
                          styles.chip,
                          styles.childRow,
                          isChildActive && styles.activeCat,
                        ]}
                      >
                        <View style={styles.chipLeft}>
                          <View
                            style={[
                              styles.radioCircle,
                              isChildActive && styles.radioCircleActive,
                            ]}
                          >
                            {isChildActive && <CheckMiniSvg />}
                          </View>
                          <Text
                            style={[
                              styles.chipText,
                              isChildActive && styles.activeCatText,
                            ]}
                            numberOfLines={1}
                          >
                            {childCat.name}
                          </Text>
                        </View>
                        {childCat?.productsCount !== undefined && (
                          <View
                            style={[
                              styles.countPill,
                              isChildActive && styles.countPillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.countPillText,
                                isChildActive && styles.countPillTextActive,
                              ]}
                            >
                              {childCat.productsCount}
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  },
);

export default CategoryName;
