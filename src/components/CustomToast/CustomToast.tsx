import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { windowWidth } from "../../constants/common.constants";

interface CustomToastProps {
  toast: {
    message: string | React.ReactNode;
    type?: string;
  };
}

export const CustomToast: React.FC<CustomToastProps> = ({ toast }) => {
  let badgeText = "i";
  let badgeColor = "#223794"; // Brand blue
  const toastType = toast.type || "normal";

  if (toastType === "success") {
    badgeText = "✓";
    badgeColor = "#10B981"; // Emerald green
  } else if (toastType === "danger") {
    badgeText = "✕";
    badgeColor = "#EF4444"; // Red
  } else if (toastType === "warning") {
    badgeText = "⚠";
    badgeColor = "#F59E0B"; // Amber
  } else {
    badgeText = "i";
    badgeColor = "#223794"; // Brand blue
  }

  return (
    <View style={[styles.toastContainer, { borderLeftColor: badgeColor }]}>
      {/* Icon Badge */}
      <View style={[styles.toastBadge, { backgroundColor: badgeColor + "15" }]}>
        <Text style={[styles.toastBadgeText, { color: badgeColor }]}>{badgeText}</Text>
      </View>

      {/* Message Text */}
      <Text style={styles.toastText} numberOfLines={4}>
        {toast.message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B", // Sleek dark slate background
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    width: windowWidth * 0.9,
    maxWidth: 400,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    borderLeftWidth: 4,
  },
  toastBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  toastBadgeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  toastText: {
    color: "#F8FAFC", // Slate-50 high contrast text
    fontSize: 14,
    fontWeight: "500",
    fontFamily: "System",
    flex: 1,
    lineHeight: 18,
  },
});
