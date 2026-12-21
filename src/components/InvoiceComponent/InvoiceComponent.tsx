import moment from "moment";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Image, ScrollView, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import styles from ".";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay";
import Search from "../../components/SearchBar/Search";
import { windowWidth } from "../../constants/common.constants";
import { getInvoiceSummary } from "../../services/invoiceCalculations";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";
import {
  formatEuropeNumbers,
  formatId,
  useScrollViewScrollToTopOnFocus,
} from "../../Util/Utilities";
import BarcodeComponent from "../BarCodeComponent/BarCode";

const BillToSvg = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SummaryDocSvg = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM14 2v6h6M16 13H8M16 17H8"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const InvoiceComponent = ({ invoice, orderId }: any) => {
  const { t } = useTranslation();
  const scrollViewRef = useScrollViewScrollToTopOnFocus();
  const isTablet = windowWidth >= 600;
  const invoiceSummary = getInvoiceSummary(invoice);

  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(64);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

  const sortedLineItems = [...(invoiceSummary.visibleLineItems || [])].sort(
    (a, b) => {
      const catA = (a.product?.categoryName || "").toLowerCase();
      const catB = (b.product?.categoryName || "").toLowerCase();
      if (catA !== catB) return catA.localeCompare(catB);
      const brandA = (a.product?.brandName || "").toLowerCase();
      const brandB = (b.product?.brandName || "").toLowerCase();
      return brandA.localeCompare(brandB);
    },
  );

  const billingStreet =
    invoice?.address?.billingAddress?.streetAddress ||
    invoice?.address?.street ||
    "";
  const billingZip =
    invoice?.address?.billingAddress?.zipcode || invoice?.address?.zip || "";
  const billingTown =
    invoice?.address?.billingAddress?.town || invoice?.address?.city || "";
  const billingCountry =
    invoice?.address?.billingAddress?.country ||
    invoice?.address?.countryCode ||
    "";

  return (
    <View style={styles.modernContainer}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <LinearGradient
          colors={["#DFE7FF", "#EEF3FF", "#F8FAFC"]}
          style={styles.modernHeaderGradient}
        >
          <View style={styles.modernSearchWrap}>
            <Search showArrow={true} showMenu={false} searchShow={false} />
          </View>
        </LinearGradient>
      </CollapsibleHeaderOverlay>

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.modernScrollContent,
          { paddingTop: headerHeight + 4 },
        ]}
      >
        {/* Document Header Card */}
        <View style={styles.docHeroCard}>
          <View style={styles.docHeroTopRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.docLogoFrame}>
                <Image
                  source={require("../../assets/images/BazaarAppLogo.png")}
                  style={styles.docLogo}
                />
              </View>
              <Text
                style={[
                  styles.addressText,
                  { color: "#0F172A", fontWeight: "700", marginBottom: 2 },
                ]}
              >
                Bazaar Worldwide Food GmbH
              </Text>
              <Text style={styles.addressText}>Ludwig-Rinn-Str 47,</Text>
              <Text style={styles.addressText}>35452 Heuchelheim</Text>
              <Text style={styles.addressText}>Tel.: +49 175 6770000</Text>
              <Text style={styles.addressText}>info@b2bbazaar.de</Text>
            </View>

            <View style={styles.docMetaPillBox}>
              <Text style={styles.docMetaBadgeLabel}>
                {t("common.orderDetail")}
              </Text>
              <Text style={styles.docMetaIdText}>{formatId(orderId)}</Text>
              {invoice?.shippingConditions?.shippingDate ? (
                <Text style={styles.docMetaDateText}>
                  {moment(invoice.shippingConditions.shippingDate).format(
                    "DD/MM/YYYY",
                  )}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        {/* Bill To Card */}
        <View style={styles.billToCard}>
          <View style={styles.billToHeaderRow}>
            <View style={styles.billToIconBadge}>
              <BillToSvg />
            </View>
            <Text style={[styles.billToText, { marginBottom: 0 }]}>
              {t("common.billTo")}
            </Text>
          </View>

          {invoice?.address?.name ? (
            <Text
              style={[
                styles.addressText,
                {
                  fontSize: isTablet ? 16 : 14.5,
                  fontWeight: "800",
                  color: "#0F172A",
                  marginBottom: 4,
                },
              ]}
            >
              {invoice.address.name}
            </Text>
          ) : null}

          {billingStreet ? (
            <Text style={[styles.addressText, { color: "#475569", marginBottom: 2 }]}>
              {billingStreet}
            </Text>
          ) : null}

          {billingZip || billingTown ? (
            <Text style={[styles.addressText, { color: "#475569", marginBottom: 2 }]}>
              {[billingZip, billingTown].filter(Boolean).join(" ")}
            </Text>
          ) : null}

          {billingCountry ? (
            <Text style={[styles.addressText, { color: "#475569" }]}>
              {billingCountry}
            </Text>
          ) : null}
        </View>

        {/* Line Items Grouped by Category */}
        {sortedLineItems.length > 0 &&
          (() => {
            let lastCategory: any = null;
            let pos = 0;
            return sortedLineItems.map((lineItem: any, i: any) => {
              const product = lineItem.product;
              const categoryName = product?.categoryName || "";
              const showCategoryHeader =
                categoryName && categoryName !== lastCategory;
              lastCategory = categoryName;
              pos++;

              const hasPfand =
                product?.details?.pfand !== undefined &&
                product?.details?.pfand !== null
                  ? Number(product.details.pfand) > 0
                  : product?.details?.cent === 0.25 ||
                    product?.details?.cent === "0.25" ||
                    (Number(product?.details?.cent) > 0 &&
                      product?.details?.cent !== 1 &&
                      product?.details?.cent !== "1");

              const hasKastenpfand =
                (product?.details?.isKastenpfandEnabled === true ||
                  product?.details?.isKastenpfandEnabled === 1) &&
                Number(product?.details?.kastenpfand || 0) > 0;

              return (
                <React.Fragment key={i}>
                  {showCategoryHeader ? (
                    <View style={styles.categoryBanner}>
                      <Text style={styles.categoryBannerText}>
                        {categoryName}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.modernItemCard}>
                    <View style={styles.modernItemHeader}>
                      <View style={styles.posBadge}>
                        <Text style={styles.posBadgeText}>#{pos}</Text>
                      </View>
                      <View style={styles.modernItemTitleCol}>
                        <Text style={styles.modernItemName}>
                          {product?.name}
                        </Text>
                        {product?.EANNumber ? (
                          <Text style={styles.modernEanText}>
                            EAN: {product.EANNumber}
                          </Text>
                        ) : null}
                      </View>
                      <View style={styles.qtyBadgePill}>
                        <Text style={styles.qtyBadgePillText}>
                          {product?.quantity}×
                        </Text>
                      </View>
                    </View>

                    <View style={styles.metricsGrid}>
                      <View style={styles.metricTile}>
                        <Text style={styles.metricTileLabel}>
                          Gesamt Price (Netto)
                        </Text>
                        <Text style={styles.metricTileValue}>
                          € {formatEuropeNumbers(lineItem.lineNetAmount)}
                        </Text>
                      </View>

                      {invoiceSummary.showVatColumns && (
                        <>
                          <View style={styles.metricTile}>
                            <Text style={styles.metricTileLabel}>
                              GESAMT € (Brutto)
                            </Text>
                            <Text
                              style={[
                                styles.metricTileValue,
                                { color: "#223794" },
                              ]}
                            >
                              € {formatEuropeNumbers(lineItem.lineGrossAmount)}
                            </Text>
                          </View>

                          <View style={styles.metricTile}>
                            <Text style={styles.metricTileLabel}>UST% (Vat)</Text>
                            <Text style={styles.metricTileValue}>
                              {lineItem.taxRatePercentage}%
                            </Text>
                          </View>
                        </>
                      )}

                      <View style={styles.metricTile}>
                        <Text style={styles.metricTileLabel}>
                          PRO STÜCK (Netto)
                        </Text>
                        <Text style={styles.metricTileValue}>
                          € {formatEuropeNumbers(lineItem.discountedUnitNetAmount)}
                        </Text>
                      </View>

                      <View style={styles.metricTile}>
                        <Text style={styles.metricTileLabel}>
                          PRO STÜCK (Brutto)
                        </Text>
                        <Text style={styles.metricTileValue}>
                          €{" "}
                          {formatEuropeNumbers(
                            lineItem.discountedUnitGrossAmount,
                          )}
                        </Text>
                      </View>

                      <View style={styles.metricTile}>
                        <Text style={styles.metricTileLabel}>EINHEIT</Text>
                        <Text style={styles.metricTileValue}>
                          {product?.unitName || "Karton"}
                        </Text>
                      </View>

                      {hasPfand ? (
                        <View style={styles.metricTile}>
                          <Text style={styles.metricTileLabel}>Pfand</Text>
                          <Text style={styles.metricTileValue}>
                            €{" "}
                            {formatEuropeNumbers(
                              Number(
                                product?.details?.pfand !== undefined &&
                                  product?.details?.pfand !== null
                                  ? product.details.pfand
                                  : 0.25,
                              ).toFixed(4),
                            )}{" "}
                            × {product?.details?.unitCount}
                          </Text>
                        </View>
                      ) : null}

                      {hasKastenpfand ? (
                        <View style={styles.metricTile}>
                          <Text style={styles.metricTileLabel}>Kastenpfand</Text>
                          <Text style={styles.metricTileValue}>
                            €{" "}
                            {formatEuropeNumbers(
                              Number(product?.details?.kastenpfand).toFixed(4),
                            )}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {product?.EANNumber ? (
                      <View style={styles.barcodeStage}>
                        <BarcodeComponent
                          value={product.EANNumber}
                          height={46}
                          displayValue={true}
                        />
                      </View>
                    ) : null}
                  </View>
                </React.Fragment>
              );
            });
          })()}

        {/* Invoice Totals Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTitleRow}>
            <View style={styles.billToIconBadge}>
              <SummaryDocSvg />
            </View>
            <Text style={styles.summaryTitle}>Invoice Summary</Text>
          </View>

          <View style={[styles.priceDetails, { marginTop: 2, paddingHorizontal: 0 }]}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                {t("common.SubTotalGerman")}
              </Text>
              <Text style={styles.priceValue}>
                € {formatEuropeNumbers(invoiceSummary.subtotalBeforeDiscount)}
              </Text>
            </View>

            {invoiceSummary.totalTaxAmount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Vat:</Text>
                <Text style={styles.priceValue}>
                  € {formatEuropeNumbers(invoiceSummary.totalTaxAmount)}
                </Text>
              </View>
            )}

            {invoiceSummary.shippingAmount > 0 ? (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Versandgebühren:</Text>
                <Text style={styles.priceValue}>
                  € {formatEuropeNumbers(invoiceSummary.shippingAmount)}
                </Text>
              </View>
            ) : null}

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                {t("orderPage.totalGerman")}:
              </Text>
              <Text style={styles.priceValue}>
                € {formatEuropeNumbers(invoiceSummary.subtotalNetAfterDiscount)}
              </Text>
            </View>

            {invoiceSummary.pfandAmount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>
                  Pfand
                  {invoiceSummary.showVatColumns &&
                  invoiceSummary.pfandTaxRatePercentage > 0
                    ? ` (incl. ${
                        invoiceSummary?.pfandTaxRatePercentage !== undefined &&
                        invoiceSummary?.pfandTaxRatePercentage !== null
                          ? Math.round(invoiceSummary.pfandTaxRatePercentage)
                          : 19
                      }% VAT)`
                    : ""}
                  :
                </Text>
                <Text style={styles.priceValue}>
                  € {formatEuropeNumbers(invoiceSummary.pfandAmount)}
                </Text>
              </View>
            )}

            {invoiceSummary.kastenpfandAmount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>
                  Kastenpfand
                  {invoiceSummary.showVatColumns &&
                  invoiceSummary.kastenpfandTaxRatePercentage > 0
                    ? ` (incl. ${
                        invoiceSummary?.kastenpfandTaxRatePercentage !==
                          undefined &&
                        invoiceSummary?.kastenpfandTaxRatePercentage !== null
                          ? Math.round(
                              invoiceSummary.kastenpfandTaxRatePercentage,
                            )
                          : 19
                      }% VAT)`
                    : ""}
                  :
                </Text>
                <Text style={styles.priceValue}>
                  € {formatEuropeNumbers(invoiceSummary.kastenpfandAmount)}
                </Text>
              </View>
            )}

            {invoiceSummary.totalDiscountAmount > 0 && (
              <View style={styles.priceRow}>
                <Text style={[styles.priceLabel, { color: "#15803D" }]}>
                  {t("orderPage.Details.DiscountGerman")}:
                </Text>
                <Text style={[styles.priceValue, { color: "#16A34A" }]}>
                  -€ {formatEuropeNumbers(invoiceSummary.totalDiscountAmount)}
                </Text>
              </View>
            )}

            <View style={styles.priceRowTotal}>
              <View style={styles.bottomCalculaionContainer}>
                <Text
                  style={[
                    styles.priceLabel,
                    { fontSize: 15.5, fontWeight: "800", color: "#223794" },
                  ]}
                >
                  {t("common.grandTotalGerman")}:
                </Text>
                <Text
                  style={[
                    styles.priceValue,
                    { fontSize: 17, fontWeight: "800", color: "#223794" },
                  ]}
                >
                  € {formatEuropeNumbers(invoiceSummary.grandTotalAmount)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default InvoiceComponent;
