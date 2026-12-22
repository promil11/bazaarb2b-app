import React, { useState } from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  Platform,
  PermissionsAndroid,
} from "react-native";
import ApiService from "../../../../services/ApiService";
import { useToast } from "react-native-toast-notifications";
import InvoiceIcon from "../../../../components/Icons/Invoice/InvoiceIcon";
import { downloadPdfFromBase64 } from "../../../../Util/downloadPdf";

const DownloadInvoiceButton = ({
  invoiceId,
  session,
  lexUserId,
  documentLexId
}) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const requestStoragePermission = async () => {
    if (Platform.OS === 'ios' || Platform.OS === 'web') return true;

    // For Android 10 and below, we need write permission.
    // For Android 11+, MediaCollection handles this, but it's safer to check.
    if (Platform.OS === 'android' && Platform.Version < 33) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  const downloadInvoices = async (invoiceId) => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      toast.show(`Storage permission denied`, {
        type: 'error',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
      return;
    }

    setLoading(true);

    if (session && session?.user?.accessToken) {
      const config = { accessToken: session?.user?.accessToken };

      ApiService.get(`/download-pdf/${invoiceId}`, {}, config)
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`Failed to fetch invoice (${response.status})`);
          }
          const base64Data = await response.text();
          const fileName = `invoice-order-${invoiceId}.pdf`;
          await downloadPdfFromBase64(base64Data, fileName);
          toast.show(
            Platform.OS === "web"
              ? "Invoice download started"
              : "Invoice updated and saved",
            {
              type: "success",
              placement: "bottom",
              duration: 2000,
            },
          );
        })
        .catch((error) => {
          toast.show(`${error?.message || "Failed to save invoice"}`, {
            type: "error",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  };

  const isGenerating = !documentLexId;
  const isDisabled = loading || isGenerating;

  return (
    <TouchableOpacity
      onPress={() => downloadInvoices(invoiceId)}
      disabled={isDisabled}
      style={[styles.button, isDisabled && styles.disabled]}
    >
      {loading || isGenerating ? (
        <>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.loadingText}>
            {isGenerating ? "Generating..." : "Downloading..."}
          </Text>
        </>
      ) : (
        <>
          <InvoiceIcon />
          <Text style={styles.text}>
            Download Invoice - {documentLexId}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

// ... Styles stay the same as your current code
const styles = StyleSheet.create({
  button: {
    backgroundColor: "#1f3790",
    paddingVertical: 8,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginRight: 10,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "SF Pro Text",
  },
  loadingText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 13,
    fontFamily: "SF Pro Text",
  },
});

export default DownloadInvoiceButton;