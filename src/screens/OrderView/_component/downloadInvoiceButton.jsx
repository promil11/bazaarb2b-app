import React, { useState } from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  Platform,
  PermissionsAndroid,
} from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import { useToast } from "react-native-toast-notifications"; // Assuming this for the toast style you showed
import ApiService from "../../../services/ApiService";
import InvoiceIcon from "../../../components/Icons/Invoice/InvoiceIcon";

const DownloadInvoiceButton = ({
  invoiceId,
  session,
  lexUserId,
  documentLexId
}) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const requestPermission = async () => {
    if (Platform.OS === "ios") return true;
    if (Platform.OS === "android" && Platform.Version < 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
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

    // Adapted session check for RN
    const token = session?.user?.accessToken

    if (token) {
      const config = { accessToken: token };

      ApiService.get(`/download-pdf/${id}`, {}, config)
        .then((response) => response.text()) // Get base64 string
        .then(async (base64Data) => {
          try {
            const fileName = `invoice-order-${id}-id.pdf`;
            const tempPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${fileName}`;

            // 1. CLEANUP: If file exists in cache, delete it to ensure "Replace"
            if (await ReactNativeBlobUtil.fs.exists(tempPath)) {
              await ReactNativeBlobUtil.fs.unlink(tempPath);
            }

            // 2. SAVE NEW: Write fresh base64 to cache
            await ReactNativeBlobUtil.fs.createFile(tempPath, base64Data, "base64");

            if (Platform.OS === "android") {
              // 3. ANDROID: Move to Public Downloads
              // copyToMediaStore handles the internal "replace" logic if the app owns the file
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: "",
                  mimeType: "application/pdf",
                },
                "Download",
                tempPath
              );
            } else {
              // 4. iOS: Save to Documents and Preview
              const iosPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${fileName}`;
              if (await ReactNativeBlobUtil.fs.exists(iosPath)) {
                await ReactNativeBlobUtil.fs.unlink(iosPath);
              }
              await ReactNativeBlobUtil.fs.writeFile(iosPath, base64Data, "base64");
              ReactNativeBlobUtil.ios.previewDocument(iosPath);
            }

            toast.show("Invoice downloaded and updated", {
              type: "success",
              placement: "bottom",
              duration: 2000,
            });
          } catch (err) {
            toast.show("Failed to save invoice", { type: "danger" });
          } finally {
            setLoading(false);
          }
        })
        .catch((error) => {
          toast.show(error?.message || "Download failed", { type: "danger" });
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
      onPress={() => downloadInvoices(invoiceId)}
      disabled={isDisabled}
      style={[styles.defaultBtn, isDisabled && styles.disabled]}
    >
      {loading || isGenerating ? (
        <>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.text}>
            {isGenerating ? "Generating..." : "Downloading..."}
          </Text>
        </>
      ) : (
        <>
        <InvoiceIcon />
        <Text style={styles.text}>
          Download Lexoffice Invoice - {documentLexId}
        </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  defaultBtn: {
    backgroundColor: "#1f3790",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 120,
    elevation: 3, // shadow for android
    shadowColor: "#000", // shadow for ios
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: "#fff",
    marginLeft: 10
  },
});

export default DownloadInvoiceButton;