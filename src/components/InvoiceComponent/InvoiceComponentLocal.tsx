import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";
import { Image, ScrollView, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import styles from ".";
import Search from "../../components/SearchBar/Search";
import { windowHeight, windowWidth } from "../../constants/common.constants";
import { formatEuropeNumbers, formatId, useScrollViewScrollToTopOnFocus } from "../../Util/Utilities";
import BarcodeComponent from "../BarCodeComponent/BarCode";
import { getInvoiceSummary } from "../../services/invoiceCalculations";

const InvoiceComponentLocal = ({ invoice, orderId }: any) => {
    const { t } = useTranslation();
    const scrollViewRef = useScrollViewScrollToTopOnFocus();
    const isTablet = windowWidth >= 600
    const invoiceSummary = getInvoiceSummary(invoice);

    const sortedLineItems = [...(invoiceSummary.visibleLineItems || [])].sort(
      (a, b) => {
        const catA = (a.product?.categoryName || "").toLowerCase();
        const catB = (b.product?.categoryName || "").toLowerCase();
        if (catA !== catB) return catA.localeCompare(catB);
        const brandA = (a.product?.brandName || "").toLowerCase();
        const brandB = (b.product?.brandName || "").toLowerCase();
        return brandA.localeCompare(brandB);
      }
    );

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={["#F1ECFF", "#FFFFFF"]}
                style={styles.headerGradient}
            >
                <View
                    style={styles.searchContainer}
                >
                    <Search
                        showArrow={true}
                        showMenu={false}
                        searchShow={false}
                    />
                </View>
            </LinearGradient>
            <ScrollView ref={scrollViewRef}>
                <View style={[styles.subContainer, styles.card]}>
                    <View style={styles.mainHeader}>
                        <View style={styles.leftMainHeader}>
                            <View style={styles.logoContainer}>
                                <Image
                                    source={require("../../assets/images/BazaarAppLogo.png")}
                                    style={styles.logo}
                                />
                            </View>
                            <View>
                                <Text style={styles.addressText}>Bazaar Worldwide Food GmbH</Text>
                                <Text style={styles.addressText}>
                                    Ludwig-Rinn-Str 47,
                                </Text>
                                <Text style={styles.addressText}>
                                    35452 Heuchelheim
                                </Text>
                                <Text style={styles.addressText}>Tel.: +49 175 6770000</Text>
                                <Text style={styles.addressText}>info@b2bbazaar.de</Text>
                            </View>
                        </View>
                        <View style={styles.rightMainHeader}>
                            <View style={styles.orderDetailText}>
                                <Text
                                    style={{
                                        fontWeight: "500",
                                        fontSize: isTablet ? 18 : 16,
                                        lineHeight: 22,
                                        color: "#000",
                                    }}
                                >
                                    {t("common.orderDetail")}
                                </Text>
                            </View>
                            <View style={styles.orderIdDate}>
                                <Text style={styles.orderIdDateText}>{formatId(orderId)}</Text>
                                <Text style={styles.orderIdDateText}>
                                    {moment(invoice?.shippingConditions?.shippingDate)?.format(
                                        "DD/MM/YYYY"
                                    )}
                                </Text>
                            </View>
                        </View>
                    </View>

          <View style={styles.innerContainer}>
            <View style={{ paddingHorizontal: 4, paddingVertical: 2 }}>
              <Text style={styles.billToText}>
                {t("common.billTo")}
              </Text>
              
              <Text style={[styles.addressText, { fontSize: isTablet ? 16 : 14, fontWeight: "800", color: "#1E293B", marginBottom: 6 }]}>
                {invoice?.address?.name}
              </Text>
              
              <Text style={[styles.addressText, { color: "#475569", marginBottom: 2 }]}>
                {invoice?.address?.billingAddress?.streetAddress || invoice?.address?.street || ""}
              </Text>
              
              <Text style={[styles.addressText, { color: "#475569", marginBottom: 2 }]}>
                {invoice?.address?.billingAddress?.zipcode || invoice?.address?.zip
                  ? `${invoice?.address?.billingAddress?.zipcode || invoice?.address?.zip} `
                  : ""}
                {invoice?.address?.billingAddress?.town || invoice?.address?.city || ""}
              </Text>
              
              {(!!invoice?.address?.billingAddress?.country || !!invoice?.address?.countryCode) && (
                <Text style={[styles.addressText, { color: "#475569" }]}>
                  {invoice?.address?.billingAddress?.country || invoice?.address?.countryCode || ""}
                </Text>
              )}
            </View>
          </View>

          {sortedLineItems.length > 0 && (
            (() => {
              let lastCategory: any = null;
              let pos = 0;
              return sortedLineItems.map((lineItem: any, i: any) => {
                const product = lineItem.product;
                const categoryName = product?.categoryName || "";
                const showCategoryHeader = categoryName && categoryName !== lastCategory;
                lastCategory = categoryName;
                pos++;
                return (
                  <React.Fragment key={i}>
                    {showCategoryHeader ? (
                      <View style={{ backgroundColor: "rgba(34, 55, 148, 0.05)", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, marginVertical: 10, marginHorizontal: 16 }}>
                        <Text style={{ fontSize: isTablet ? 14 : 12, fontWeight: "800", color: "#223794", textTransform: "uppercase", fontFamily: "SF Pro Text", letterSpacing: 0.5 }}>{categoryName}</Text>
                      </View>
                    ) : null}
                    <View
                      style={styles.innerSubContainer}
                    >
                      <View style={styles.cardContainer}>
                        <View style={styles.productInfo}>
                          <Text style={styles.positionNumber}>{pos}</Text>
                          <Text style={styles.productName}>
                            {product?.name}{" "}
                            {product?.EANNumber && <>({product?.EANNumber})</>}
                          </Text>
                          <Text style={styles.quantity}>{product?.quantity}x</Text>
                        </View>
                        <View style={styles.detailsContainer}>
                          <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>Gesamt Price (Netto)</Text>
                            <Text style={styles.detailValue}>
                              € {formatEuropeNumbers(lineItem.lineNetAmount)}
                            </Text>
                          </View>
                          {invoiceSummary.showVatColumns && (
                            <>
                              <View style={styles.detailBox}>
                                <Text style={styles.detailLabel}>UST% (Vat)</Text>
                                <Text style={styles.detailValue}>
                                  {lineItem.taxRatePercentage}%
                                </Text>
                              </View>
                              <View style={styles.detailBox}>
                                <Text style={styles.detailLabel}>GESAMT €( Brutto)</Text>
                                <Text style={styles.detailValue}>
                                  € {formatEuropeNumbers(lineItem.lineGrossAmount)}
                                </Text>
                              </View>
                            </>
                          )}
                          <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>PRO STUCK (Netto)</Text>
                            <Text style={styles.detailValue}>
                              € {formatEuropeNumbers(lineItem.discountedUnitNetAmount)}
                            </Text>
                          </View>
                          <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>PRO STUCK (Brutto)</Text>
                            <Text style={styles.detailValue}>
                              € {formatEuropeNumbers(lineItem.discountedUnitGrossAmount)}
                            </Text>
                          </View>
                          <View style={styles.detailBox}>
                            <Text style={styles.detailLabel}>EINHEIT</Text>
                            <Text style={styles.detailValue}>{product?.unitName || "Karton"}</Text>
                          </View>
                          {(product?.details?.pfand !== undefined && product?.details?.pfand !== null
                            ? Number(product.details.pfand) > 0
                            : (product?.details?.cent === 0.25 || product?.details?.cent === '0.25' || (Number(product?.details?.cent) > 0 && product?.details?.cent !== 1 && product?.details?.cent !== '1'))) ? (
                            <View style={styles.detailBox}>
                              <Text style={styles.detailLabel}>Pfand</Text>
                              <Text style={styles.detailValue}>
                                € {formatEuropeNumbers(Number(product?.details?.pfand !== undefined && product?.details?.pfand !== null ? product.details.pfand : 0.25).toFixed(4))} x {product?.details?.unitCount}
                              </Text>
                            </View>
                          ) : null}
                          {(product?.details?.isKastenpfandEnabled === true || product?.details?.isKastenpfandEnabled === 1) && Number(product?.details?.kastenpfand || 0) > 0 ? (
                            <View style={styles.detailBox}>
                              <Text style={styles.detailLabel}>Kastenpfand</Text>
                              <Text style={styles.detailValue}>
                                € {formatEuropeNumbers(Number(product?.details?.kastenpfand).toFixed(4))}
                              </Text>
                            </View>
                          ) : null}
                          {product?.EANNumber && (
                            <View style={{ width: "100%", marginTop: 12, alignItems: 'center' }}>
                              <BarcodeComponent
                                value={product?.EANNumber}
                                height={50}
                                displayValue={true} />
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </React.Fragment>
                );
              });
            })()
          )}

          <View>
            <View style={{}}>
              <View style={styles.priceDetails}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    {t("common.SubTotalGerman")}
                  </Text>
                  <Text style={styles.priceValue}>
                    € {formatEuropeNumbers(invoiceSummary.subtotalBeforeDiscount)}
                  </Text>
                </View>
                {invoiceSummary.totalTaxAmount > 0 && (<View style={styles.priceRow}>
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
                  </View>) : null}
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    {t("orderPage.totalGerman")}:
                  </Text>
                  <Text style={styles.priceValue}>
                    € {formatEuropeNumbers(invoiceSummary.subtotalNetAfterDiscount)}
                  </Text>
                </View>

                {invoiceSummary.pfandAmount > 0 && (<View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    Pfand{invoiceSummary.showVatColumns && invoiceSummary.pfandTaxRatePercentage > 0 ? `(incl. ${Math.round(invoiceSummary.pfandTaxRatePercentage)}% VAT)` : ""}:
                  </Text>
                  <Text style={styles.priceValue}>
                    € {formatEuropeNumbers(invoiceSummary.pfandAmount)}
                  </Text>
                </View>)}
                {invoiceSummary.kastenpfandAmount > 0 && (<View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    Kastenpfand{invoiceSummary.showVatColumns && invoiceSummary.kastenpfandTaxRatePercentage > 0 ? `(incl. ${Math.round(invoiceSummary.kastenpfandTaxRatePercentage)}% VAT)` : ""}:
                  </Text>
                  <Text style={styles.priceValue}>
                    € {formatEuropeNumbers(invoiceSummary.kastenpfandAmount)}
                  </Text>
                </View>)}

                {invoiceSummary.totalDiscountAmount > 0 && (
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>
                      {" "}
                      {t("orderPage.Details.DiscountGerman")}:
                    </Text>
                    <Text style={styles.priceValue}>
                      -€ {formatEuropeNumbers(invoiceSummary.totalDiscountAmount)}
                    </Text>
                  </View>)}

                <View style={styles.priceRowTotal}>
                  <View
                    style={styles.bottomCalculaionContainer}
                  >
                    <Text style={[styles.priceLabel, { fontSize: 16, fontWeight: "800", color: "#223794" }]}>
                      {t("common.grandTotalGerman")}:
                    </Text>
                    <Text style={[styles.priceValue, { fontSize: 16, fontWeight: "800", color: "#223794" }]}>
                      € {formatEuropeNumbers(invoiceSummary.grandTotalAmount)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
                </View>
            </ScrollView>

        </View>
    );
};

export default InvoiceComponentLocal;

