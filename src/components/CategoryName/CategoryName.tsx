import React, { useEffect, useState } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { baseURL } from '@envModule';
import styles from ".";
import { setCategoryFilter } from "../../redux/slices/productSlice/productSlice";
import { AppDispatch, RootState } from "../../redux/store";
import { shareLoginLink, getImpersonationLoginLink } from "../../Util/Utilities";
import DownArrowIcon from "../Icons/DownArrow/DownArrow";
import UpArrowIcon from "../Icons/UpArrow/UpArrow";

const CategoryName = React.memo(({ category, filterName, onCategoryChange, setClickedCategory, clickedCategory, setSelectedCountProduct }: any) => {
  const dispatch: AppDispatch = useDispatch();
  const [localCategory, setLocalCategory] = useState<string | null>(category || clickedCategory);
  const [expandedCategories, setExpandedCategories] = useState<{ [key: string]: boolean }>({});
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

  const handleCategoryPress = (cat: any) => {
    setSelectedCountProduct(cat?.productsCount);

    // Concatenate parent and children if the category has children
    const selectedCategorySlug = cat.children && cat.children.length > 0
      ? encodeURIComponent(`${cat.categorySlug}+${handleAllCategoriesSelection(cat, "")}`)
      : cat.categorySlug;
    if (selectedCategorySlug === localCategory) {
      setLocalCategory(null); // Deselect
      setClickedCategory(""); // Deselect
      onCategoryChange(null); // Notify deselection
      dispatch(setCategoryFilter(null)); // Clear filter
      return;
    }

    setLocalCategory(selectedCategorySlug);
    setClickedCategory(selectedCategorySlug);
    onCategoryChange(selectedCategorySlug);
    dispatch(setCategoryFilter(selectedCategorySlug));
  };

  const toggleExpand = (categoryId: number) => {
    setExpandedCategories((prevState: any) => ({
      ...prevState,
      [categoryId]: !prevState[categoryId]
    }));
  };

  const handleAllCategoriesSelection = (cat: any, param: any) => {
    if (cat?.children?.length > 0) {

      // include parent slug + child slugs
      const allCategorySlugs = [
        cat?.categorySlug, // parent slug
        ...cat.children.map((child: any) => child?.categorySlug)
      ].join("+");

      return param === "all"
        ? encodeURIComponent(allCategorySlugs)
        : allCategorySlugs;
    }

    // if no children, return only parent slug
    return cat?.categorySlug || "";
  };

  return (
    <View style={styles.chipsContainer}>
      {filterName?.map((cat: any) => {
        return (
          <View key={cat?.id}>
            {cat.children && cat.children.length > 0 && (
              <View style={styles.line} />
            )}
            <TouchableOpacity
              onPress={() => {
                if (cat?.name !== "Vapes & Snus" && cat?.name !== "Seeds & Herbs") {
                  handleCategoryPress(cat);
                  if (cat.children && cat.children.length > 0) {
                    toggleExpand(cat.id);
                  }
                } else {
                  if (session?.userDetails?.userId) {
                    getImpersonationLoginLink(session.userDetails.userId).then((loginLink) => {
                      const redirectPath = encodeURIComponent("/shop?category=vapes-gas&page=1");
                      const finalRedirectURL = `${loginLink}&redirect=${redirectPath}`;
                      Linking.openURL(finalRedirectURL).catch(() => {});
                    }).catch(() => {});
                  } else {
                    const base = baseURL || "https://bazaarb2b.de";
                    Linking.openURL(`${base}/shop?category=vapes-gas&page=1`).catch(() => {});
                  }
                }
              }}
              style={[
                styles.chip,
                localCategory === cat?.categorySlug ? styles.activeCat : {},
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  localCategory === cat?.categorySlug ? styles.activeCatText : {},
                ]}
              >
                {cat?.name} ({cat?.productsCount})
              </Text>

              {cat.children && cat.children.length > 0 && (
                expandedCategories[cat.id] ? <UpArrowIcon /> : <DownArrowIcon />
              )}
            </TouchableOpacity>

            {cat.children && cat.children.length > 0 && expandedCategories[cat.id] && (
              <View>
                <TouchableOpacity
                  onPress={() => {
                    handleCategoryPress({
                      categorySlug: handleAllCategoriesSelection(cat, "all"),
                      name: "All",
                      productsCount: cat.children.reduce((sum: any, child: any) => sum + (child.productsCount || 0), 0)
                    })
                  }}
                >
                  <Text
                    style={styles.childText}
                  >All</Text>
                </TouchableOpacity>
                {cat.children.map((childCat: any) => (
                  <TouchableOpacity
                    key={childCat.id}
                    onPress={() => handleCategoryPress(childCat)}
                    style={[
                      styles.chip,
                      localCategory === childCat.categorySlug ? styles.activeCat : {},
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        localCategory === childCat.categorySlug ? styles.activeCatText : {},
                      ]}
                    >
                      {childCat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {cat.children && cat.children.length > 0 && (
              <View style={styles.line} />
            )}
          </View>
        )
      })}
    </View>
  );
});

export default CategoryName;
