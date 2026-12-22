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

const ZXING_CDN_URL =
  "https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js";

let zxingLoadPromise: Promise<any> | null = null;

const loadZXingBrowser = (): Promise<any> => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("No window"));
  }
  if ((window as any).ZXingBrowser?.BrowserMultiFormatReader) {
    return Promise.resolve((window as any).ZXingBrowser);
  }
  if (zxingLoadPromise) return zxingLoadPromise;

  zxingLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      `script[src="${ZXING_CDN_URL}"]`,
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => {
        const lib = (window as any).ZXingBrowser;
        lib?.BrowserMultiFormatReader
          ? resolve(lib)
          : reject(new Error("ZXingBrowser missing after load"));
      });
      existing.addEventListener("error", () => {
        zxingLoadPromise = null;
        reject(new Error("Failed to load ZXingBrowser"));
      });
      return;
    }

    const script = document.createElement("script");
    script.src = ZXING_CDN_URL;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      const lib = (window as any).ZXingBrowser;
      if (lib?.BrowserMultiFormatReader) {
        resolve(lib);
      } else {
        zxingLoadPromise = null;
        reject(new Error("ZXingBrowser global unavailable"));
      }
    };
    script.onerror = () => {
      zxingLoadPromise = null;
      reject(new Error("Failed to load ZXingBrowser script"));
    };
    document.head.appendChild(script);
  });

  return zxingLoadPromise;
};

