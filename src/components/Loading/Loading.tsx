import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { COLOURS } from "../../Util/Color";
import styles from "./index.ts";

const Loading = ({ title }: { title?: string }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLOURS.blue} />
      {title ? (
        <Text
          style={{
            marginTop: 12,
            fontSize: 15,
            fontWeight: "600",
            color: COLOURS.blue,
            fontFamily: "SF Pro Text",
            textAlign: "center",
          }}
        >
          {title}
        </Text>
      ) : null}
    </View>
  );
};

export default Loading;
