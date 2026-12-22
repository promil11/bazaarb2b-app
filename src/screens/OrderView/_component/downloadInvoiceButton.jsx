import React, { useState } from "react";
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { useToast } from "react-native-toast-notifications";
import InvoiceIcon from "../../../components/Icons/Invoice/InvoiceIcon";
import ApiService from "../../../services/ApiService";
import { downloadPdfFromBase64 } from "../../../Util/downloadPdf";

const DownloadInvoiceButton = ({
  invoiceId,
  session,
  lexUserId,
  documentLexId,
}) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const requestPermission = async () => {
    if (Platform.OS === "ios" || Platform.OS === "web") return true;
    if (Platform.OS === "android" && Platform.Version < 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const downloadInvoices = async (id) => {
    const hasPermission = await requestPermission();
    if (!hasPermission) {
      toast.show("Storage permission denied", { type: "danger" });
      return;
    }

    setLoading(true);
    const token = session?.user?.accessToken;

    if (token) {
      const config = { accessToken: token };

      ApiService.get(`/download-pdf/${id}`, {}, config)
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`Failed to fetch invoice (${response.status})`);
          }
          const base64Data = await response.text();
          const fileName = `invoice-order-${id}-id.pdf`;
          await downloadPdfFromBase64(base64Data, fileName);
          toast.show(
            Platform.OS === "web"
              ? "Invoice download started"
              : "Invoice downloaded and updated",
            {
              type: "success",
              placement: "bottom",
              duration: 2000,
            },
          );
        })
        .catch((error) => {
          toast.show(error?.message || "Failed to save invoice", {
            type: "danger",
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
      toast.show("Session expired. Please log in.", { type: "warning" });
    }
  };

  const isGenerating = !documentLexId;
  const isDisabled = loading || isGenerating;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => downloadInvoices(invoiceId)}
      disabled={isDisabled}
      style={[styles.defaultBtn, isDisabled && styles.disabled]}
    >
      {loading || isGenerating ? (
        <>
          <ActivityIndicator color="#223794" size="small" />
          <Text style={styles.text}>
            {isGenerating ? "Generating Invoice..." : "Downloading..."}
          </Text>
        </>
      ) : (
        <>
          <InvoiceIcon />
          <Text style={styles.text} numberOfLines={1}>
            Download Lexoffice Invoice · {documentLexId}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  defaultBtn: {
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    gap: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    color: "#223794",
    fontSize: 13.5,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
});

export default DownloadInvoiceButton;
