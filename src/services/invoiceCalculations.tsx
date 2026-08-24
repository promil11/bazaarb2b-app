const SHIPPING_LINE_NAME = "Versandgebühr";
const PFAND_LINE_NAME = "Pfand (Deposit)";
const PFAND_VAT_RATE = 19;
const KASTENPFAND_LINE_NAME = "Kastenpfand (Deposit)";
const KASTENPFAND_VAT_RATE = 19;

const toNumber = (value: any) => {
  const normalized = Number.parseFloat(value);
  return Number.isFinite(normalized) ? normalized : 0;
};

export const isAuxiliaryInvoiceLineItem = (lineItem: any) => {
  const name = String(lineItem?.name || "").trim();
  return (
    name === SHIPPING_LINE_NAME ||
    name === PFAND_LINE_NAME ||
    name === KASTENPFAND_LINE_NAME
  );
};

const isShippingLineItem = (lineItem: any) => {
  const name = String(lineItem?.name || "").trim();
  return name === SHIPPING_LINE_NAME;
};

const isPfandLineItem = (lineItem: any) => {
  const name = String(lineItem?.name || "").trim();
  return name === PFAND_LINE_NAME;
};

const isKastenpfandLineItem = (lineItem: any) => {
  const name = String(lineItem?.name || "").trim();
  return name === KASTENPFAND_LINE_NAME;
};

export const getInvoiceLineTotals = (lineItem: any) => {
  const quantity = toNumber(lineItem?.quantity) || 0;
  const unitNetAmount = toNumber(lineItem?.unitPrice?.netAmount);
  const taxRatePercentage = toNumber(lineItem?.unitPrice?.taxRatePercentage);
  const discountPercentage = toNumber(lineItem?.discountPercentage);
  // Keep invoice math at full precision here; format only at display time.
  const originalLineNetAmount = unitNetAmount * quantity;
  const unitDiscountAmount = (unitNetAmount * discountPercentage) / 100;
  const discountedUnitNetAmount = Math.max(unitNetAmount - unitDiscountAmount, 0);
  const lineDiscountAmount = unitDiscountAmount * quantity;
  const lineNetAmount = discountedUnitNetAmount * quantity;
  const lineTaxAmount = (lineNetAmount * taxRatePercentage) / 100;
  const lineGrossAmount = lineNetAmount + lineTaxAmount;
  const discountedUnitGrossAmount = discountedUnitNetAmount + (discountedUnitNetAmount * taxRatePercentage) / 100;

  return {
    quantity,
    unitNetAmount,
    taxRatePercentage,
    discountPercentage,
    originalLineNetAmount,
    unitDiscountAmount,
    discountedUnitNetAmount,
    discountedUnitGrossAmount,
    lineDiscountAmount,
    lineNetAmount,
    lineTaxAmount,
    lineGrossAmount,
  };
};

