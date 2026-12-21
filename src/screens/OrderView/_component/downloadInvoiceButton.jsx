import React, { useState } from "react";
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import { useToast } from "react-native-toast-notifications";
import InvoiceIcon from "../../../components/Icons/Invoice/InvoiceIcon";
import ApiService from "../../../services/ApiService";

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
        .then((response) => response.text())
        .then(async (base64Data) => {
          try {
            const fileName = `invoice-order-${id}-id.pdf`;
            const tempPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${fileName}`;

            if (await ReactNativeBlobUtil.fs.exists(tempPath)) {
              await ReactNativeBlobUtil.fs.unlink(tempPath);
            }

            await ReactNativeBlobUtil.fs.createFile(tempPath, base64Data, "base64");

            if (Platform.OS === "android") {
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: "",
                  mimeType: "application/pdf",
                },
                "Download",
                tempPath,
              );
            } else {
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
