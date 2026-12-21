import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import RNPrint from "react-native-print";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { windowWidth } from "../../constants/common.constants";
import { generateCode128SvgDataUri } from "../../Util/barcode";
import { formatEuropeNumbers, formatId } from "../../Util/Utilities";
import InvoiceComponent from "../InvoiceComponent/InvoiceComponent";
import PrimaryButton from "../PrimaryButton/PrimaryButton";
import { getInvoiceSummary } from "../../services/invoiceCalculations";

const isTablet = windowWidth >= 600

const PrintSvg = () => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6 14h12v8H6v-8z"
      stroke="#FFFFFF"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const InvoiceContainer = ({ invoice, orderId, lang, invoiceTitle, sellingAmountType, sellingAmount, productTotalAmount, invoiceTotal, }: any) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = React.useState(false);
  const invoiceSummary = getInvoiceSummary(invoice);

  //comment: This Functionality is using for generate HTML of Invoice
  const generateItemsHTML = () => {
    if (invoiceSummary.visibleLineItems.length > 0) {
      const sortedLineItems = [...(invoiceSummary.visibleLineItems || [])].sort(
        (a: any, b: any) => {
          const catA = (a.product?.categoryName || "").toLowerCase();
          const catB = (b.product?.categoryName || "").toLowerCase();
          if (catA !== catB) return catA.localeCompare(catB);
          const brandA = (a.product?.brandName || "").toLowerCase();
          const brandB = (b.product?.brandName || "").toLowerCase();
          return brandA.localeCompare(brandB);
        }
      );

      let lastCategory: any = null;
      let pos = 0;

      return sortedLineItems
        .map((lineItem: any, i: any) => {
          const product = lineItem.product;
          const categoryName = product?.categoryName || "";
          const showCategoryHeader = categoryName && categoryName !== lastCategory;
          lastCategory = categoryName;
          pos++;

          const barcodeSrc = `https://barcode.tec-it.com/barcode.ashx?data=${product?.EANNumber}&code=Code128`;

          const categoryHeaderHtml = showCategoryHeader
            ? `<div style="background-color: #f1f3f9; padding: 6px 8px; font-weight: bold; font-size: 11px; color: #374151; margin-top: 8px; margin-bottom: 4px; text-transform: uppercase; border-radius: 4px; text-align: left; width: 100%; box-sizing: border-box;">
                 ${categoryName}
               </div>`
            : "";

          const rowHtml = `
        <div class="table-header">
          <div>${pos}</div>
          <div>${product.name} ${product.EANNumber ? `(${product.EANNumber})` : ""
            }</div>
          <div >${product.quantity}</div>
          <div>${product?.unitName || "Karton"}</div>
          <div>${barcodeSrc ? `<img src="${barcodeSrc}" width="120" height="50"/>` : "-"}</div>
          <div>
             ${(product?.details?.pfand !== undefined && product?.details?.pfand !== null
              ? Number(product.details.pfand) > 0
              : (product?.details?.cent === 0.25 || product?.details?.cent === '0.25' || (Number(product?.details?.cent) > 0 && product?.details?.cent !== 1 && product?.details?.cent !== '1')))
              ? `€${formatEuropeNumbers(Number(product?.details?.pfand !== undefined && product?.details?.pfand !== null ? product.details.pfand : 0.25).toFixed(4))} x ${product?.details?.unitCount}`
              : "0"
            }
             ${(product?.details?.isKastenpfandEnabled === true || product?.details?.isKastenpfandEnabled === 1) && Number(product?.details?.kastenpfand || 0) > 0
              ? `<div style="font-size: 9px; color: #555; margin-top: 2px;">Kastenpfand: €${formatEuropeNumbers(Number(product.details.kastenpfand).toFixed(4))}</div>`
              : ''
            }
          </div>
          <div >€${formatEuropeNumbers(
              lineItem.lineNetAmount
            )}</div>
          ${invoiceSummary.showVatColumns
              ? `
      <div>${lineItem.taxRatePercentage || 0}%</div>
      <div>€${formatEuropeNumbers(lineItem.lineGrossAmount || 0)}</div>
    `
              : ""
            }
          <div >€ ${formatEuropeNumbers(
              lineItem.discountedUnitNetAmount,
            )}</div>
          <div >€${formatEuropeNumbers(
              lineItem.discountedUnitGrossAmount
            )}</div>
        </div>
      `;
          return categoryHeaderHtml + rowHtml;
        })
        .join("");
    } else {
      return "<p>No item added</p>";
    }
  };

  //comment: This Functionality is using for print Invoice
  const handlePrint = async () => {
    setLoading(true);
    try {
      const printHTML = async () => {
        await RNPrint.print({
          html: `  <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            margin: 0;
            padding: 0;
          }
          .container {
            display: flex;
            flex-direction: column;
            padding: 16px;
            background-color: white;
            box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.2);
            border-radius: 16px;
            margin: 16px;
            max-width: 800px;
            margin: auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .header img {
            height: 64px;
          }
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            color: #1f1c1cff;
            margin: 0;
          }
          .header .details {
            text-align: right;
          }
          .details p {
            margin: 4px 0;
            color: #141313ff;
          }
          .billing-info, .contact-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 16px;
            margin-top: 10;
            
          }
          .billing-info div, .contact-info div {
            flex: 1;
          }
          .billing-info h2, .contact-info p {
            font-size: 18px;
            font-weight: 600;
            color: #1d1b1bff;
            margin: 0;
            
          }
          .billing-info p {
            margin-top: 8px;
            color: #161313ff;
          }
          .contact-info p {
            color: #0e0d0dff;
            text-align: right;
          }
          .table {
            margin-top: 24px;
            border: 1px solid #E5E5E5;
            border-radius: 8px;
            padding: 12px;
            box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.2);
          }
          .table-header {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            font-size: 10px;
            font-weight: 500;
            color: #1a1717ff;
            text-transform: uppercase;
          }
          .table-header div {
            flex: 1;
          }
          .table-body {
            margin-top: 16px;
          }
          .table-body div {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 8px;
          }
          .table-body div div {
            flex: 1;
          }
          .table-body .item-price, .table-body .item-total, .table-body .item-quantity, .table-body .item-tax {
            text-align: right;
          }
          .totals {
            margin-top: 16px;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }
          .totals div {
            display: flex;
            justify-content: space-between;
            width: 100%;
            max-width: 480px;
          }
          .totals div span {
            font-weight: 600;
            color: #1b1919ff;
          }
          .totals div .value {
            color: #1a1818ff;
          }
          .footer {
            margin-top: 16px;
            display: flex;
            justify-content: space-between;
            align-items: baseline;
          }
          .footer h2 {
            font-size: 18px;
            font-weight: 600;
            color: #161515ff;
            margin: 0;
          }
          .footer p {
            color: #181616ff;
            font-size: 10px;
            margin: 0;
          }
          .left-main{

          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="https://bazaarb2b.de/_next/image?url=%2Flogo.png&w=256&q=75" alt="Logo">
            <div class="details">
              <h1>${t("common.orderDetail")}</h1>
              <p>ID:${formatId(orderId)}</p>
              <p>${t("common.date")}:  ${moment(
            invoice?.shippingConditions?.shippingDate
          )?.format("DD/MM/YYYY")}</p>
            </div>
          </div>
          <div class="header">
            <div class="left-main">
              <h2>${t("common.billTo")}:</h2>
              <p>${invoice?.address?.name} <br />
              ${invoice?.address?.street ? invoice?.address?.street + "," : ""
            }<br />${invoice?.address?.countryCode ? invoice?.address?.countryCode : ""
            }<br />
              ${invoice?.address?.city ? invoice?.address?.city + "," : ""
            }<br />${invoice?.address?.zip ? invoice?.address?.zip : ""}</p>
              
            </div>
            <div class="contact-info">
              <p>Bazaar Worldwide Food GmbH<br />Ludwig-Rinn-Str 47<br /><br >35452 Heuchelheim<br />Tel.: +49 175 6770000<br />info@b2bbazaar.de</p>
            </div>
          </div>
          <div class="table">
            <div class="table-header">
              <div>Pos.</div>
              <div>Bezeichnung/EAN</div>
              <div>Menge</div>
              <div>Einheit</div>
              <div>BarCode</div>
              <div>Pfand:</div>
              <div>Gesamt Price (Netto)</div>
              ${invoiceSummary.showVatColumns
              ? `
              <div>UST% (Vat)</div>
              <div>GESAMT ( Brutto) €</div>
            `
              : ""
            }
              <div>€ PRO STUCK (Netto)</div>
              <div>€ PRO STUCK (Brutto)</div>
            </div>
            <div class="table">
              <!-- Repeat this block for each item -->
              <div id="invoiceItems">${generateItemsHTML()}</div>
              <!-- End of item block -->
            </div>
          </div>
          <div class="totals">
            <div><span>${t(
              "orderPage.Details.Subtotal"
            )}:</span> <span class="value">€ ${formatEuropeNumbers(invoiceSummary.subtotalBeforeDiscount?.toFixed(3))}</span></div>
            ${invoiceSummary.totalTaxAmount > 0
              ? `<div>
        <span>${t("common.tax")}:</span>
        <span class="value">
          € ${formatEuropeNumbers(invoiceSummary.totalTaxAmount?.toFixed(3))}
        </span>
      </div>`
              : ""
            }
            ${invoiceSummary.pfandAmount > 0
              ? `<div>
        <span>Pfand${invoiceSummary.showVatColumns && invoiceSummary.pfandTaxRatePercentage > 0 ? `(incl. ${invoiceSummary?.pfandTaxRatePercentage !== undefined &&
                invoiceSummary?.pfandTaxRatePercentage !== null
                ? Math.round(invoiceSummary.pfandTaxRatePercentage)
                : 19}% VAT)` : ""}:</span>
        <span class="value">
          € ${formatEuropeNumbers(invoiceSummary.pfandAmount?.toFixed(3))}
        </span>
      </div>`
              : ""
            }
            ${invoiceSummary.kastenpfandAmount > 0
              ? `<div>
        <span>Kastenpfand${invoiceSummary.showVatColumns && invoiceSummary.kastenpfandTaxRatePercentage > 0 ? `(incl. ${invoiceSummary?.kastenpfandTaxRatePercentage !== undefined &&
                invoiceSummary?.kastenpfandTaxRatePercentage !== null
                ? Math.round(invoiceSummary.kastenpfandTaxRatePercentage)
                : 19}% VAT)` : ""}:</span>
        <span class="value">
          € ${formatEuropeNumbers(invoiceSummary.kastenpfandAmount?.toFixed(3))}
        </span>
      </div>`
              : ""
            }
            ${invoiceSummary.shippingAmount > 0
              ? `<div>
        <span>Versandgebühren:</span>
        <span class="value">
          € ${formatEuropeNumbers(invoiceSummary.shippingAmount?.toFixed(3))}
        </span>
      </div>`
              : ""
            }
            <div><span>${t(
              "orderPage.Details.total"
            )}:</span> <span class="value">€ ${formatEuropeNumbers(
              invoiceSummary.subtotalNetAfterDiscount?.toFixed(3)
            )}</span></div>
            ${invoiceSummary.totalDiscountAmount > 0
              ? `<div>
        <span>${t("orderPage.Details.Discount")}:</span>
        <span class="value">
          -€ ${formatEuropeNumbers(invoiceSummary.totalDiscountAmount?.toFixed(3))}
        </span>
      </div>`
              : ""
            }
            <div><span>${t(
              "common.grandTotal"
            )}:</span> <span class="value">€ ${formatEuropeNumbers(
              invoiceSummary.grandTotalAmount?.toFixed(3)
            )}</span></div>
          </div>
          <div class="footer">
            <h2>${t("common.thankYou")}!</h2>
            <p>${t("common.infoOrderMsg")}.</p>
          </div>
        </div>
        </body>
        `,
        });
      };
      printHTML();
    } catch (error) {

    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <InvoiceComponent
        invoice={invoice}
        orderId={orderId}
        lang={lang}
        invoiceTitle={invoiceTitle}
        sellingAmountType={sellingAmountType}
        sellingAmount={sellingAmount}
        productTotalAmount={productTotalAmount}
        invoiceTotal={invoiceTotal}
      />

      <View
        style={[
          styles.bottomPrintBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <View style={styles.bottomPrintInner}>
          <PrimaryButton
            onPress={handlePrint}
            loadingText="Wait..."
            style={styles.button}
            width="100%"
            disabled={loading}
          >
            {loading ? (
              <View style={styles.buttonInnerRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.buttonText}>{t("common.print")}</Text>
              </View>
            ) : (
              <View style={styles.buttonInnerRow}>
                <PrintSvg />
                <Text style={styles.buttonText}>{t("common.print")}</Text>
              </View>
            )}
          </PrimaryButton>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  innerContainer: {
    maxWidth: "85%",
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  bottomPrintBar: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingTop: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 6,
  },
  bottomPrintInner: {
    width: "100%",
    maxWidth: 920,
    alignSelf: "center",
  },
  button: {
    backgroundColor: "#223794",
    borderRadius: 13,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    shadowColor: "#223794",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonInnerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    fontSize: isTablet ? 16 : 14.5,
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: "SF Pro Text",
  },
});

export default InvoiceContainer;