export const getInvoiceSummary = (invoice: any) => {
  const allLineItems = Array.isArray(invoice?.lineItems) ? invoice.lineItems : [];
  const rawCountry = String(
    invoice?.address?.billingAddress?.country ||
    invoice?.address?.countryCode ||
    ""
  ).trim().toUpperCase();
  const showVatColumns = rawCountry === "DE" || rawCountry === "GERMANY";
  const parsedLineItems = allLineItems.map((lineItem: any) => ({
    product: lineItem,
    ...getInvoiceLineTotals({
      ...lineItem,
      unitPrice: {
        ...lineItem?.unitPrice,
        taxRatePercentage: showVatColumns
          ? lineItem?.unitPrice?.taxRatePercentage
          : 0,
      },
    }),
  }));

  const visibleLineItems = parsedLineItems.filter(
    (lineItem: any) => !isAuxiliaryInvoiceLineItem(lineItem.product),
  );
  const shippingLineItems = parsedLineItems.filter((lineItem: any) =>
    isShippingLineItem(lineItem.product),
  );
  const pfandLineItems = parsedLineItems.filter((lineItem: any) =>
    isPfandLineItem(lineItem.product),
  );
  const kastenpfandLineItems = parsedLineItems.filter((lineItem: any) =>
    isKastenpfandLineItem(lineItem.product),
  );

  const subtotalBeforeDiscount = visibleLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.originalLineNetAmount,
    0,
  );
  const percentageDiscountAmount = visibleLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineDiscountAmount,
    0,
  );
  const fallbackCouponDiscount = toNumber(invoice?.coupon?.couponDiscount);
  const couponEligibleSubtotal = visibleLineItems.reduce(
    (sum: any, lineItem: any) =>
      lineItem.product?.excludeFromCoupon
        ? sum
        : sum + lineItem.originalLineNetAmount,
    0,
  );

  const isAmtCoupon =
    invoice?.coupon?.discountType === "amt" ||
    (fallbackCouponDiscount > 0 && !invoice?.coupon?.discountType);
  const amountDiscountTotal = isAmtCoupon
    ? Math.min(
      fallbackCouponDiscount || toNumber(invoice?.coupon?.discountValue),
      couponEligibleSubtotal,
    )
    : 0;
  const effectiveDiscountAmount =
    amountDiscountTotal > 0 ? amountDiscountTotal : percentageDiscountAmount;
  const adjustedVisibleLineItems = visibleLineItems.map((lineItem: any) => {
    const proportionalDiscountAmount =
      amountDiscountTotal > 0 && couponEligibleSubtotal > 0 && !lineItem.product?.excludeFromCoupon
        ? (lineItem.originalLineNetAmount / couponEligibleSubtotal) *
        amountDiscountTotal
        : 0;
    const lineDiscountAmount =
      lineItem.lineDiscountAmount + proportionalDiscountAmount;
    const lineNetAmount = Math.max(
      lineItem.originalLineNetAmount - lineDiscountAmount,
      0,
    );
    const lineTaxAmount = (lineNetAmount * lineItem.taxRatePercentage) / 100;
    const lineGrossAmount = lineNetAmount + lineTaxAmount;
    const discountedUnitNetAmount =
      lineItem.quantity > 0 ? lineNetAmount / lineItem.quantity : 0;
    const discountedUnitGrossAmount =
      lineItem.quantity > 0 ? lineGrossAmount / lineItem.quantity : 0;

    return {
      ...lineItem,
      lineDiscountAmount,
      discountedUnitNetAmount,
      discountedUnitGrossAmount,
      lineNetAmount,
      lineTaxAmount,
      lineGrossAmount,
    };
  });
  const subtotalNetAfterDiscount = adjustedVisibleLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineNetAmount,
    0,
  );
  const productTaxAmount = adjustedVisibleLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineTaxAmount,
    0,
  );
  const shippingNetAmountFromLines = shippingLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineNetAmount,
    0,
  );
  const shippingTaxAmount = shippingLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineTaxAmount,
    0,
  );
  const shippingAmount =
    shippingNetAmountFromLines > 0
      ? shippingNetAmountFromLines
      : toNumber(invoice?.totalPrice?.shippingFee);
  const pfandNetAmountFromLines = pfandLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineNetAmount,
    0,
  );
  const pfandTaxAmountFromLines = pfandLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineTaxAmount,
    0,
  );
  const dynamicPfandCalculations = adjustedVisibleLineItems.reduce(
    (acc: any, lineItem: any) => {
      const details = lineItem.product?.details
        ? typeof lineItem.product.details === "string"
          ? (() => {
              try {
                return JSON.parse(lineItem.product.details);
              } catch {
                return null;
              }
            })()
          : lineItem.product.details
        : null;
      const isPfandApplicable =
        details &&
        (details.pfand !== undefined && details.pfand !== null
          ? Number(details.pfand) > 0
          : (details.cent === 0.25 || details.cent === "0.25" || (Number(details.cent) > 0 && details.cent !== 1 && details.cent !== "1")));
      if (!isPfandApplicable) return acc;

      const itemPfand = Number(
        details?.pfand !== undefined && details?.pfand !== null
          ? details.pfand
          : (lineItem.product?.product?.pfand || 0.25)
      );
      const unitCount = Number(details?.unitCount || lineItem.product?.product?.unitCount || 0);
      const quantity = toNumber(lineItem.quantity);
      const netAmount = itemPfand * unitCount * quantity;

      const vatRate = Number(details?.vatOnPfand || lineItem.product?.product?.vatOnPfand || 19);
      const taxAmount = showVatColumns ? (netAmount * vatRate) / 100 : 0;

      return {
        netAmount: acc.netAmount + netAmount,
        taxAmount: acc.taxAmount + taxAmount,
      };
    },
    { netAmount: 0, taxAmount: 0 }
  );

  const kastenpfandNetAmountFromLines = kastenpfandLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineNetAmount,
    0,
  );
  const kastenpfandTaxAmountFromLines = kastenpfandLineItems.reduce(
    (sum: any, lineItem: any) => sum + lineItem.lineTaxAmount,
    0,
  );
  const dynamicKastenpfandCalculations = adjustedVisibleLineItems.reduce(
    (acc: any, lineItem: any) => {
      const details = lineItem.product?.details
        ? typeof lineItem.product.details === "string"
          ? (() => {
              try {
                return JSON.parse(lineItem.product.details);
              } catch {
                return null;
              }
            })()
          : lineItem.product.details
        : null;
      const isKastenpfandApplicable =
        details &&
        (details.isKastenpfandEnabled === true || details.isKastenpfandEnabled === 1) &&
        Number(details.kastenpfand) > 0;
      if (!isKastenpfandApplicable) return acc;

      const itemKastenpfand = Number(details.kastenpfand);
      const quantity = toNumber(lineItem.quantity);
      const netAmount = itemKastenpfand * quantity;

      const vatRate = Number(
        details?.vatOnKastenpfand ||
          lineItem.product?.product?.vatOnKastenpfand ||
          KASTENPFAND_VAT_RATE
      );
      const taxAmount = showVatColumns ? (netAmount * vatRate) / 100 : 0;

      return {
        netAmount: acc.netAmount + netAmount,
        taxAmount: acc.taxAmount + taxAmount,
      };
    },
    { netAmount: 0, taxAmount: 0 }
  );

  const fallbackKastenpfandNetAmount = toNumber(invoice?.kastenpfand?.totalAmount);
  const fallbackKastenpfandTaxRatePercentage =
    fallbackKastenpfandNetAmount > 0 && showVatColumns
      ? toNumber(invoice?.kastenpfand?.taxRatePercentage) || KASTENPFAND_VAT_RATE
      : 0;
  const fallbackKastenpfandTaxAmount =
    (fallbackKastenpfandNetAmount * fallbackKastenpfandTaxRatePercentage) / 100;
  const kastenpfandNetAmount =
    kastenpfandNetAmountFromLines > 0
      ? kastenpfandNetAmountFromLines
      : fallbackKastenpfandNetAmount > 0
        ? fallbackKastenpfandNetAmount
        : dynamicKastenpfandCalculations.netAmount;
  const kastenpfandTaxAmount =
    kastenpfandTaxAmountFromLines > 0
      ? kastenpfandTaxAmountFromLines
      : fallbackKastenpfandNetAmount > 0
        ? fallbackKastenpfandTaxAmount
        : dynamicKastenpfandCalculations.taxAmount;
  const kastenpfandTaxRatePercentage =
    kastenpfandNetAmount > 0 && showVatColumns
      ? (kastenpfandTaxAmount / kastenpfandNetAmount) * 100
      : 0;
  const kastenpfandAmount = kastenpfandNetAmount + kastenpfandTaxAmount;

  const fallbackPfandNetAmount = toNumber(invoice?.pfand?.totalAmount);
  const fallbackPfandTaxRatePercentage =
    fallbackPfandNetAmount > 0 && showVatColumns
      ? toNumber(invoice?.pfand?.taxRatePercentage) || PFAND_VAT_RATE
      : 0;
  const fallbackPfandTaxAmount =
    (fallbackPfandNetAmount * fallbackPfandTaxRatePercentage) / 100;
  const pfandNetAmount =
    pfandNetAmountFromLines > 0
      ? pfandNetAmountFromLines
      : fallbackPfandNetAmount > 0
        ? fallbackPfandNetAmount
        : dynamicPfandCalculations.netAmount;
  const pfandTaxAmount =
    pfandTaxAmountFromLines > 0
      ? pfandTaxAmountFromLines
      : fallbackPfandNetAmount > 0
        ? fallbackPfandTaxAmount
        : dynamicPfandCalculations.taxAmount;
  const pfandTaxRatePercentage =
    pfandNetAmount > 0 && showVatColumns
      ? (pfandTaxAmount / pfandNetAmount) * 100
      : 0;
  const pfandAmount = pfandNetAmount + pfandTaxAmount;
  const totalTaxAmount = productTaxAmount + shippingTaxAmount;
  const grandTotalAmount =
    subtotalNetAfterDiscount +
    shippingAmount +
    pfandNetAmount +
    totalTaxAmount +
    pfandTaxAmount +
    kastenpfandNetAmount +
    kastenpfandTaxAmount;

  return {
    visibleLineItems: adjustedVisibleLineItems,
    subtotalBeforeDiscount,
    totalDiscountAmount: effectiveDiscountAmount,
    subtotalNetAfterDiscount,
    productTaxAmount,
    totalTaxAmount,
    shippingAmount,
    pfandNetAmount,
    pfandTaxRatePercentage,
    pfandTaxAmount,
    pfandAmount,
    kastenpfandNetAmount,
    kastenpfandTaxRatePercentage,
    kastenpfandTaxAmount,
    kastenpfandAmount,
    grandTotalAmount,
    showVatColumns,
  };
};
