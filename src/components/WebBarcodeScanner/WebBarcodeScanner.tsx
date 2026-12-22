import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

interface WebBarcodeScannerProps {
  onClose: () => void;
  onCodeScanned: (codes: Array<{ value: string }>) => void;
}

const SUPPORTED_FORMATS = [
  "ean_13",
  "ean_8",
  "code_128",
  "code_39",
  "upc_a",
  "upc_e",
  "qr_code",
];

const WebBarcodeScanner: React.FC<WebBarcodeScannerProps> = ({
  onClose,
  onCodeScanned,
}) => {
  const videoRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scannedRef = useRef(false);
  const onCodeScannedRef = useRef(onCodeScanned);
  onCodeScannedRef.current = onCodeScanned;

  const [status, setStatus] = useState<
    "initializing" | "scanning" | "unsupported" | "error"
  >("initializing");
  const [statusMessage, setStatusMessage] = useState("Starting camera...");
  const [manualCode, setManualCode] = useState("");

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      streamRef.current = null;
    }
  }, []);

  const emitCode = useCallback(
    (rawValue: string) => {
      const cleaned = rawValue.trim();
      if (!cleaned || scannedRef.current) return;
      scannedRef.current = true;
      stopCamera();
      onCodeScannedRef.current([{ value: cleaned }]);
    },
    [stopCamera],
  );

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") {
      return;
    }

    let cancelled = false;

    const start = async () => {
      const BarcodeDetectorCtor = (window as any).BarcodeDetector;
      if (!navigator?.mediaDevices?.getUserMedia) {
        setStatus("error");
        setStatusMessage(
          "Camera access is unavailable in this browser. Enter or scan a barcode below.",
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          videoEl.setAttribute("playsinline", "true");
          videoEl.muted = true;
          await videoEl.play().catch(() => {});
        }

        if (!BarcodeDetectorCtor) {
          setStatus("unsupported");
          setStatusMessage(
            "Live barcode detection is not supported in this browser (e.g. Safari/Firefox). Enter or scan the EAN below.",
          );
          return;
        }

        let formats = SUPPORTED_FORMATS;
        if (typeof BarcodeDetectorCtor.getSupportedFormats === "function") {
          try {
            const supported: string[] =
              await BarcodeDetectorCtor.getSupportedFormats();
            const filtered = SUPPORTED_FORMATS.filter((f) =>
              supported.includes(f),
            );
            if (filtered.length > 0) {
              formats = filtered;
            }
          } catch {
            // Fall back to default formats list
          }
        }

        const detector = new BarcodeDetectorCtor({ formats });
        setStatus("scanning");
        setStatusMessage("Align barcode within the frame");

        const scanLoop = async () => {
          if (cancelled || scannedRef.current) return;
          const el = videoRef.current;
          if (el && el.readyState >= 2) {
            try {
              const codes = await detector.detect(el);
              if (codes?.length > 0 && codes[0]?.rawValue) {
                emitCode(String(codes[0].rawValue));
                return;
              }
            } catch {
              // Ignore transient frame detection errors
            }
          }
          rafRef.current = requestAnimationFrame(scanLoop);
        };

        rafRef.current = requestAnimationFrame(scanLoop);
      } catch (err: any) {
        if (cancelled) return;
        const denied =
          err?.name === "NotAllowedError" ||
          err?.name === "PermissionDeniedError";
        setStatus("error");
        setStatusMessage(
          denied
            ? "Camera permission denied. Allow camera access or enter the barcode below."
            : "Could not access camera. Enter or scan the barcode below.",
        );
      }
    };

    start();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [emitCode, stopCamera]);

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const handleManualSubmit = () => {
    if (manualCode.trim()) {
      emitCode(manualCode);
    }
  };

  return (
    <Modal
      visible={true}
      animationType="fade"
      transparent={false}
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        <View style={styles.topBar}>
          <Text style={styles.topTitle}>Scan Barcode</Text>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeBtn}
            activeOpacity={0.8}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M18 6 6 18M6 6l12 12"
                stroke="#FFFFFF"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </Svg>
          </TouchableOpacity>
        </View>

        <View style={styles.previewArea}>
          {Platform.OS === "web" &&
            status !== "error" &&
            React.createElement("video", {
              ref: videoRef,
              autoPlay: true,
              playsInline: true,
              muted: true,
              style: {
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              },
            })}

          {status === "initializing" && (
            <View style={styles.centerOverlay}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.hintText}>{statusMessage}</Text>
            </View>
          )}

          {status === "scanning" && (
            <View style={styles.centerOverlay} pointerEvents="none">
              <View style={styles.scanFrame} />
              <Text style={styles.hintPill}>{statusMessage}</Text>
            </View>
          )}

          {(status === "unsupported" || status === "error") && (
            <View style={styles.noticeCard}>
              <Text style={styles.noticeText}>{statusMessage}</Text>
            </View>
          )}
        </View>

        <View style={styles.manualBar}>
          <Text style={styles.manualLabel}>Enter or scan EAN / Barcode</Text>
          <View style={styles.manualRow}>
            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              onSubmitEditing={handleManualSubmit}
              placeholder="e.g. 5011308307055"
              placeholderTextColor="#94A3B8"
              style={styles.manualInput}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus={status === "unsupported" || status === "error"}
            />
            <TouchableOpacity
              onPress={handleManualSubmit}
              disabled={!manualCode.trim()}
              activeOpacity={0.85}
              style={[
                styles.applyBtn,
                !manualCode.trim() && styles.applyBtnDisabled,
              ]}
            >
              <Text style={styles.applyBtnText}>Use Code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: "rgba(15, 23, 42, 0.92)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.12)",
    zIndex: 10,
  },
  topTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  previewArea: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#020617",
  },
  centerOverlay: {
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  scanFrame: {
    width: 260,
    height: 150,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: "#60A5FA",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
  },
  hintText: {
    color: "#E2E8F0",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    fontFamily: "SF Pro Text",
  },
  hintPill: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    overflow: "hidden",
    fontFamily: "SF Pro Text",
  },
  noticeCard: {
    marginHorizontal: 24,
    maxWidth: 400,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 16,
    padding: 18,
  },
  noticeText: {
    color: "#E2E8F0",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    fontWeight: "500",
    fontFamily: "SF Pro Text",
  },
  manualBar: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 22,
    gap: 10,
  },
  manualLabel: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
  manualRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  manualInput: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#0F172A",
    fontFamily: "SF Pro Text",
  },
  applyBtn: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "#223794",
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtnDisabled: {
    opacity: 0.45,
  },
  applyBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
});

export default WebBarcodeScanner;
