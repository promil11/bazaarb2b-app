import Barcode from '@kichiyaki/react-native-barcode-generator';
import React from "react";
import { StyleSheet, View } from "react-native";
interface BarcodeProps {
  value: string;
  width?: number;
  height?: number;
  format?: string, 
  displayValue?: boolean;
  lineColor?: string
}

// CODE128 only supports printable ASCII (0x20–0x7E).
// Strip anything outside that range so the library never fails on arbitrary strings.
const toCode128Safe = (str: string): string => {
  const sanitized = String(str ?? '').replace(/[^\x20-\x7E]/g, '');
  return sanitized || '0';
};

const BarcodeComponent: React.FC<BarcodeProps> = ({
  value = "barcode-example",
  width = 2,
  height = 50,
  displayValue = false,
}) => {
  const safeValue = toCode128Safe(value);
  return (
    <View style={styles.container}>
       <Barcode
        value={safeValue}
        format="CODE128"
        height={height}
        width={1.5}
        lineColor="#000"
        text={safeValue}
        background="#f8f8f8"
        // @ts-ignore
        displayValue={displayValue || false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    alignItems: "center",
  },
});

export default BarcodeComponent;
