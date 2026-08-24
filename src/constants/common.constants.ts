export const APP_ROOT = process.env.REACT_APP_BASE_URL;
export const APP_ADMIN_SLUG = process.env.REACT_APP_ADMIN_SLUG;
export const PUBLIC_URL = process.env.PUBLIC_URL;
export const BASE_URL = process.env.baseURL;
export const ASSETS_URL = BASE_URL + '/assets/';

export const EuropeanCountries = [
  { value: "AL", label: "Albania" },
  { value: "AD", label: "Andorra" },
  { value: "AM", label: "Armenia" },
  { value: "AT", label: "Austria" },
  { value: "AZ", label: "Azerbaijan" },
  { value: "BY", label: "Belarus" },
  { value: "BE", label: "Belgium" },
  { value: "BA", label: "Bosnia and Herzegovina" },
  { value: "BG", label: "Bulgaria" },
  { value: "HR", label: "Croatia" },
  { value: "CY", label: "Cyprus" },
  { value: "CZ", label: "Czech Republic" },
  { value: "DK", label: "Denmark" },
  { value: "EE", label: "Estonia" },
  { value: "FI", label: "Finland" },
  { value: "FR", label: "France" },
  { value: "GE", label: "Georgia" },
  { value: "DE", label: "Germany" },
  { value: "GR", label: "Greece" },
  { value: "HU", label: "Hungary" },
  { value: "IS", label: "Iceland" },
  { value: "IE", label: "Ireland" },
  { value: "IT", label: "Italy" },
  { value: "KZ", label: "Kazakhstan" },
  { value: "XK", label: "Kosovo" },
  { value: "LV", label: "Latvia" },
  { value: "LI", label: "Liechtenstein" },
  { value: "LT", label: "Lithuania" },
  { value: "LU", label: "Luxembourg" },
  { value: "MT", label: "Malta" },
  { value: "MD", label: "Moldova" },
  { value: "MC", label: "Monaco" },
  { value: "ME", label: "Montenegro" },
  { value: "NL", label: "Netherlands" },
  { value: "MK", label: "North Macedonia" },
  { value: "NO", label: "Norway" },
  { value: "PL", label: "Poland" },
  { value: "PT", label: "Portugal" },
  { value: "RO", label: "Romania" },
  { value: "RU", label: "Russia" },
  { value: "SM", label: "San Marino" },
  { value: "RS", label: "Serbia" },
  { value: "SK", label: "Slovakia" },
  { value: "SI", label: "Slovenia" },
  { value: "ES", label: "Spain" },
  { value: "SE", label: "Sweden" },
  { value: "CH", label: "Switzerland" },
  { value: "TR", label: "Turkey" },
  { value: "UA", label: "Ukraine" },
  { value: "GB", label: "United Kingdom" },
  { value: "VA", label: "Vatican City" }
];

