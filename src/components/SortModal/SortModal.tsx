import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import styles from ".";

const FilterModal = ({
  isVisible,
  onClose,
  data = [],
  value,
  onChange,
  placeholder,
  clearValue,
}: any) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(320)).current;

  useEffect(() => {
    if (isVisible) {
      setSearchQuery("");
      fadeAnim.setValue(0);
      slideAnim.setValue(320);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 9,
          tension: 75,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, slideAnim]);

  const filteredData = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return list;
    return list.filter((item: any) =>
      String(item?.label ?? "").toLowerCase().includes(trimmed),
    );
  }, [data, searchQuery]);

  const getValue = () => {
    return typeof value === "object" && value !== null ? value?.value : value;
  };

  const currentVal = getValue();
  const hasSelectedValue =
    (currentVal || currentVal === 0) &&
    currentVal !== "all" &&
    currentVal !== "";

  const webNoOutline: any = Platform.select({
    web: { outlineStyle: "none" },
    default: {},
  });

  return (
    <Modal
      animationType="none"
      transparent
      visible={Boolean(isVisible)}
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />

        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.dragHandle} />

          <View style={styles.headerRow}>
            <View style={styles.titleGroup}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {placeholder || "Select Option"}
              </Text>
              <Text style={styles.headerSubtitle}>
                {filteredData.length} {filteredData.length === 1 ? "option" : "options"}
              </Text>
            </View>

            <View style={styles.headerActions}>
              {hasSelectedValue && clearValue ? (
                <TouchableOpacity
                  onPress={() => {
                    clearValue();
                    onClose?.();
                  }}
                  style={styles.clearPillBtn}
                  activeOpacity={0.75}
                >
                  <Text style={styles.clearPillText}>Clear</Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.75}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M18 6 6 18M6 6l12 12"
                    stroke="#475569"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                </Svg>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.searchBox, isSearchFocused && styles.searchBoxFocused]}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Circle
                cx={11}
                cy={11}
                r={7}
                stroke={isSearchFocused ? "#223794" : "#64748B"}
                strokeWidth={2}
              />
              <Path
                d="m20 20-3.5-3.5"
                stroke={isSearchFocused ? "#223794" : "#64748B"}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </Svg>
            <TextInput
              style={[styles.searchInput, webNoOutline]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search options..."
              placeholderTextColor="#94A3B8"
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={styles.searchClearBtn}
                onPress={() => setSearchQuery("")}
                activeOpacity={0.7}
              >
                <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M18 6 6 18M6 6l12 12"
                    stroke="#334155"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                </Svg>
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            data={filteredData}
            keyExtractor={(item: any, index: number) =>
              `${String(item?.value ?? "opt")}-${index}`
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>No matching options</Text>
              </View>
            }
            renderItem={({ item }: any) => {
              const isSelected =
                hasSelectedValue &&
                String(currentVal) === String(item?.value);

              return (
                <TouchableOpacity
                  style={[
                    styles.optionRow,
                    isSelected && styles.optionRowSelected,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    onChange?.(item);
                    onClose?.();
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                    numberOfLines={2}
                  >
                    {item?.label}
                  </Text>
                  {isSelected ? (
                    <View style={styles.checkCircle}>
                      <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
                        <Path
                          d="M20 6 9 17l-5-5"
                          stroke="#FFFFFF"
                          strokeWidth={2.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </Svg>
                    </View>
                  ) : (
                    <View style={styles.uncheckCircle} />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default FilterModal;
