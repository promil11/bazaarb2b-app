import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { COLOURS } from "../../Util/Color";

interface AdminLoadingProps {
  title?: string;
}

const AdminLoading: React.FC<AdminLoadingProps> = ({ title }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLOURS.blue} />
      {title ? <Text style={styles.loadingText}>{title}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: "600",
    color: COLOURS.blue,
    fontFamily: "SF Pro Text",
    textAlign: "center",
  },
});

export default AdminLoading;
