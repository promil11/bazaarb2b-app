import React from "react";
import { Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import styles from ".";
import Header from "../../components/AppHeader/Header";

const BuildingIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 21H21M5 21V7L13 3V21M19 21V11L13 7M9 9V9.01M9 12V12.01M9 15V15.01M9 18V18.01"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ContactCardIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22 16.92V19.92C22 20.47 21.55 20.92 21 20.92C10.51 20.92 2 12.41 2 1.92C2 1.37 2.45 0.92 3 0.92H6C6.55 0.92 7 1.37 7 1.92C7 3.17 7.2 4.38 7.57 5.5C7.68 5.83 7.59 6.2 7.34 6.45L5.48 8.31C6.9 11.12 9.18 13.4 11.99 14.82L13.85 12.96C14.1 12.71 14.47 12.62 14.8 12.73C15.92 13.1 17.13 13.3 18.38 13.3C18.93 13.3 19.38 13.75 19.38 14.3"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const TaxIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2ZM14 2V8H20M8 13H16M8 17H13"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShieldIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z"
      stroke="#223794"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LEGAL_SECTIONS = [
  {
    title: "Verbraucherstreitbeilegung / Universalschlichtungsstelle",
    body: "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
  },
  {
    title: "Haftung für Inhalte",
    body:
      "Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.\n\nVerpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.",
  },
  {
    title: "Haftung für Links",
    body:
      "Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.\n\nEine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.",
  },
  {
    title: "Urheberrecht",
    body:
      "Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.\n\nSoweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.",
  },
];

const Impressum = () => {
  return (
    <View style={styles.screen}>
      <Header title="Impressum" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>§ 5 TMG</Text>
            </View>
            <Text style={styles.heroTitle}>Impressum</Text>
            <Text style={styles.heroSubtitle}>
              Bashir Ud-Din Khan · Bazaar Worldwide Food, Gießen
            </Text>
          </LinearGradient>

          {/* Section 1: Provider Details */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBadge}>
                <BuildingIcon />
              </View>
              <Text style={styles.subtitle}>Angaben gemäß § 5 TMG</Text>
            </View>
            <Text style={styles.strongName}>Bashir Ud-Din Khan</Text>
            <Text style={styles.text}>
              Onlineshop für Gewürze und Lebensmittel{"\n"}
              Schützenstraße 1{"\n"}
              35398 Gießen
            </Text>
          </View>

          {/* Section 2: Contact Details */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBadge}>
                <ContactCardIcon />
              </View>
              <Text style={styles.subtitle}>Kontakt</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => Linking.openURL("tel:+491756770000").catch(() => {})}
              style={[styles.contactTile, { marginBottom: 10 }]}
            >
              <Text style={styles.metaLabel}>TELEFON</Text>
              <Text style={styles.contactValue}>+49 175 6770000</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                Linking.openURL("mailto:info@bazaargiessen.de").catch(() => {})
              }
              style={styles.contactTile}
            >
              <Text style={styles.metaLabel}>E-MAIL</Text>
              <Text style={styles.contactValue}>info@bazaargiessen.de</Text>
            </TouchableOpacity>
          </View>

          {/* Section 3: VAT & Trade */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBadge}>
                <TaxIcon />
              </View>
              <Text style={styles.subtitle}>Umsatzsteuer-ID & Gewerbe</Text>
            </View>
            <Text style={[styles.text, { marginBottom: 10 }]}>
              Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
            </Text>
            <View style={styles.specBox}>
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>USt-IdNr.</Text>
                <Text style={styles.specValue}>DE812939836</Text>
              </View>
              <View style={[styles.specRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                <Text style={styles.specLabel}>Berufsbezeichnung</Text>
                <Text style={styles.specValue}>Einzelhandel mit Online Shop</Text>
              </View>
            </View>
          </View>

          {/* Section 4: EU Streitschlichtung */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardIconBadge}>
                <ShieldIcon />
              </View>
              <Text style={styles.subtitle}>EU-Streitschlichtung</Text>
            </View>
            <Text style={styles.text}>
              Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
              <Text
                style={styles.link}
                onPress={() =>
                  Linking.openURL("https://ec.europa.eu/consumers/odr")
                }
              >
                https://ec.europa.eu/consumers/odr
              </Text>
              .{"\n\n"}
              Unsere E-Mail-Adresse finden Sie oben im Impressum.
            </Text>
          </View>

          {LEGAL_SECTIONS.map((sec) => (
            <View key={sec.title} style={styles.card}>
              <Text style={styles.heading}>{sec.title}</Text>
              <Text style={styles.text}>{sec.body}</Text>
            </View>
          ))}

          <View style={styles.sourceCard}>
            <Text style={styles.text}>
              Quelle:{" "}
              <Text
                style={styles.link}
                onPress={() => Linking.openURL("https://www.e-recht24.de")}
              >
                https://www.e-recht24.de
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Impressum;