export const CURRENCIES = [
  { label: 'United States Dollar - $', value: '$' },
  { label: 'Euro - €', value: '€' },
  { label: 'Japanese Yen - ¥', value: '¥' },
  { label: 'British Pound Sterling - £', value: '£' },
  { label: 'Canadian Dollar - C$', value: 'C$' },
  { label: 'Australian Dollar - A$', value: 'A$' },
  { label: 'Swiss Franc - CHF', value: 'CHF' },
  { label: 'Chinese Yuan - ¥', value: '¥' },
  { label: 'Swedish Krona - kr', value: 'kr' },
  { label: 'New Zealand Dollar - NZ$', value: 'NZ$' },
  { label: 'Mexican Peso - Mex$', value: 'Mex$' },
  { label: 'Singapore Dollar - S$', value: 'S$' },
  { label: 'Hong Kong Dollar - HK$', value: 'HK$' },
  { label: 'Norwegian Krone - kr', value: 'kr' },
  { label: 'South Korean Won - ₩', value: '₩' },
  { label: 'Russian Ruble - ₽', value: '₽' },
  { label: 'Indian Rupee - ₹', value: '₹' },
  { label: 'Brazilian Real - R$', value: 'R$' },
  { label: 'South African Rand - R', value: 'R' },
  { label: 'Turkish Lira - ₺', value: '₺' },
  { label: 'Afghan Afghani - ؋', value: '؋' },
  { label: 'Bangladeshi Taka - ৳', value: '৳' },
  { label: 'Indonesian Rupiah - Rp', value: 'Rp' },
  { label: 'Iranian Rial - ﷼', value: '﷼' },
  { label: 'Israeli Shekel - ₪', value: '₪' },
  { label: 'Malaysian Ringgit - RM', value: 'RM' },
  { label: 'Philippine Peso - ₱', value: '₱' },
  { label: 'Saudi Riyal - ﷼', value: '﷼' },
  { label: 'Thai Baht - ฿', value: '฿' },
  { label: 'Vietnamese Dong - ₫', value: '₫' },
  { label: 'Algerian Dinar - د.ج', value: 'د.ج' },
  { label: 'Egyptian Pound - £', value: '£' },
  { label: 'Nigerian Naira - ₦', value: '₦' },
  { label: 'South Sudanese Pound - £', value: '£' },
  { label: 'Tunisian Dinar - د.ت', value: 'د.ت' },
  { label: 'Argentine Peso - $', value: '$' },
  { label: 'Chilean Peso - $', value: '$' },
  { label: 'Colombian Peso - $', value: '$' },
  { label: 'Peruvian Sol - S/', value: 'S/' },
  { label: 'Uruguayan Peso - $U', value: '$U' },
  { label: 'Venezuelan Bolívar - Bs.', value: 'Bs.' },
  { label: 'Belize Dollar - BZ$', value: 'BZ$' },
  { label: 'Costa Rican Colón - ₡', value: '₡' },
  { label: 'Cuban Peso - ₱', value: '₱' },
  { label: 'Dominican Peso - RD$', value: 'RD$' },
  { label: 'Guatemalan Quetzal - Q', value: 'Q' },
  { label: 'Haitian Gourde - G', value: 'G' },
  { label: 'Honduran Lempira - L', value: 'L' },
  { label: 'Jamaican Dollar - J$', value: 'J$' },
  { label: 'Nicaraguan Córdoba - C$', value: 'C$' },
  { label: 'Panamanian Balboa - B/.', value: 'B/.' },
  { label: 'Paraguayan Guaraní - ₲', value: '₲' },
  { label: 'Salvadoran Colón - ₡', value: '₡' },
  { label: 'Trinidad and Tobago Dollar - TT$', value: 'TT$' },
  { label: 'Kuwaiti Dinar - KWD', value: 'KWD' },
  { label: 'Omani Rial - OMR', value: 'OMR' },
  { label: 'Qatari Riyal - QAR', value: 'QAR' },
  { label: 'United Arab Emirates Dirham - AED', value: 'AED' },
  { label: 'Bahraini Dinar - BHD', value: 'BHD' },
  { label: 'Moroccan Dirham - MAD', value: 'MAD' },
  { label: 'Israeli New Shekel - ILS', value: 'ILS' },
];

export const DISCOUNT_TYPE = [
  { label: 'Percentage', value: 'per' },
  { label: 'Amount', value: 'amt' },
];

export const orderStatusOption = [
  { label: 'Awaiting approval', value: 0 },
  { label: 'Order approved', value: 1 },
  { label: 'Ready for dispatch / Pickup', value: 2 },
  { label: 'Dispatched', value: 3 },
  { label: 'Delivered / Picked up', value: 4 },
  { label: 'Order cancelled', value: 5 },
  { label: "In process", value: 6 },
];

export const ArchiveOrderOptionList = [
  { label: "Last 6 Months", value: 0 },
  { label: "All Orders", value: 1 },
];

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export const YearFilter = () => {
  // Generate years from current year to 20 years ago
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let year = currentYear; year >= currentYear - 20; year--) {
    yearOptions.push({ value: year, label: year.toString() });
  }

  return yearOptions;
};

export const orderStatusOptionGerman = [
  { label: 'Zur Genehmigung anstehend', value: 0 },
  { label: 'Bestellung genehmigt', value: 1 },
  { label: 'Bereit zum Versand / Abholung', value: 2 },
  { label: 'Versendet', value: 3 },
  { label: 'Geliefert / Abgeholt', value: 4 },
  { label: 'Bestellung storniert', value: 5 },
  { label: "In Bearbeitung", value: 6 },
];


