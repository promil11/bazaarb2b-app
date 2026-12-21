import { Platform } from "react-native";

const wrapHtmlDocument = (html: string): string => {
  if (/<!doctype\s+html/i.test(html) || /<html[\s>]/i.test(html)) {
    return html;
  }
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
${html}
</html>`;
};

const printHtmlOnWeb = (html: string): Promise<void> => {
  return new Promise((resolve) => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      resolve();
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 300);
      resolve();
    };

    document.body.appendChild(iframe);

    const frameWindow = iframe.contentWindow;
    const frameDoc = frameWindow?.document;
    if (!frameWindow || !frameDoc) {
      cleanup();
      return;
    }

    const fullHtml = wrapHtmlDocument(html);
    frameDoc.open();
    frameDoc.write(fullHtml);
    frameDoc.close();

    const triggerPrint = () => {
      try {
        frameWindow.onafterprint = cleanup;
        frameWindow.focus();
        frameWindow.print();
      } catch {
        // Ignore browser print errors and clean up
      } finally {
        // Fallback cleanup in case onafterprint doesn't fire
        setTimeout(cleanup, 1500);
      }
    };

    const images = Array.from(frameDoc.images || []);
    if (images.length === 0) {
      setTimeout(triggerPrint, 120);
      return;
    }

    let settled = 0;
    let printed = false;
    const runOnce = () => {
      if (printed) return;
      printed = true;
      triggerPrint();
    };

    const checkAll = () => {
      settled += 1;
      if (settled >= images.length) {
        setTimeout(runOnce, 80);
      }
    };

    images.forEach((img) => {
      if (img.complete) {
        checkAll();
      } else {
        img.addEventListener("load", checkAll, { once: true });
        img.addEventListener("error", checkAll, { once: true });
      }
    });

    // Safety timeout in case an external image hangs
    setTimeout(runOnce, 1800);
  });
};

export const printHtmlDocument = async (html: string): Promise<void> => {
  if (Platform.OS === "web") {
    await printHtmlOnWeb(html);
    return;
  }
  const RNPrint = require("react-native-print").default;
  await RNPrint.print({ html });
};
