import moment from "moment";
import momentTime from 'moment-timezone';
import { Text } from "react-native";
import { baseURL } from '@envModule';
import ApiService from "../services/ApiService";

import { useFocusEffect } from "@react-navigation/native";
import React, { useRef } from "react";
import { FlatList, ScrollView } from "react-native";

export const BuildQuery = (params: any) =>
  Object.entries(params)
    .filter(([, v]: any) => v !== undefined && v !== null)
    .map(([k, v]: any) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
export const useFlatListScrollToTopOnFocus = () => {
  const flatListRef = useRef<FlatList>(null);

  useFocusEffect(
    React.useCallback(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }, [])
  );

  return flatListRef;
};

export const useScrollViewScrollToTopOnFocus = () => {
  const scrollViewRef = useRef<ScrollView>(null);

  useFocusEffect(
    React.useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: -700, animated: true });
    }, [])
  );

  return scrollViewRef;
};

// helper to safely parse JSON-like strings
export const safeParse = (value: any) => {
  try {
    if (value === null || typeof value === "undefined") return null;
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    if (!trimmed || trimmed === "undefined" || trimmed === "null") return null;
    return JSON.parse(trimmed);
  } catch (e) {
    console.warn("safeParse failed for value:", value, e);
    return null;
  }
};

export const generateRandomId = (length: number) => {
  let result = "";
  let characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result + "-" + new Date().getTime();
};
export const capitalizeFirst = (str: string) =>
  str?.charAt(0).toUpperCase() + str?.slice(1);

export const capitalize = (str: string, splitBy: string) => {
  splitBy = splitBy || " ";
  //split the above string into an array of strings
  //whenever a blank space is encountered
  const arr = str.split(splitBy);
  //loop through each element of the array and capitalize the first letter.
  for (var i = 0; i < arr.length; i++) {
    arr[i] = arr[i]?.charAt(0)?.toUpperCase() + arr[i]?.slice(1);
  }
  //Join all the elements of the array back into a string
  //using a blankspace as a separator
  return arr.join(" ");
};

export const slugify = (str: string) =>
  str
    ?.toLowerCase()
    ?.trim()
    ?.replace(/[^\w\s-]/g, "")
    ?.replace(/[\s_-]+/g, "-")
    ?.replace(/^-+|-+$/g, "");

export function baseEncryptIt(string: any) {
  try {
    if (!isNaN(string) && string !== null && string !== "") {
      string = parseInt(string) + parseInt(string);
    }
    const encodedString = btoa(unescape(encodeURIComponent(string?.toString())));
    return encodedString?.replace(/=+$/, "");
  } catch (err) {
    return 0;
  }
}

export function baseDecryptIt(string: string, mul = null): string | number {
  try {
    // global.atob is guaranteed by the polyfill in index.js
    const decoded = atob(string);
    if (!mul && !isNaN(Number(decoded))) {
      return Number(decoded) / 2;
    }
    return decoded;
  } catch (err) {
    return 0;
  }
}

export function blobToString(blob: any) {
  return blob?.toString("utf-8");
}

export function calculateDaysLeft(expiryDate: any) {
  const today: any = new Date();
  const expiry: any = new Date(expiryDate);
  const timeDiff = expiry - today; // Difference in milliseconds

  if (timeDiff < 0) {
    return 0; // Return 0 if the expiry date has passed
  }
  const daysLeft = Math.floor(Math.abs(timeDiff) / (1000 * 3600 * 24)); // Convert milliseconds to days
  return daysLeft;
}

export const translate = async (setFieldValue: any, field: any, engField: any, deField: any) => {
  const engVal = field[engField]?.trim() || "";
  const deVal = field[deField]?.trim() || "";

  if (engVal === "" && deVal === "") {
    return null;
  }

  // If English is empty but German has content, translate from German to English
  if (engVal === "" && deVal !== "") {
    const res = await ApiService.get(
      `/translate?text=${encodeURIComponent(deVal)}&language=en-us`
    );
    const data = await res.json();
    if (data.status !== 0) {
      setFieldValue(engField, data?.result);
    }
  } else {
    // Translate from English to German
    const res = await ApiService.get(
      `/translate?text=${encodeURIComponent(engVal)}&language=de`
    );
    const data = await res.json();
    if (data.status !== 0) {
      setFieldValue(deField, data?.result);
    }
  }

  return null;
};

export const getDataInfo = (obj: object | string, key: string) => {
  const newObj =
    obj && typeof obj === "string" ? JSON.parse(obj.toLowerCase()) : obj;
  if (newObj) {
    const checked = newObj.find((obj1: object | string) =>
      obj1.hasOwnProperty(key.replace(" ", "-").toLowerCase())
    );
    if (checked) {
      return checked[key.replace(" ", "-").toLowerCase()];
    }
  }
  return null;
};