export const UserStatusOption = [
  { label: 'Approve', value: 1 },
  { label: 'Pending', value: 2 },
  { label: 'Disapprove', value: 0 },
];

export const UserStatusOptionGerman = [
  { label: 'Genehmigen Sie', value: 1 },
  { label: 'Anhängig', value: 2 },
  { label: 'Nicht genehmigen', value: 0 },
];

export const notificationTypeOption = [
  { label: 'New registration', value: 1 },
  { label: 'Remind me', value: 6 }, //id has set on the refrence of "message type" in notification table
  { label: 'New Order', value: 9 },
];
export const ItemsPerPage = 20; //this is for pagination of shop page


import { Alert, Dimensions, Linking, Platform } from 'react-native';
export const windowWidth = Dimensions.get('window').width;
export const windowHeight = Dimensions.get('window').height;

export const getStatusColor = (status: any) => {
  switch (status) {
    case 1:
      return '#4CAF50'; // Green for "Approve"
    case 2:
      return '#FFC107'; // Yellow for "Pending"
    case 0:
      return '#F44336'; // Red for "Disapprove"
    default:
      return '#F44336'; // Black as a default color
  }
}

export const getBackgroundStatusColor = (status: any) => {
  switch (status) {
    case 1:
      return '#ccffc4'; // Green for "Approve"
    case 2:
      return '#fafaa0'; // Yellow for "Pending"
    case 0:
      return '#fcb6b1'; // Red for "Disapprove"
    default:
      return '#fcb6b1'; // Black as a default color
  }
}

export const getOrderStatusColor = (status: number) => {
  switch (status) {
    case 0:
      return '#F44336'; // Red for "Awaiting approval"
    case 1:
      return '#4CAF50'; // Green for "Order approved"
    case 2:
      return '#FFC107'; // Yellow for "Ready for dispatch / Pickup"
    case 3:
      return '#2196F3'; // Blue for "Dispatched"
    case 4:
      return '#4CAF50'; // Green for "Delivered / Picked up"
    case 5:
      return '#9E9E9E'; // Gray for "Order Cancelled"
    case 6:
      return '#4CAF50'; // Gray for "In process" 
    default:
      return '#000000'; // Default to black for unknown status
  }
};

export const getOrderBackgroundStatusColor = (status: number) => {
  switch (status) {
    case 0:
      return '#fcb6b1'; // Light red for "Awaiting approval"
    case 1:
      return '#ccffc4'; // Light green for "Order approved"
    case 2:
      return '#fafaa0'; // Light yellow for "Ready for dispatch / Pickup"
    case 3:
      return '#b3e5fc'; // Light blue for "Dispatched"
    case 4:
      return '#ccffc4'; // Light green for "Delivered / Picked up"
    case 5:
      return '#e0e0e0'; // Light gray for "Order Cancelled"
    case 6:
      return '#ccffc4'; // Gray for "In process"  
    default:
      return '#ffffff'; // Default to white background for unknown status
  }
};

export const visibilityFilterList = [
  { label: "Visible", value: "1" },
  { label: "Invisible", value: "0" },
];
export const outOfStockFilterList = [
  { label: "In stock product", value: "1" },
  { label: "Out of stock product", value: "0" },
];
export const redirectToPlayStore = () => {
  const playStoreUrl = "https://play.google.com/store/apps/details?id=com.BazaarB2B";
  // const appStoreUrl = "https://apps.apple.com/us/app/app-name/id1234567890"; // Replace with your App Store URL
  const appStoreUrl = "https://apps.apple.com/us/app/id6737983066";
  const storeUrl = Platform.OS === "ios" ? appStoreUrl : playStoreUrl;

  Linking.canOpenURL(storeUrl)
    .then((supported) => {
      if (supported) {
        Linking.openURL(storeUrl);
      } else {
        Alert.alert("Error", `Unable to open the ${Platform.OS === "ios" ? "App Store" : "Play Store"}.`);
      }
    })
    .catch((err) => {

      Alert.alert(
        "Error",
        "An unexpected error occurred while attempting to redirect to the store."
      );
    });
};
