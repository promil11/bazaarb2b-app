const barcodes = require("jsbarcode/src/barcodes");

const drawRect = (x: number, y: number, width: number, height: number) => {
  return `M${x},${y}h${width}v${height}h-${width}z`;
};

const buildPathFromBinary = (binary: string, barWidth: number, height: number) => {
  const rects: string[] = [];
  let currentRun = 0;
  let x = 0;

  for (let i = 0; i < binary.length; i++) {
    x = i * barWidth;
    if (binary[i] === "1") {
      currentRun++;
    } else if (currentRun > 0) {
      rects.push(drawRect(x - barWidth * currentRun, 0, barWidth * currentRun, height));
      currentRun = 0;
    }
  }

  if (currentRun > 0) {
    rects.push(drawRect(x - barWidth * (currentRun - 1), 0, barWidth * currentRun, height));
  }

  return rects.join(" ");
};

const toBase64 = (value: string) => {
  if (typeof btoa === "function") {
    return btoa(value);
  }

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  let i = 0;

  while (i < value.length) {
    const c1 = value.charCodeAt(i++);
    const c2 = value.charCodeAt(i++);
    const c3 = value.charCodeAt(i++);

    const e1 = c1 >> 2;
    const e2 = ((c1 & 3) << 4) | ((c2 || 0) >> 4);
    const e3 = Number.isNaN(c2) ? 64 : (((c2 & 15) << 2) | ((c3 || 0) >> 6));
    const e4 = Number.isNaN(c3) ? 64 : (c3 & 63);

    output += chars.charAt(e1);
    output += chars.charAt(e2);
    output += e3 === 64 ? "=" : chars.charAt(e3);
    output += e4 === 64 ? "=" : chars.charAt(e4);
  }

  return output;
};

// export const generateCode128SvgDataUri = (
//   rawValue: string | number | null | undefined,
//   width = 1.2,
//   height = 50,
// ) => {
//   const value = String(rawValue ?? "").trim();
//   if (!value) {
//     return "";
//   }

//   try {
//     const barcodeRegistry = (barcodes as any)?.default ?? (barcodes as any);
//     const Encoder = barcodeRegistry?.CODE128;
//     if (!Encoder) {
//       return "";
//     }

//     const encoder = new Encoder(value, {
//       width,
//       format: "CODE128",
//       height,
//       lineColor: "#000000",
//       background: "#ffffff",
//       flat: true,
//     });

//     if (!encoder.valid()) {
//       return "";
//     }

//     const encoded = encoder.encode();
//     const binary = encoded?.data;
//     if (!binary || typeof binary !== "string") {
//       return "";
//     }

//     const barcodeWidth = binary.length * width;
//     const pathData = buildPathFromBinary(binary, width, height);
//     const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${barcodeWidth}" height="${height}" viewBox="0 0 ${barcodeWidth} ${height}"><path d="${pathData}" fill="#000000"/></svg>`;

//     const svgBase64 = toBase64(svg);
//     return `data:image/svg+xml;base64,${svgBase64}`;
//   } catch (error) {
//     return "";
//   }
// };


export const generateCode128SvgDataUri = (
  rawValue: string | number | null | undefined,
  width = 1.2,
  height = 50,
) => {
  try {
    const value = String(rawValue ?? "").trim();

    const barcodeRegistry = barcodes?.default ?? barcodes;

    const Encoder =
      barcodeRegistry?.CODE128 ||
      barcodeRegistry?.code128;

    if (!Encoder) {
      return "";
    }

    const encoder = new Encoder(value, {
      width,
      height,
    });


    if (!encoder.valid()) {
      return "";
    }

    const encoded = encoder.encode();


    const binary = encoded?.data || encoded?.[0]?.data;


    if (!binary) {
      return "";
    }

    return "WORKING";
  } catch (e) {
    console.log("ERROR:", e);
    return "";
  }
};