export const isJson = (str: string) => {
  if (typeof str !== "string") return false;
  str = str.trim();
  if (str.length === 0) return false;
  if (str[0] === "{" && str[str.length - 1] === "}") return true;
  if (str[0] === "[" && str[str.length - 1] === "]") return true;
  return false;
};

export const isJsonValid = (str: string) => {
  try {
    return JSON.parse(str);
  } catch (error) {
    return;
  }
};

export const formatEuropeNumbers = (str: any) => {
  try {
    if (str !== "" && typeof str !== "undefined" && str !== null) {
      const numberValue = Number(str);
      if (!isNaN(numberValue)) {
        return numberValue?.toLocaleString("es-ES", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      } else {
        return "0,00";
      }
    } else {
      return "0,00";
    }
  } catch (error) {
    return "0,00";
  }
};

const orderStatus = (value: any, t: any) => {
  let cases = 0;
  if (typeof value?.orderId === "undefined") {
    cases = 0;
  } else if (value?.changedStatus != null && value?.updatedProducts != null) {
    cases = 3;
  } else if (value?.changedStatus != null && value?.updatedProducts == null) {
    cases = 2;
  } else if (value?.changedStatus == null && value?.updatedProducts != null) {
    cases = 1;
  } else if (
    value?.changedStatus == null &&
    value?.updatedProducts == null
  ) {
    cases = 0;
  }

  switch (cases) {
    case 1:
      return parseMessage(`${t("notificationToDisplay.productOfOrder", {
        orderId: formatId(value?.orderId)
      }) || "Admin has updated the products of your order"} <b>${formatId(value?.orderId)}</b>.`);

    case 2:
      return parseMessage(`${t("notificationToDisplay.changeStatus", {
        orderId: formatId(value?.orderId),
        status: value?.changedStatus
      }) || "Admin has changed the status of your order"} <b>${formatId(value?.orderId)} to ${value?.changedStatus}</b>.`);

    case 3:
      return parseMessage(`${t("notificationToDisplay.madeChanges", {
        orderId: formatId(value?.orderId)
      }) || "Admin has made changes to the product and the status of your order"} <b>${formatId(value?.orderId)}</b>.`);

    default:
      return parseMessage(`${t("notificationToDisplay.ByAdmin") || "Your order has been updated by the admin."}`);
  }
};

export const messageToDisplay = (
  value: any,
  productName: any,
  productSlug: any,
  pathName: any,
  userInfo: any,
  additionalInfo: any,
  t: any
) => {

  switch (value) {
    case 1: // To admin on new user registration.
      return {
        heading: `${t('notificationToDisplay.userRegistered')}`,
        message: parseMessage(`${t('notificationToDisplay.newUser', {
          firstName: userInfo?.firstName,
          lastName: userInfo?.lastName
        })}`),
        image: 'registration',
        path: 'UserAdmin',
      };
    case 2: // To admin that document verification pending.
      return {
        heading: `${t('notificationToDisplay.documentHeading')}`,
        message: `${t('notificationToDisplay.documentPending')}`,
        image: 'documentation',
        path: 'UserAdmin',
      };
    case 3: // To customer that documents verified successfully.
      return {
        heading: `${t('notificationToDisplay.documentHeading')}`,
        message: `${t('notificationToDisplay.documentVerified')}`,
        image: 'documentation',
        path: 'ShoppingWithFilterDrawer',
      };
    case 4: // To admin that customer has requested for the back in stock information of this product.
      return {
        heading: `${t('notificationToDisplay.products')}`,
        message: `${t('notificationToDisplay.productInterest')}`,
        image: 'snack',
        path: '',
      };
    case 5: // To customer that product is back in stock.
      return {
        heading: `${t('notificationToDisplay.products')}`,
        message: parseMessage(`${t('notificationToDisplay.productBackInStock', { productName })}`),
        image: 'snack',
        path: `ProductDetails/${encodeURIComponent(JSON.stringify(productSlug))}`,
      };
    case 6: // To admin that customer has requested for the back in stock information of this product.
      return {
        heading: `${t('notificationToDisplay.products')}`,
        message: parseMessage(`${t('notificationToDisplay.userInquiring', {
          firstName: userInfo?.firstName,
          lastName: userInfo?.lastName,
          productName
        })}`),
        image: 'snack',
        path: '/manage/notifications/inventory',
      };
    case 7: // To customer that your order is updated by admin.
      return {
        heading: `${t('notificationToDisplay.order')}`,
        message: orderStatus(additionalInfo, t),
        image: 'grocery-store',
        path: 'Orders',
      };
    case 8: // To customer that an order has been placed for you by the admin.
      return {
        heading: `${t('notificationToDisplay.order')}`,
        message: parseMessage(
          typeof additionalInfo?.orderId !== 'undefined'
            ? `${t('notificationToDisplay.newOrderPlaced', { orderId: formatId(additionalInfo?.orderId) })}`
            : `${t('notificationToDisplay.newOrderPlaced')}`
        ),
        image: 'grocery-store',
        path: pathName ? `OrderView/${formatId(additionalInfo?.orderId)}` : 'OrderAdmin',
      };
    case 9: // To admin that an order has been placed by customer.
      return {
        heading: `${t('notificationToDisplay.order')}`,
        message: parseMessage(
          typeof additionalInfo?.orderId !== 'undefined'
            ? `${t('notificationToDisplay.orderPlacedByCustomer', {
              firstName: userInfo?.firstName,
              lastName: userInfo?.lastName,
              orderId: formatId(additionalInfo?.orderId)
            })}`
            : `${t('notificationToDisplay.orderPlacedByCustomer', {
              firstName: userInfo?.firstName,
              lastName: userInfo?.lastName
            })}`
        ),
        image: 'grocery-store',
        path: 'OrderAdmin',
      };
    default:
      return {
        heading: `${t('notificationToDisplay.inbox')}`,
        message: `${t('notificationToDisplay.noPendingNotifications')}`,
        image: 'bell',
        path: '',
      };
  }
};


export function formatId(number: number) {
  const length = 6;
  const paddedNumber = String(number).padStart(length, "0");
  return `#${paddedNumber}`;
}

export const roleToDisplay = (value: number) => {
  switch (value) {
    case 0:
      return "Customer";
    case 1:
      return "Admin";
    case 2:
      return "Super Admin";
    case 3:
      return "Sales";
    default:
      return "Customer";
  }
};
export function formatDropshipperId(number: any) {
  const prefix = "DRO";
  const length = 6;
  const paddedNumber = String(number).padStart(length, "0");
  return `${prefix}${paddedNumber}`;
}

export const roles = [
  { label: "Admin", value: 1 },
  { label: "Customer", value: 0 },
  { label: "Dropshipper", value: 4 },
  { label: "Sales", value: 3 },
  { label: "Sales Partner", value: 5 },
];
export const userStatus = [
  { label: "Disapprove", value: 0 },
  { label: "Approve", value: 1 },
  { label: "Pending", value: 2 },
];

export function isValidJSON(jsonString: string) {
  try {
    JSON.parse(jsonString);
    return true;
  } catch (e) {
    return false;
  }
}

export const validateShippingAddress = (address: any): string => {
  // First Name validation
  if (!address?.firstName?.trim()) {
    return "First name is required";
  }

  // Last Name validation
  if (!address?.lastName?.trim()) {
    return "Last name is required";
  }

  // Country validation
  if (!address?.country?.trim()) {
    return "Country is required";
  }

  // Street Address validation
  if (!address?.streetAddress?.trim()) {
    return "Street address is required";
  }

  // Zipcode validation
  if (!address?.zipcode?.trim()) {
    return "Zipcode is required";
  }

  // Town validation
  if (!address?.town?.trim()) {
    return "Town is required";
  }

  // Add more validations as needed...
  return "";
};


export const generateRandomPassword = () => {
  const length = 16;
  const charset =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  return password;
};


export const getRelativeTime = (timestamp: any, t: any) => {
  const now = moment.tz('Europe/Berlin');
  const createdAtMoment = moment.tz(timestamp, 'Europe/Berlin');
  const diffInMinutes = now.diff(createdAtMoment, 'minutes');
  const diffInDays = now.diff(createdAtMoment, 'days');
  const diffInMonths = now.diff(createdAtMoment, 'months');
  const diffInYears = now.diff(createdAtMoment, 'years');

  if (diffInMinutes < 1) {
    return `${t('notificationToDisplay.Justnow') || "Just now"}`;
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} ${t('notificationToDisplay.minutesAgo') || "minutes ago"}`;
  } else if (diffInMinutes < 1440) { // less than 24 hours
    return `${Math.floor(diffInMinutes / 60)} ${t('notificationToDisplay.hoursAgo') || "hours ago"}`;
  } else if (diffInDays < 30) { // less than a month
    return `${diffInDays} ${t('notificationToDisplay.daysAgo') || "days ago"}`;
  } else if (diffInMonths < 12) { // less than a year
    return `${diffInMonths} ${t('notificationToDisplay.monthsAgo') || "months ago"}`;
  } else {
    return `${diffInYears} ${t('notificationToDisplay.yearsAgo') || "years ago"}`;
  }
};


export const generateDayArray = (obj: any) => {
  const startDate = new Date(obj?.startDate);
  const endDate = new Date(obj?.endDate);
  const dayArray = [];
  for (
    let currentDate = startDate;
    currentDate <= endDate;
    currentDate?.setDate(currentDate?.getDate() + 1)
  ) {
    dayArray?.push(currentDate?.getDate());
  }
  return dayArray;
};

export const mapValuesToDays = (orderArray: any, dayArray: any): number[] => {
  if (!Array.isArray(orderArray)) {
    return [];
  }
  const resultArray = dayArray?.map((day: any) => {
    const matchingOrder = orderArray.find((order) => {
      const orderDay = new Date(order?.orderDate)?.getDate();
      return orderDay === day;
    });
    return matchingOrder ? parseInt(matchingOrder?.totalSum) : 0;
  });
  return resultArray;
};

type salesPersonCommissionsType = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  payableAmount: number;
  pendingAmount: number;
  commissionRate: number;
};

export const formatSalesPersonsInfo = (data: salesPersonCommissionsType) => {
  if (!Array.isArray(data)) {
    return [];
  }
  const result: any = {};
  data.forEach((item) => {
    const id = item.id;
    const firstName = item.firstName;
    const lastName = item.lastName;
    const email = item.email;
    const payableAmount = item.commissionsDetails?.paybleAmount || 0;
    const pendingAmount =
      item?.commissionsDetails?.status == 1
        ? item?.commissionsDetails?.paybleAmount
        : 0;
    const commissionRate = item.userRoleDet?.commission || 0;
    if (id !== null) {
      if (result[id] === undefined) {
        result[id] = {
          id: id,
          name: `${firstName}  ${lastName}`,
          email: email,
          commissionsDetails: {
            commissionRate: commissionRate,
            paybleAmount: payableAmount,
            pendingAmount: pendingAmount,
          },
        };
      } else {
        result[id].commissionsDetails.paybleAmount += payableAmount;
        if (item?.commissionsDetails?.status == 1) {
          result[id].commissionsDetails.pendingAmount += pendingAmount;
        }
      }
    }
  });
  const aggregatedData = Object.values(result);
  return aggregatedData;
};

export const removeRepetitions = (data: any) => {
  const uniqueIds = new Set();
  const result: any = [];
  data?.forEach((item: any) => {
    const id = item.id;
    if (!uniqueIds.has(id)) {
      uniqueIds.add(id);
      result.push(item);
    }
  });
  return result;
};

export const formatCommissionOfSalesPersons = (
  data: salesPersonCommissionsType
) => {
  if (!Array.isArray(data)) {
    return [];
  }
  const result: any = {};
  data.forEach((item) => {
    const id = item.id;
    const firstName = item.firstName;
    const lastName = item.lastName;
    const email = item.email;
    const roleName = item?.userRoleDet?.name;
    const payableAmount = item.commissionsDetails?.paybleAmount || 0;
    const pendingAmount =
      item?.commissionsDetails?.status == 1
        ? item.commissionsDetails?.paybleAmount
        : 0;
    const commissionRate = item.userRoleDet?.commission || 0;
    if (id !== null) {
      if (result[id] === undefined) {
        result[id] = {
          id: id,
          name: `${firstName}  ${lastName}`,
          roleName: roleName,
          email: email,
          status: item?.status,
          phoneNumber: item?.phoneNumber,
          commissionsDetails: {
            commissionRate: commissionRate,
            paybleAmount: payableAmount,
            pendingAmount: pendingAmount,
          },
        };
      } else {
        result[id].commissionsDetails.paybleAmount += payableAmount;
        if (item?.commissionsDetails?.status == 1) {
          result[id].commissionsDetails.pendingAmount += pendingAmount;
        }
      }
    }
  });
  const aggregatedData = Object.values(result);
  return aggregatedData;
};

export const isAdmin = (session: any, accessToken: any) => {
  const userRole = session?.user?.role;

  if (accessToken && (userRole == 1 || userRole == 2 || userRole == 3 || userRole == 5)) {
    return true;
  }

  return false;
};

export const calculateSellingPrice = (
  type: any,
  unitPrice: any,
  settingAmount: any
) => {
  if (type == "amt") {
    return Number(unitPrice) + Number(settingAmount);
  } else {
    const percentageAmount = (Number(unitPrice) * Number(settingAmount)) / 100;
    return Number(unitPrice) + percentageAmount;
  }
};

export const calculateInvoice = (order: any, type: any) => {
  const getUnitPrice = (item: any) => {
    if (item?.product?.price?.unit_price) {
      return item.product.price.unit_price;
    }
    if (item?.details?.price?.unit_price) {
      return item.details.price.unit_price;
    }
    return 0; // Default value if neither product nor details contains the price
  };
  const totalInvoiceForShowing =
    order?.productDetails?.length > 0 &&
    order?.productDetails?.reduce((total: any, item: any) => {
      const price =
        calculateSellingPrice(
          order?.adjustmentFactors?.type,
          getUnitPrice(item),
          order?.adjustmentFactors?.value
        )

      const vatOnProduct = Number(
        (Number(price) *
          Number(item?.vat || item?.unitPrice?.taxRatePercentage)) /
        100
      );
      const productTotalAmount = Number(price) + vatOnProduct;
      const itemTotal =
        productTotalAmount * Number(item?.quantityApplied || item?.quantity);
      return total + itemTotal;
    }, 0);

  const totalInvoiceForShowingProduct =
    order?.productDetails?.length > 0 &&
    order?.productDetails?.reduce((total: any, item: any) => {
      const price =
        calculateSellingPrice(
          order?.adjustmentFactors?.type,
          getUnitPrice(item),
          order?.adjustmentFactors?.value
        )
      const itemTotal =
        Number(price) * Number(item?.quantityApplied || item?.quantity);
      return total + itemTotal;
    }, 0);
  const finalShowingAmount = totalInvoiceForShowing?.toFixed(2);
  if (type == "invoiceTotal") {
    return finalShowingAmount;
  } else if (type == "productTotal") {
    return totalInvoiceForShowingProduct;
  } else {
    return 0;
  }
};


export const shareLoginLink = (id: any, identifiers?: any) => {
  if (id === null || typeof id === "undefined" || id === "") {
    return "";
  }
  const expiresAt = Date.now() + 90 * 60 * 1000; // 90 minutes from now
  const payload = { id, expiresAt };
  const finalId = baseEncryptIt(JSON.stringify(payload));
  if (!finalId) {
    return "";
  }
  // const encodedFinalId = encodeURIComponent(String(finalId));
  const base = baseURL || "https://bazaarb2b.de";
  let link = `${base}/login?b2bu=${finalId}`;
  if (identifiers) {
    link += `&identifiers=${encodeURIComponent(String(identifiers))}`;
  }
  return link;
};

export const getImpersonationLoginLink = async (userId: any, identifiers?: any) => {
  if (userId === null || typeof userId === "undefined" || userId === "") {
    return "";
  }
  try {
    const { store } = require("../redux/store");
    const session = store.getState()?.auth?.session;
    const accessToken = session?.user?.accessToken;
    if (accessToken) {
      const config = {
        accessToken: accessToken,
        "x-skip-log": "true",
      };
      const tokenRes = await ApiService.post(
        `/user/generate-impersonation-token`,
        { userId },
        config,
      );
      const tokenData = await tokenRes.json();
      if (tokenData?.status === 1) {
        const base = baseURL || "https://bazaarb2b.de";
        let link = `${base}/login?impersonationToken=${tokenData.token}`;
        if (identifiers) {
          link += `&identifiers=${encodeURIComponent(String(identifiers))}`;
        }
        return link;
      }
    }
  } catch (err) {
    console.error("Failed to generate impersonation login link:", err);
  }
  return shareLoginLink(userId, identifiers);
};

export const parseMessage = (message: any) => {
  const parts = message.split(/(<b>|<\/b>)/g); // Split by <b> and </b> tags
  return parts.map((part: any, index: any) => {
    if (part === '<b>' || part === '</b>') {
      return null; // Ignore the tags themselves
    } else if (parts[index - 1] === '<b>') {
      return (
        <Text key={index} style={{ fontWeight: 'bold' }}>
          {part}
        </Text>
      ); // Apply bold style for text between <b> tags
    } else {
      return <Text key={index}>{part}</Text>; // Normal text
    }
  });
};



// Function to return Berlin time for a given date or the current time if no date is provided
export const convertToBerlinTime = (date = null, format = 'YYYY-MM-DD HH:mm:ss') => {
  const berlinTime = date
    ? momentTime.tz(date, 'Europe/Berlin') // Convert provided date to Berlin time
    : momentTime.tz('Europe/Berlin'); // Default to current time in Berlin
  return berlinTime.format(format);
};

export const hasPermission = (alias: string, permissions: any) => {
  return permissions?.includes(alias);
}