const WebBarcodeScanner: React.FC<WebBarcodeScannerProps> = ({
  onClose,
  onCodeScanned,
}) => {
  const videoRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);
  const zxingControlsRef = useRef<any>(null);
  const rafRef = useRef<number | null>(null);
  const scannedRef = useRef(false);
  const focusTimerRef = useRef<any>(null);
  const lastInteractionRef = useRef(Date.now());
  const previewLayoutRef = useRef({ width: 1, height: 1 });
  const onCodeScannedRef = useRef(onCodeScanned);
  onCodeScannedRef.current = onCodeScanned;

  const [status, setStatus] = useState<
    "initializing" | "scanning" | "unsupported" | "error"
  >("initializing");
  const [statusMessage, setStatusMessage] = useState("Starting camera...");
  const [manualCode, setManualCode] = useState("");
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [hasHardwareZoom, setHasHardwareZoom] = useState(false);
  const [zoomRange, setZoomRange] = useState({ min: 1, max: 3, step: 0.5 });
  const [zoom, setZoom] = useState(1);
  const [autoZoom, setAutoZoom] = useState(false);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(
    null,
  );

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (focusTimerRef.current) {
      clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      zxingControlsRef.current = null;
    }
    if (trackRef.current) {
      try {
        trackRef.current.stop();
      } catch {
        // Ignore track stop errors
      }
      trackRef.current = null;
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

  const applyZoomValue = useCallback(
    async (nextZoom: number, useHardware = hasHardwareZoom) => {
      const clamped = Math.min(
        zoomRange.max,
        Math.max(zoomRange.min, Number(nextZoom.toFixed(2))),
      );
      setZoom(clamped);
      if (useHardware && trackRef.current) {
        try {
          await trackRef.current.applyConstraints({
            advanced: [{ zoom: clamped } as any],
          });
        } catch {
          // Browser/device rejected zoom constraint; keep visual fallback
        }
      }
    },
    [hasHardwareZoom, zoomRange.max, zoomRange.min],
  );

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
        const videoTrack = stream.getVideoTracks?.()?.[0] || null;
        trackRef.current = videoTrack;

        // Inspect hardware camera capabilities (torch, zoom, focus)
        if (videoTrack && typeof (videoTrack as any).getCapabilities === "function") {
          try {
            const caps = (videoTrack as any).getCapabilities() || {};
            setTorchSupported(Boolean(caps.torch));
            if (caps.zoom && typeof caps.zoom.min === "number" && typeof caps.zoom.max === "number" && caps.zoom.max > caps.zoom.min) {
              const min = caps.zoom.min;
              const max = Math.min(caps.zoom.max, 5);
              const step =
                typeof caps.zoom.step === "number" && caps.zoom.step > 0
                  ? Math.max(caps.zoom.step, 0.25)
                  : 0.5;
              setZoomRange({ min, max, step });
              setHasHardwareZoom(true);
              setAutoZoom(true);
              const initialZoom = Math.min(max, Math.max(min, 1.5));
              setZoom(initialZoom);
              videoTrack
                .applyConstraints({
                  advanced: [{ zoom: initialZoom } as any],
                })
                .catch(() => {});
            }
          } catch {
            // Capabilities unavailable on this browser
          }
        }

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          videoEl.setAttribute("playsinline", "true");
          videoEl.muted = true;
          await videoEl.play().catch(() => {});
        }

        if (!BarcodeDetectorCtor) {
          setStatusMessage("Loading scanner...");
          try {
            const ZXingBrowser = await loadZXingBrowser();
            if (cancelled) return;
            const reader = new ZXingBrowser.BrowserMultiFormatReader();
            const videoNode = videoRef.current;
            if (!videoNode) {
              setStatus("error");
              setStatusMessage(
                "Could not initialize video preview. Enter or scan the EAN below.",
              );
              return;
            }
            const controls = await reader.decodeFromStream(
              stream,
              videoNode,
              (result: any) => {
                if (cancelled || scannedRef.current) return;
                const text = result?.getText?.();
                if (text) {
                  emitCode(String(text));
                }
              },
            );
            if (cancelled) {
              controls?.stop?.();
              return;
            }
            zxingControlsRef.current = controls;
            setStatus("scanning");
            setStatusMessage("Align barcode within the frame");
            return;
          } catch {
            if (cancelled) return;
            setStatus("unsupported");
            setStatusMessage(
              "Could not load live barcode scanner. Enter or scan the EAN below.",
            );
            return;
          }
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

  // Auto-zoom search cycle (mirrors native VisionCamera scanner)
  useEffect(() => {
    if (!autoZoom || status !== "scanning") return;
    const interval = setInterval(() => {
      if (Date.now() - lastInteractionRef.current >= 2500) {
        const low = Math.min(zoomRange.max, Math.max(zoomRange.min, 1.5));
        const high = Math.min(zoomRange.max, Math.max(zoomRange.min, 2.5));
        if (high <= low) return;
        const next = zoom <= (low + high) / 2 ? high : low;
        applyZoomValue(next);
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [autoZoom, status, zoom, zoomRange.max, zoomRange.min, applyZoomValue]);

  const handleToggleTorch = async () => {
    lastInteractionRef.current = Date.now();
    if (!torchSupported || !trackRef.current) return;
    const next = !torchOn;
    try {
      await trackRef.current.applyConstraints({
        advanced: [{ torch: next } as any],
      });
      setTorchOn(next);
    } catch {
      // Ignore if device refuses torch constraint
    }
  };

  const handleZoomOut = () => {
    lastInteractionRef.current = Date.now();
    applyZoomValue(zoom - Math.max(zoomRange.step, 0.5));
  };

  const handleZoomIn = () => {
    lastInteractionRef.current = Date.now();
    applyZoomValue(zoom + Math.max(zoomRange.step, 0.5));
  };

  const handleToggleAutoZoom = () => {
    lastInteractionRef.current = Date.now();
    setAutoZoom((prev) => !prev);
  };

  const handleTapToFocus = async (event: any) => {
    if (status !== "scanning") return;
    lastInteractionRef.current = Date.now();
    const { locationX, locationY } = event?.nativeEvent || {};
    if (typeof locationX === "number" && typeof locationY === "number") {
      setFocusPoint({ x: locationX, y: locationY });
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => setFocusPoint(null), 900);

      const track = trackRef.current;
      if (track && typeof track.applyConstraints === "function") {
        const { width, height } = previewLayoutRef.current;
        const normX = Math.max(0, Math.min(1, locationX / (width || 1)));
        const normY = Math.max(0, Math.min(1, locationY / (height || 1)));
        try {
          await track.applyConstraints({
            advanced: [
              {
                focusMode: "single-shot",
                pointsOfInterest: [{ x: normX, y: normY }],
              } as any,
            ],
          });
        } catch {
          try {
            await track.applyConstraints({
              advanced: [{ focusMode: "continuous" } as any],
            });
          } catch {
            // Focus constraints not supported on this browser/device
          }
        }
      }
    }
  };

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

        <View
          style={styles.previewArea}
          onLayout={(e) => {
            previewLayoutRef.current = {
              width: e.nativeEvent.layout.width || 1,
              height: e.nativeEvent.layout.height || 1,
            };
          }}
          onStartShouldSetResponder={() => status === "scanning"}
          onResponderRelease={handleTapToFocus}
        >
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
                transform: hasHardwareZoom ? undefined : `scale(${zoom})`,
                transition: "transform 0.2s ease",
              },
            })}

          {focusPoint && (
            <View
              pointerEvents="none"
              style={[
                styles.focusRing,
                { left: focusPoint.x - 27, top: focusPoint.y - 27 },
              ]}
            />
          )}

          {status === "initializing" && (
            <View style={styles.centerOverlay}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.hintText}>{statusMessage}</Text>
            </View>
          )}

          {status === "scanning" && (
            <View style={styles.centerOverlay} pointerEvents="none">
              <View style={styles.scanFrame} />
              <Text style={styles.hintPill}>
                {statusMessage} • {zoom.toFixed(1)}x
              </Text>
            </View>
          )}

          {(status === "unsupported" || status === "error") && (
            <View style={styles.noticeCard}>
              <Text style={styles.noticeText}>{statusMessage}</Text>
            </View>
          )}

          {status === "scanning" && (
            <View style={styles.controlsBar}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleZoomOut}
                style={styles.controlPill}
              >
                <Text style={styles.controlPillText}>Zoom -</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleToggleAutoZoom}
                style={[
                  styles.controlPill,
                  autoZoom && styles.controlPillAutoActive,
                ]}
              >
                <Text
                  style={[
                    styles.controlPillText,
                    autoZoom && styles.controlPillTextDark,
                  ]}
                >
                  Auto {autoZoom ? "ON" : "OFF"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleToggleTorch}
                disabled={!torchSupported}
                style={[
                  styles.controlPill,
                  torchOn && styles.controlPillTorchActive,
                  !torchSupported && styles.controlPillDisabled,
                ]}
              >
                <Text
                  style={[
                    styles.controlPillText,
                    torchOn && styles.controlPillTextDark,
                  ]}
                >
                  {!torchSupported ? "No Torch" : torchOn ? "Torch ON" : "Torch"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleZoomIn}
                style={styles.controlPill}
              >
                <Text style={styles.controlPillText}>Zoom +</Text>
              </TouchableOpacity>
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
  focusRing: {
    position: "absolute",
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FACC15",
    backgroundColor: "rgba(250, 204, 21, 0.12)",
    zIndex: 15,
  },
  controlsBar: {
    position: "absolute",
    bottom: 16,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    zIndex: 12,
  },
  controlPill: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 999,
    backgroundColor: "rgba(15, 23, 42, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlPillAutoActive: {
    backgroundColor: "#60A5FA",
    borderColor: "#93C5FD",
  },
  controlPillTorchActive: {
    backgroundColor: "#FACC15",
    borderColor: "#FDE047",
  },
  controlPillDisabled: {
    opacity: 0.45,
  },
  controlPillText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "700",
    fontFamily: "SF Pro Text",
  },
  controlPillTextDark: {
    color: "#0F172A",
  },
});

export default WebBarcodeScanner;
