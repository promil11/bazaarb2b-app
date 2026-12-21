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
import ApiService from "../../../../services/ApiService";
import { useToast } from "react-native-toast-notifications";
import InvoiceIcon from "../../../../components/Icons/Invoice/InvoiceIcon";

const DownloadInvoiceButton = ({
  invoiceId,
  session,
  lexUserId,
  documentLexId
}) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const requestStoragePermission = async () => {
    if (Platform.OS === 'ios') return true;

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
        .then((response) => response.text())
        .then(async (base64Data) => {
          try {
            const fileName = `invoice-order-${invoiceId}.pdf`;
            const tempPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${fileName}`;

            // 1. Always clear the temporary cache first to ensure fresh data
            if (await ReactNativeBlobUtil.fs.exists(tempPath)) {
              await ReactNativeBlobUtil.fs.unlink(tempPath);
            }

            // 2. Create the new temporary file
            await ReactNativeBlobUtil.fs.createFile(tempPath, base64Data, 'base64');
            if (Platform.OS === 'android') {
              // 📌 Use MediaCollection for Public Downloads folder
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: '', // Root of Downloads
                  mimeType: 'application/pdf',
                },
                'Download', // Collection type
                // Use a temporary file to "bridge" to the MediaStore
                tempPath
              );
            } else {
              // iOS Logic: Save to Document Directory
              const iosPath = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${fileName}`;
              if (await ReactNativeBlobUtil.fs.exists(iosPath)) {
                await ReactNativeBlobUtil.fs.unlink(iosPath);
              }
              await ReactNativeBlobUtil.fs.writeFile(iosPath, base64Data, 'base64');
              ReactNativeBlobUtil.ios.previewDocument(iosPath);
            }

            toast.show(`Invoice updated and saved`, {
              type: 'success',
              placement: "bottom",
              duration: 2000,
            });
          } catch (err) {
            toast.show(`Already Downloaded`, {
              type: 'error',
              placement: "bottom",
              duration: 2000,
              animationType: "zoom-in",
            });
          } finally {
            setLoading(false);
          }
        })
        .catch((error) => {
          toast.show(`${error.message}`, {
            type: 'error',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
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