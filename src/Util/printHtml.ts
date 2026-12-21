import { Platform } from "react-native";

const PRINT_ROOT_ID = "__bazaar_print_root";
const PRINT_STYLE_ID = "__bazaar_print_style";

const splitHtmlAndStyles = (rawHtml: string): { styles: string; body: string } => {
  const styles: string[] = [];
  const withoutStyles = rawHtml.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    styles.push(css);
    return "";
  });

  const bodyMatch = withoutStyles.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const body = (bodyMatch ? bodyMatch[1] : withoutStyles)
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<\/?(html|head|body)[^>]*>/gi, "")
    .trim();

  return {
    styles: styles.join("\n"),
    body,
  };
};

const cleanupPrintNodes = () => {
  const existingRoot = document.getElementById(PRINT_ROOT_ID);
  if (existingRoot?.parentNode) {
    existingRoot.parentNode.removeChild(existingRoot);
  }
  const existingStyle = document.getElementById(PRINT_STYLE_ID);
  if (existingStyle?.parentNode) {
    existingStyle.parentNode.removeChild(existingStyle);
  }
};

const waitForImages = (container: HTMLElement): Promise<void> => {
  const images = Array.from(container.querySelectorAll("img"));
  if (images.length === 0) {
    return new Promise((resolve) => setTimeout(resolve, 100));
  }

  return new Promise((resolve) => {
    let settled = 0;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(resolve, 80);
    };

    const onOne = () => {
      settled += 1;
      if (settled >= images.length) finish();
    };

    images.forEach((img) => {
      if (img.complete) {
        onOne();
      } else {
        img.addEventListener("load", onOne, { once: true });
        img.addEventListener("error", onOne, { once: true });
      }
    });

    // Safety timeout if an external image hangs
    setTimeout(finish, 1800);
  });
};

const printHtmlOnWeb = async (html: string): Promise<void> => {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  cleanupPrintNodes();

  const { styles, body } = splitHtmlAndStyles(html);

  const styleEl = document.createElement("style");
  styleEl.id = PRINT_STYLE_ID;
  styleEl.textContent = `
@media screen {
  #${PRINT_ROOT_ID} {
    display: none !important;
  }
}
@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #FFFFFF !important;
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
  }
  body > *:not(#${PRINT_ROOT_ID}) {
    display: none !important;
  }
  #${PRINT_ROOT_ID} {
    display: block !important;
    position: static !important;
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    background: #FFFFFF !important;
  }
  ${styles}
}
`;
  document.head.appendChild(styleEl);

  const rootEl = document.createElement("div");
  rootEl.id = PRINT_ROOT_ID;
  rootEl.innerHTML = body;
  document.body.appendChild(rootEl);

  await waitForImages(rootEl);

  const handleAfterPrint = () => {
    window.removeEventListener("afterprint", handleAfterPrint);
    setTimeout(cleanupPrintNodes, 300);
  };
  window.addEventListener("afterprint", handleAfterPrint);

  try {
    window.print();
  } catch {
    cleanupPrintNodes();
  }
};

export const printHtmlDocument = async (html: string): Promise<void> => {
  if (Platform.OS === "web") {
    await printHtmlOnWeb(html);
    return;
  }
  const RNPrint = require("react-native-print").default;
  await RNPrint.print({ html });
};
