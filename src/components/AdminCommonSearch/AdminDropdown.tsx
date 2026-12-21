import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import Svg, { Circle, Path } from "react-native-svg";
import { COLOURS } from "../../Util/Color";

type AdminDropdownProps = React.ComponentProps<typeof Dropdown> & {
  style?: any;
  disable?: boolean;
};

const AdminDropdown = ({
  style,
  disable = false,
  searchPlaceholder = "Search...",
  selectedTextStyle,
  placeholderStyle,
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}: AdminDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: isOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [isOpen, rotateAnim]);

  const chevronRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const webNoOutline: any = Platform.select({
    web: { outlineStyle: "none" },
    default: {},
  });

  return (
    <Dropdown
      {...(rest as any)}
      disable={disable}
      searchPlaceholder={searchPlaceholder}
      activeColor="#EEF2FF"
      showsVerticalScrollIndicator={false}
      maxHeight={320}
      selectedTextProps={{ numberOfLines: 1 }}
      style={[
        styles.trigger,
        style,
        isOpen && styles.triggerOpen,
        disable && styles.triggerDisabled,
      ]}
      containerStyle={[styles.menuContainer, containerStyle]}
      itemContainerStyle={styles.itemOuter}
      placeholderStyle={[
        styles.placeholderText,
        disable && styles.disabledText,
        placeholderStyle,
      ]}
      selectedTextStyle={[
        styles.selectedText,
        disable && styles.disabledText,
        selectedTextStyle,
      ]}
      onFocus={() => {
        setIsOpen(true);
        setLocalSearch("");
        onFocus?.();
      }}
      onBlur={() => {
        setIsOpen(false);
        onBlur?.();
      }}
      renderRightIcon={(visible?: boolean) => (
        <View
          style={[
            styles.chevronPill,
            (visible || isOpen) && styles.chevronPillOpen,
            disable && styles.chevronPillDisabled,
          ]}
        >
          <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
            <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <Path
                d="m6 9 6 6 6-6"
                stroke={
                  disable
                    ? "#94A3B8"
                    : visible || isOpen
                      ? COLOURS.blue
                      : "#475569"
                }
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </View>
      )}
      renderInputSearch={(onSearch) => (
        <View style={styles.searchWrap}>
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
            <Circle cx={11} cy={11} r={7} stroke="#64748B" strokeWidth={2} />
            <Path
              d="m20 20-3.5-3.5"
              stroke="#64748B"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
          <TextInput
            value={localSearch}
            onChangeText={(text) => {
              setLocalSearch(text);
              onSearch(text);
            }}
            placeholder={searchPlaceholder}
            placeholderTextColor="#94A3B8"
            style={[styles.searchInput, webNoOutline]}
            autoCorrect={false}
          />
        </View>
      )}
      renderItem={(item: any, selected?: boolean) => {
        const labelKey = (rest as any).labelField || "label";
        const label = item?.[labelKey] ?? "";
        return (
          <View style={[styles.itemRow, selected && styles.itemRowSelected]}>
            <Text
              style={[styles.itemLabel, selected && styles.itemLabelSelected]}
              numberOfLines={2}
            >
              {label}
            </Text>
            {selected ? (
              <View style={styles.checkBadge}>
                <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M20 6 9 17l-5-5"
                    stroke="#FFFFFF"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            ) : null}
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  trigger: {
    height: 48,
    backgroundColor: "#F8FAFC",
    borderColor: "#CBD5E1",
    borderWidth: 1.2,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  triggerOpen: {
    backgroundColor: "#FFFFFF",
    borderColor: COLOURS.blue,
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowColor: COLOURS.blue,
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: "0 0 0 3px rgba(34, 55, 148, 0.12)",
      } as any,
    }),
  },
  triggerDisabled: {
    backgroundColor: "#F1F5F9",
    borderColor: "#E2E8F0",
    opacity: 0.8,
  },
  placeholderText: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },
  selectedText: {
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "600",
    paddingRight: 8,
  },
  disabledText: {
    color: "#64748B",
  },
  chevronPill: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  chevronPillOpen: {
    backgroundColor: "#EEF2FF",
  },
  chevronPillDisabled: {
    backgroundColor: "#E2E8F0",
  },
  menuContainer: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    paddingVertical: 6,
    marginTop: 6,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)",
      } as any,
    }),
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
    marginTop: 4,
    marginBottom: 6,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 13.5,
    color: "#0F172A",
    paddingVertical: 4,
  },
  itemOuter: {
    marginHorizontal: 6,
    marginVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 10,
  },
  itemRowSelected: {
    backgroundColor: "#EEF2FF",
  },
  itemLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "600",
    color: "#334155",
  },
  itemLabelSelected: {
    color: COLOURS.blue,
    fontWeight: "700",
  },
  checkBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLOURS.blue,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AdminDropdown;
