import { Platform } from "react-native";

const sanitizeBase64 = (raw: string): string => {
  return String(raw || "")
    .trim()
    .replace(/^"|"$/g, "")
    .replace(/^data:application\/pdf;base64,/i, "")
    .replace(/\s+/g, "");
};

export const downloadPdfFromBase64 = async (
  rawBase64: string,
  fileName: string,
): Promise<void> => {
  const base64 = sanitizeBase64(rawBase64);
  if (!base64) {
    throw new Error("Empty invoice data received");
  }

  if (Platform.OS === "web") {
    if (typeof window === "undefined" || typeof document === "undefined") {
      throw new Error("Download unavailable in this environment");
    }

    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 10000);
    return;
  }

  const ReactNativeBlobUtil = require("react-native-blob-util").default;
  const tempPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${fileName}`;

  if (await ReactNativeBlobUtil.fs.exists(tempPath)) {
    await ReactNativeBlobUtil.fs.unlink(tempPath);
  }

  await ReactNativeBlobUtil.fs.createFile(tempPath, base64, "base64");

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
    await ReactNativeBlobUtil.fs.writeFile(iosPath, base64, "base64");
    ReactNativeBlobUtil.ios.previewDocument(iosPath);
  }
};
