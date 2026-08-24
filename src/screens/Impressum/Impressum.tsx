import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import styles from '.';
import Header from '../../components/AppHeader/Header';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Impressum = () => {
  return (
    <View style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
      <Header title="Impressum" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={{ marginBottom: 12 }}>
          <Text style={styles.title}>Impressum</Text>
        </View>

        {/* Section 1: Provider Details */}
        <View style={styles.card}>
          <Text style={styles.subtitle}>Angaben gemäß § 5 TMG</Text>
          <Text style={[styles.text, { fontWeight: '700', color: '#1E293B', marginBottom: 4 }]}>
            Bashir Ud-Din Khan
          </Text>
          <Text style={styles.text}>
            Onlineshop für Gewürze und Lebensmittel{"\n"}
            Schützenstraße 1{"\n"}
            35398 Gießen
          </Text>
        </View>

        {/* Section 2: Contact Details */}
        <View style={styles.card}>
          <Text style={styles.subtitle}>Kontakt</Text>
          <View style={{ marginBottom: 8 }}>
            <Text style={styles.metaLabel}>TELEFON</Text>
            <Text style={[styles.text, { fontWeight: '600', color: '#1E293B' }]}>
              +49 175 6770000
            </Text>
          </View>
          <View>
            <Text style={styles.metaLabel}>E-MAIL</Text>
            <Text style={[styles.text, { fontWeight: '600', color: '#1E293B' }]}>
              info@bazaargiessen.de
            </Text>
          </View>
        </View>

        {/* Section 3: VAT & Trade */}
        <View style={styles.card}>
          <Text style={styles.subtitle}>Umsatzsteuer-ID</Text>
          <Text style={[styles.text, { marginBottom: 8 }]}>
            Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
          </Text>
          <Text style={[styles.text, { fontWeight: '700', color: '#1E293B' }]}>
            DE812939836
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.subtitle}>Berufsbezeichnung</Text>
          <Text style={styles.text}>Einzelhandel mit Online Shop</Text>
        </View>

        {/* Section 4: EU Streitschlichtung */}
        <View style={styles.card}>
          <Text style={styles.subtitle}>EU-Streitschlichtung</Text>
          <Text style={styles.text}>
            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
            <Text style={styles.link} onPress={() => Linking.openURL('https://ec.europa.eu/consumers/odr')}>
              https://ec.europa.eu/consumers/odr
            </Text>.
            {"\n\n"}
            Unsere E-Mail-Adresse finden Sie oben im Impressum.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.subtitle}>Verbraucher­streit­beilegung/Universal­schlichtungs­stelle</Text>
          <Text style={styles.text}>
            Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
          </Text>
        </View>

        {/* Section 5: Legal Disclaimers */}
        <View style={styles.card}>
          <Text style={styles.heading}>Haftung für Inhalte</Text>
          <Text style={styles.text}>
            Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
            {"\n\n"}
            Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Haftung für Links</Text>
          <Text style={styles.text}>
            Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.
            {"\n\n"}
            Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Urheberrecht</Text>
          <Text style={styles.text}>
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.
            {"\n\n"}
            Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.
          </Text>
        </View>

        <View style={[styles.card, { marginBottom: 30 }]}>
          <Text style={styles.text}>
            Quelle:{" "}
            <Text style={styles.link} onPress={() => Linking.openURL('https://www.e-recht24.de')}>
              https://www.e-recht24.de
            </Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default Impressum;
