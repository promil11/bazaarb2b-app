import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { Formik } from "formik";
import moment from 'moment';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Animated, AppState, AppStateStatus, Keyboard, KeyboardAvoidingView, Linking, Modal, PermissionsAndroid, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Mailer from 'react-native-mail';
import { Button, PaperProvider } from 'react-native-paper';
import Svg, { Path } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import Tooltip from "react-native-walkthrough-tooltip";
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from "yup";
import styles from '.';
import { COLOURS } from '../../../../Util/Color';
import { useCollapsibleHeader } from '../../../../Util/useCollapsibleHeader';
import { convertToBerlinTime, formatEuropeNumbers, formatId, hasPermission, removeRepetitions, safeParse, useScrollViewScrollToTopOnFocus, validateShippingAddress } from '../../../../Util/Utilities';
import { generateCode128SvgDataUri } from '../../../../Util/barcode';
import WebBarcodeScanner from '../../../../components/WebBarcodeScanner/WebBarcodeScanner';
import AdminAddressBoxs from '../../../../components/AdminAddressBoxs/AdminAddressBoxs';
import AdminDropdown from '../../../../components/AdminCommonSearch/AdminDropdown';
import CollapsibleHeaderOverlay from '../../../../components/AppHeader/CollapsibleHeaderOverlay';
import Header from '../../../../components/AppHeader/Header';
import BackArrow from '../../../../components/BackArrow/BackArrow';
import AdminLoading from '../../../../components/AdminLoading/AdminLoading';
import ConfirmDialogPopup from '../../../../components/ConfirmDialogPopup/ConfirmDialogPopup';
import CouponApplingForm from '../../../../components/CouponApplingForm/CouponApplingForm';
import CrossIcon from '../../../../components/Icons/Cross/CrossIcon';
import EditPencilIcon from '../../../../components/Icons/EditPencil/EditPencil';
import InfoIcon from '../../../../components/Icons/Info/Info';
import RedoIcon from '../../../../components/Icons/Redo/Redo';
import ProductOrderTable from '../../../../components/ProductOrderTable/ProductOrderTable';
import { orderStatusOption, windowWidth } from '../../../../constants/common.constants';
import { addAddress, getAddressListing, updateAddress } from '../../../../redux/slices/address/addressSlice';
import { getBalancesheetInfo } from '../../../../redux/slices/balanceSheet/balanceSheetSlice';
import { resetCouponInfo } from '../../../../redux/slices/coupon/couponSlice';
import { createNotification } from '../../../../redux/slices/notification/notificationSlice';
import { getInvoice, getShippingRules } from '../../../../redux/slices/order/orderSlice';
import { AppDispatch, RootState } from '../../../../redux/store';
import ApiService from '../../../../services/ApiService';
import CreateLexOfficeInvoice from "../_component/CreateLexOfficeInvoice"
import { getInvoiceSummary } from '../../../../services/invoiceCalculations';
import { getAdminOrderProducts } from '../../../../redux/slices/productSlice/productSlice';
import { salesPersonsCommission } from '../../../../redux/slices/userSlice/userSlice';

// Replace with your actual Scandit license key from https://ssl.scandit.com/dashboard/sign-in
const SCANDIT_LICENSE_KEY = 'Aq73fhXyMtITObNEm9rqXN4SbsDgLEBj2jTauEIbYnvqVSb5oFc0iZ5qtSKOGzx7kipzCTZAfJ3rc5rr/gwaebZRfkj7WMnhlmW2THUDi1sfFY+yJBnU/wgxS2gWMSdIPmPFF6ZEMYLnedADIUMKBAtiez/yK3djUk5d0Ph0cOi5dhOKaV0N8yQIsmEQesswlUgNtCRnFtr+CGOf0npQ/FUNsDtKT/E/iG327+p7iER2X+abhG7cqDMMl69jV7FRagO5b19plYbNOm33QVvhhc9pMw1OC7kCiSH55StwVspKcyDcw1vucW8UG/r5aB4HuGuwfwREZNpRVvSCMQAKW/RzE/pZbdHzaE9aEqNN3m65cOdZHWlQoXlzTNPMF55OIHRJewhvsCd6cV/90GutqaN9mc+Ubgd503VGe59V8BIFV4BDf03+/nh+DMEtQaWwlGywvl9vW+qsZiqYx0DSKrEzDu8FfU8zP0jlq1pgB2HwCQpxhHfuHQdf5/prY38CeHUbOnojMRg/bpY+KV3sPI1x3nCyN+PWDGq+jGdSxxpQPDPaIkQUWghfpd/HchsJMXHsLAZ561yIZAHArlV+id0KaUvpbQAM03rFImlaJN+5Mgvfjw7kmgASwkTmDfCGMGUklWt41DWeGGwY9UZMMJxHaS0NSWRLJmNO9L9rvhVcQg3pBEVq+R8STjLYRM2EK19bCEp40NuEYfaUcmH3dqkB0/lGXn8MiBi9/wRjJV8iXADo40QpS9tdGnD3Z2Q531hFngZ990jtUNMJizRYAHF1S5QVZVYnDVfjNbRCV7mEYezXQzJPMN9itDRmViUIw0gcEWt7pOIBTiHVG103Wct3WyvFcpDjsz+DjG9+k1tkEaPfY3s/tiB1eh4QYEvCkkoOEDt5M4mGdWyB61B+YJta2UuqP59hGlwqzUtatsCIaJdR+EgW/yV9HRVuQI6qXCXEIKgBt1zYKOWSSGnVWWJKe6r0EGT54QItwYnLG1ueuUzLKEXZ/3Ox+2yWWYQj5XJq3duujTEvOsifhClCLF3aRihA3a8dh/OK4WHO8ZNVQRhXBP6DI/IMYAIyVV9Zl1ql/Qmo2kkTcnmfxF3XQ2A2KK1CmzfszKguXY3qVh480mGi12Vd6j0PV1EjcYAoJtwH5Z0ecqn0muRQIscZZOZgbz8m9NGB2rpXtrr/S5jHsnKs5UVxFUYUBcf1RTlCHBlXkNVkbzBryfPiGx1VUHx8eTl69hn4aIokZ9eu98ATounV8tCuquzovEEhcR0i1g3t/gX2madu9x7S1bmLRBzs0OjVkjd2ZDe832oY7iKofHVEYJSBRF+eZP0eZ6+ciKW0zQV5Sf4PLUOZWXDUFyPWrxJkNgU/GVgr0T7VqqxJmdW4yMPkBP7uyhSbxk96yegcqQuXKKbWNm/uA1MrqROARJvN/akjt0qMQyms2mQbusFNUhmrNL9PeaZxwmbfaR2wK0gxApWamGO4oEpZttQMf5Qj9LpUalLlNFujG7mD2ZDGKzMY3F9l3J8GvavDVygnL4hNFsi28HDB/J051N3jjU1I05QGjyBRnklMnaGTcE6pvf1hV2Q+T7VCZ2DARk5PV8I89G96IKL63rUNj02f6zLuOzvME2uXes1MRWPNeCiRuQr5caA9HNEOp06ru7AQBIyj7Nc=';

const OrderCreate = ({ route }: any) => {
    // const insets = useSafeAreaInsets();
    const toast = useToast();
    const { t } = useTranslation()
    const isFocused = useIsFocused();
    const dispatch: AppDispatch = useDispatch();
    const [oldState, setOldState] = useState([]);
    const [emailTo, setEmailTo] = useState("");
    const [order, setOrder] = useState<any>(null)
    const [higlight, setHiglight] = useState("");
    const [error, setError] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [userList, setUserList] = useState<any>([])
    const [priceError, setPriceError] = useState(null);
    const [productList, setProductList] = useState([]);
    const [finalVatOnProduct, setFinalVatOnProduct] = useState<any>();
    const [totalInvoice, setTotalInvoice] = useState(0);
    const { orderId, randomValue,
        setSalesePersons,
        setUserFilter,
        setArchive, setSearchText,
        setSearchParam, setOrderStatus: orderStatusFromFilter,
        setYearFilter, RefreshList } = route.params || {};
    const [finalCalculation, setFinalCalculation] = useState({
        pFand: 0,
        kastenpfand: 0,
        shippingFee: order?.shippingFee || 0,
        totalInvoice: 0,
        couponDiscount: 0,
        shippingFeeApplicableAmount: 0,
        finalVatOnProduct: 0,
    });
    const [productLoading, setProductLoading] = useState(false);
    const [productsFetched, setProductsFetched] = useState(false);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [categoryList, setCategoryList] = useState([])
    const [carbonCopyTo, setCarbonCopyTo] = useState("");
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [myOrderList, setMyOrderList] = useState<any>([]);
    const scrollViewRef = useScrollViewScrollToTopOnFocus();
    const [quantityText, setQuantityText] = useState<any>(1)
    const [visibleDialog, setVisibleDialog] = useState(false)
    const [orderStatus, setOrderStatus] = useState<any>(null)
    const [loadingSubmit, setLoadingSubmit] = useState(false);

    const [tooltipVisible, setTooltipVisible] = useState(false);
    const [invoiceLoading, setInvoiceLoading] = useState(false);
    const navigation = useNavigation<DrawerNavigationProp<any>>();
    const [iniOrderStatus, setIniOrderStatus] = useState<any>(null);
    const [showConfirmAlert, setShowConfirmAlert] = useState(false);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [sendInvoiceInMail, setSendInvoiceInMail] = useState<any>(null);
    const { session } = useSelector((state: RootState) => state?.auth);
    const [modifyAddressAlert, setModifyAddressAlert] = useState(true);
    const { address } = useSelector((state: RootState) => state?.address);
    const [showInputs, setShowInputs] = useState<any>(order ? false : true);
    const [shippingFee, setShippingFee] = useState(order?.shippingFee || 0);
    const coupon = useSelector((state: RootState) => state.coupon.couponInfo);
    const [couponInfo, setCouponInfo] = useState<any>(coupon ? coupon : null);
    const [visibleEditConfirmation, setVisibleEditConfirmation] = useState(false)
    const [shippingFeeApplicableAmount, setShippingFeeApplicableAmount] = useState(0);
    const { invoice }: any = useSelector((state: RootState) => state.order);
    const [emailToError, setEmailToError] = useState("");
    const [pFand, setpFand] = useState(0);
    const [showScanner, setShowScanner] = useState(false);
    const setFieldValueRef = useRef<((field: string, value: any) => void) | undefined>(undefined);
    const valuesRef = useRef<any>({});
    const handleSubmitRef = useRef<any>(null);
    const stableOnAutoSubmit = useCallback(
        (updateList: any, sfv: any) =>
            handleSubmitRef.current?.(valuesRef.current, updateList, "avdNav", sfv),
        []
    );
    const balancesheetInfo: any = useSelector(
        (state: RootState) => state.balancesheet.balancesheetInfo
    );
    const invoiceSummary = getInvoiceSummary(invoice);
    const orderInfo = useSelector((state: RootState) => state?.order?.orderInfo)
    const [hasPermissionCamera, setHasPermissionCamera] = useState(false);
    // const [isPaidOrder, setIsPaidOrder] = useState(false);
    const isPaidOrder = balancesheetInfo?.length > 1;

    const { salesPersonsCommissions } = useSelector((state: RootState) => state?.user);
    const salesPersons = useMemo(() => {
        if (!Array.isArray(salesPersonsCommissions)) return [];

        let mapped = salesPersonsCommissions.map((user: any) => ({
            id: user?.id,
            label: `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Salesperson",
            value: user?.id,
            status: user?.status,
        }));

        mapped = removeRepetitions(mapped);
        return mapped.sort((a: any, b: any) => a.label.localeCompare(b.label));
    }, [salesPersonsCommissions]);
    useEffect(() => {
        const requestPermission = async () => {
            if (Platform.OS === 'android') {
                try {
                    const result = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.CAMERA,
                        {
                            title: 'Camera Permission',
                            message: 'This app needs access to your camera to scan barcodes.',
                            buttonNeutral: 'Ask Me Later',
                            buttonNegative: 'Cancel',
                            buttonPositive: 'OK',
                        }
                    );
                    setHasPermissionCamera(result === PermissionsAndroid.RESULTS.GRANTED);
                } catch {
                    setHasPermissionCamera(false);
                }
            } else {
                // iOS: Scandit SDK triggers the system permission prompt automatically
                setHasPermissionCamera(true);
            }
        };
        requestPermission();
    }, []);


    useEffect(() => {
        const subscription = AppState.addEventListener(
            'change',
            (nextState: AppStateStatus) => {
                if (nextState === 'active') {
                    checkCameraPermission();
                }
            }
        );

        return () => subscription.remove();
    }, []);


    useEffect(() => {
        if (showScanner) {
            checkCameraPermission();
        }
    }, [showScanner]);

    useEffect(() => {
        if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
                "x-skip-log": true,
            };
            dispatch(salesPersonsCommission({ config }));
        }
    }, [session?.user?.accessToken, dispatch]);

    const checkCameraPermission = async () => {
        if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
            setHasPermissionCamera(granted);
        } else {
            setHasPermissionCamera(true);
        }
    };
    let selectedUserAddressDetails: any = null
    const getAddress = useCallback(
        (type: any) => {
            selectedUserAddressDetails = safeParse(order?.addressDetails);
            if (order && modifyAddressAlert) {
                return (
                    selectedUserAddressDetails?.[
                    type === 1 ? "shippingAddress" : "billingAddress"
                    ] ||
                    selectedUserAddressDetails ||
                    null
                );
            }

            return Array.isArray(address)
                ? address.find(
                    (item) =>
                        Number(item?.addressType) === type &&
                        Number(item?.isDefault) === 1,
                )
                : null;
        },
        [address, order, modifyAddressAlert],
    );

    //comment: This useEffect is using for fetch invoice by particular ID (OrderId)
    useEffect(() => {
        if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
            };
            dispatch(getInvoice({ orderId, config })).unwrap().then((response) => {
            })
        }
    }, [session?.user?.accessToken, orderId, randomValue]);

    //@ts-ignore
    const [additionalUpdates, setAdditionalUpdates] = useState({ changedStatus: null, updatedProducts: null });
    const isAdmin = session?.userDetails?.userRole === 2 || session?.userDetails?.userRole === 1;
    const shippingRules: any = useSelector((state: RootState) => state?.order.shippingRules);
    // const [shippingAddress, setShippingAddress] = useState(
    //     order ? selectedUserAddressDetails?.shippingAddress : address && address.length > 0 && address.find((key) => key?.addressType == 1 && key?.isDefault == 1)
    // );
    // const [BillingAddress, setBillingAddress] = useState(
    //     order ? selectedUserAddressDetails?.billingAddress : address && address.length > 0 && address.find((key) => key?.addressType == 2 && key?.isDefault == 1)
    // );
    const [shippingAddress, setShippingAddress] = useState(null);
    const [BillingAddress, setBillingAddress] = useState(() =>
        order ? getAddress(2) : null,
    );
    const isGermanyBillingAddress = useMemo(() => {
        const countryValue = String(
            BillingAddress?.country || BillingAddress?.countryCode || "",
        )
            .trim()
            .toUpperCase();
        return countryValue === "DE" || countryValue === "GERMANY";
    }, [BillingAddress?.country, BillingAddress?.countryCode]);

    const [userSelected, setUserSelected] = useState<any>(order && order?.userId && userList.length > 0
        ? userList.find((item: any) => item?.value == order?.userId) : null);

    const getFilteredOptions = useCallback(() => {
        if (order?.status === 0) {
            const allowed = isAdmin ? [0, 1, 5, 6] : [0, 1];
            return orderStatusOption?.filter((opt) => allowed.includes(opt.value));
        }
        const allowed = [0, 1, 2, 3, 4, 5, 6];
        const finalOption = orderStatusOption?.filter((opt) =>
            allowed.includes(opt.value),
        );
        if (isAdmin) return finalOption;
        return finalOption?.filter((opt) => opt.value !== 5);
    }, [order?.status, isAdmin]);

    const statusList = useMemo(() => getFilteredOptions(), [getFilteredOptions]);

    const removeEmojis = (input: any) => {
        return input.replace(
            /[\u203C-\u3299]|[\uD83C][\uDC00-\uDFFF]|[\uD83D][\uDC00-\uDFFF]|[\uD83E][\uDD00-\uDDFF]/g,
            ''
        );
    };
    useEffect(() => {
        if (!address) return;
        setShippingAddress(getAddress(1));
        setBillingAddress(getAddress(2));
    }, [address, order, modifyAddressAlert, userSelected, getAddress]);

    const isAnAssigedOrder =
        session?.userDetails?.userRole === 3 &&
        order?.salesPersonId === session?.user?.userId;

    // useEffect(() => {
    //     setIsPaidOrder(balancesheetInfo?.length > 1)
    // }, [orderId, order, userSelected, showInputs])



    //comment: this is initial values of edit and create order page form 
    const initialValues = useMemo(() => ({
        userId:
            order && order?.userId && userList.length > 0
                ? userList?.find((item: any) => item?.value == order?.userId)
                : null,
        salesPersonId:
            order && order?.salesPersonId
                ? {
                    label: `${order?.salesPersonDetails?.firstName || ""} ${order?.salesPersonDetails?.lastName || ""}`.trim() || "Salesperson",
                    value: order?.salesPersonId,
                }
                : null,
        invoiceTotal: order && order?.invoiceTotal ? order?.invoiceTotal : 0,
        categoryId: "",
        remark: order && order?.remark ? order?.remark : "",
        customerComments:
            order && order?.customerComments ? order?.customerComments : "",
        // status:1,
        productDetails: oldState?.length > 0 ? oldState : [],
        shippingFee: order ? order?.shippingFee : 0,
        status:
            order && order?.status
                ? statusList.find((item) => item?.value == order?.status)
                : { label: "Awaiting approval", value: 0 },
    }), [order, userList, oldState, statusList]);

    const getShippingFeeForAmount = useCallback(
        (applicableAmount: any) => {
            const normalizedAmount = Number(applicableAmount) || 0;
            const rules = shippingRules?.ruleset?.rules || [];
            const overlappingRule = rules.find(
                (rule: any) =>
                    normalizedAmount > 0 &&
                    Number(rule?.min) <= normalizedAmount &&
                    Number(rule?.max) >= normalizedAmount,
            );
            return Number(overlappingRule?.cost) || 0;
        },
        [shippingRules],
    );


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
                ${(product?.details?.pfand !== undefined && product?.details?.pfand !== null
                            ? Number(product.details.pfand) > 0
                            : (product?.details?.cent === 0.25 || product?.details?.cent === '0.25' || (Number(product?.details?.cent) > 0 && product?.details?.cent !== 1 && product?.details?.cent !== '1')))
                            ? `<div>€${formatEuropeNumbers(Number(product?.details?.pfand !== undefined && product?.details?.pfand !== null ? product.details.pfand : 0.25).toFixed(4))} x ${product?.details?.unitCount}</div>`
                            : '<div>0</div>'
                        }    
                 ${(product?.details?.isKastenpfandEnabled === true || product?.details?.isKastenpfandEnabled === 1) && Number(product?.details?.kastenpfand || 0) > 0
                            ? `<div style="font-size: 9px; color: #555; margin-top: 2px;">Kastenpfand: €${formatEuropeNumbers(Number(product.details.kastenpfand).toFixed(4))}</div>`
                            : ''
                        }
              <div >€${formatEuropeNumbers(
                            lineItem.lineNetAmount
                        )}</div>
              ${invoiceSummary.showVatColumns
                            ? `
                    <div>
                      ${lineItem.taxRatePercentage}%
                    </div>
                    <div>
                      €${formatEuropeNumbers(
                                lineItem.lineGrossAmount
                            )}
                    </div>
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
    const sendInvoiceThroughMail = async () => {
        setLoading(true);

        try {
            // 1. Generate PDF
            const { filePath } = await RNHTMLtoPDF.convert({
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
                    )}:</span> <span class="value">€${formatEuropeNumbers(invoiceSummary.subtotalBeforeDiscount?.toFixed(3))}</span></div>
                                ${invoiceSummary.totalTaxAmount > 0
                        ? `<div>
                            <span>${t("common.tax")}:</span>
                            <span class="value">
                              €${formatEuropeNumbers(invoiceSummary.totalTaxAmount?.toFixed(3))}
                            </span>
                          </div>`
                        : ""
                    }
                                ${invoiceSummary.pfandAmount > 0
                        ? `<div>
                            <span>Pfand:</span>
                            <span class="value">
                              €${formatEuropeNumbers(invoiceSummary.pfandAmount?.toFixed(3))}
                            </span>
                          </div>`
                        : ""
                    }
                                ${invoiceSummary.kastenpfandAmount > 0
                        ? `<div>
                            <span>Kastenpfand:</span>
                            <span class="value">
                              €${formatEuropeNumbers(invoiceSummary.kastenpfandAmount?.toFixed(3))}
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
                    )}:</span> <span class="value">€${formatEuropeNumbers(
                        invoiceSummary.subtotalNetAfterDiscount?.toFixed(3)
                    )}</span></div>
                                ${invoiceSummary.totalDiscountAmount > 0
                        ? `<div>
                            <span>${t("orderPage.Details.Discount")}:</span>
                            <span class="value">
                              €${formatEuropeNumbers(invoiceSummary.totalDiscountAmount?.toFixed(3))}
                            </span>
                          </div>`
                        : ""
                    }
                                <div><span>${t(
                        "common.grandTotal"
                    )}:</span> <span class="value">€${formatEuropeNumbers(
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
                fileName: 'Invoice',
                base64: false,
            })
            if (!filePath) {
                Alert.alert('Error', 'Failed to create PDF');
                return;
            }

            // 2. Send Email with Attachment
            Mailer.mail(
                {
                    subject: 'Invoice from Bazaar',
                    recipients: emailTo ? [emailTo] : [],
                    ccRecipients: carbonCopyTo ? [carbonCopyTo] : [],
                    body: 'Please find attached your invoice.',
                    isHTML: true,
                    attachments: [
                        {
                            path: filePath, // The absolute path of the file from RNHTMLtoPDF
                            type: 'pdf',
                            name: 'Invoice.pdf',
                        },
                    ],
                },
                (error, event) => {
                    setLoading(false);
                    if (error) {
                        Alert.alert('Error', 'Failed to send email');
                    } else if (event === 'cancelled') {
                        Alert.alert('Info', 'Email sending was cancelled');
                    } else {
                        Alert.alert('Success', 'Email sent successfully');
                    }
                }
            );

            setCarbonCopyTo("")
            setEmailTo("")
        } catch (error: any) {
            setLoading(false);
            Alert.alert(
                "Network Error",
                "Something went wrong. Please try again.",
                [
                    {
                        text: "Cancel",
                        style: "cancel",
                        onPress: () => { },
                    },
                    {
                        text: "Retry",
                        onPress: () => {
                            sendInvoiceThroughMail();
                        },
                    },
                ]
            );

        }
    };

    //comment: This UseEffect is using for user selected input field
    useEffect(() => {
        setShippingFee(order?.shippingFee || 0)
        setShowInputs(order ? false : true)
        setUserSelected(order && order?.userId && userList.length > 0
            ? userList.find((item: any) => item?.value == order?.userId)
            : null)
        if (order?.shippingFee != null) {
            setFinalCalculation((prev) => ({
                ...prev,
                shippingFee: Number(order.shippingFee) || 0,
            }))
        }
    }, [order, userList])

    //comment: This UseEffect is using for fetching details by dispatch getShippingRules, getAddressListing reducer functions
    useEffect(() => {

        if (session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
            };
            let userId = userSelected?.value || null;
            dispatch(getShippingRules({ config, roleId: userSelected?.roleId }))?.unwrap()?.then((res) => {
            });
            if (userSelected?.value) {
                setIsAddressLoading(true);
                dispatch(getAddressListing({ config, userId }))
                    .unwrap()
                    .finally(() => setIsAddressLoading(false));
            }
        }
    }, [session, userSelected?.value]);

    //comment: This UseEffect is using for calling getCategories, getUsers, getOrders functions and set there values in state variables
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const config = session?.user?.accessToken
                    ? { accessToken: session?.user?.accessToken }
                    : null;

                const orderPromise = config && typeof orderId !== "undefined"
                    ? getOrders(orderId, config)
                    : Promise.resolve(null);
                const usersPromise = config
                    ? getUsers({ config })
                    : Promise.resolve(null);
                const categoriesPromise = getCategories();

                // Dismiss the loading spinner as soon as the order data arrives,
                // without waiting for users/categories to finish.
                if (config && typeof orderId !== "undefined") {
                    orderPromise.then((orderData: any) => {
                        if (orderData) {
                            setOrder(orderData);
                            setIsLoading(false);
                        }
                    });
                }

                const [, rawUserList, CategoryDataList] = await Promise.all([
                    orderPromise,
                    usersPromise,
                    categoriesPromise,
                ]);

                if (Array.isArray(rawUserList)) {
                    const userListDataResult = Array.from(
                        new Map(
                            rawUserList
                                ?.filter((data: any) => data?.userRoleDet?.isAdmin == 0 || data?.userRoleDet?.isAdmin == 4)
                                ?.filter((data: any) => data?.status == 1)
                                ?.map((data: any) => ({
                                    label: `${data?.firstName} ${data?.lastName}`,
                                    value: data?.id,
                                    number: data?.phoneNumber,
                                    role: data?.userRoleDet?.name.replace(" ", "_"),
                                    roleId: data?.userRoleDet?.id,
                                    email: data?.email,
                                }))
                                .map((item: any) => [item.email, item])
                        ).values()
                    ).sort((a: any, b: any) => a.label.localeCompare(b.label));
                    setUserList(userListDataResult);
                }

                if (Array.isArray(CategoryDataList)) {
                    const categoryListDataResult: any = CategoryDataList?.map((data: any) => ({
                        label: data?.name,
                        value: data?.id,
                    }));
                    setCategoryList(categoryListDataResult);
                }
            } catch (error) {

            } finally {
                setIsLoading(false);
            }
        }
        fetchData()

    }, [orderInfo])

    // Reset product cache when the selected user changes so a new role-based price fetch is triggered.
    // useEffect(() => {
    //     setProductList([]);
    //     setProductsFetched(false);
    // }, [userSelected?.value, userSelected?.roleId]);

    //comment: This USeEffect is using for set there values in state variables by find operation in statuslist
    useEffect(() => {
        setOrderStatus(
            order && statusList.length > 0
                ? statusList?.find((item) => item?.value == order?.status)
                : 1
        );
        setIniOrderStatus(
            order && statusList.length > 0
                ? statusList?.find((item) => item?.value == order?.status)
                : 1
        );
        if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
                "x-skip-log": true,
            };
            if (order) {
                dispatch(
                    getBalancesheetInfo({
                        config,
                        orderId: order?.id,
                    })
                );
            }
        }
    }, [order, statusList.length, session]);

    //comment: This functionality is using for reload shipping fee and set to default shipping Fee
    const handleReloadFee = useCallback(
        () => {
            if (!session?.user?.accessToken) return;
            const config = { accessToken: session?.user?.accessToken };
            const nextApplicableAmount = finalCalculation?.shippingFeeApplicableAmount ?? 0;
            dispatch(getShippingRules({ config, roleId: userSelected?.roleId }))
                .unwrap()
                .then((freshRules: any) => {
                    const rules = freshRules?.data?.ruleset?.rules || [];
                    const overlappingRule = rules.find(
                        (rule: any) =>
                            nextApplicableAmount > 0 &&
                            Number(rule?.min) <= nextApplicableAmount &&
                            Number(rule?.max) >= nextApplicableAmount,
                    );
                    setFinalCalculation((prev) => ({
                        ...prev,
                        shippingFeeApplicableAmount: nextApplicableAmount,
                        shippingFee: Number(overlappingRule?.cost) || 0,
                    }));
                })
                .catch(() => {
                    // Fallback to cached rules if refetch fails
                    setFinalCalculation((prev) => ({
                        ...prev,
                        shippingFeeApplicableAmount: nextApplicableAmount,
                        shippingFee: getShippingFeeForAmount(nextApplicableAmount),
                    }));
                });
        },
        [
            finalCalculation?.shippingFeeApplicableAmount,
            session?.user?.accessToken,
            userSelected?.roleId,
            dispatch,
            getShippingFeeForAmount,
        ],
    );


    //comment: This USeEffect is using for calculate "invoice total" from myorderlist and "product Discount" from couponInfo set those values in state variables
    useEffect(() => {
        if (coupon) setCouponInfo(coupon);
    }, [coupon]);

    // //comment: This USeEffect is using for getproduct list also calculate order item object with all info related to order also set values in state variables
    useEffect(() => {
        (userSelected || orderId) && getProductList();
        if ((order?.id && order?.productDetails?.length > 0) ||
            session?.userDetails?.userRole == 5) {
            const currentRole = userSelected?.roleId;
            const listData = order?.productDetails.map((key: any, i: any) => {
                const priceArray = key?.product?.price || {};
                const userRolePrice = Array.isArray(priceArray)
                    ? priceArray[currentRole] || priceArray["0"] || {}
                    : {};

                const price =
                    userRolePrice?.discount_unit_price ||
                    userRolePrice?.unit_price ||
                    key?.price ||
                    0;
                const OriginalPrice =
                    userRolePrice?.total_price ||
                    key?.product?.price?.total_price ||
                    0;
                const minimumQuantity = userRolePrice?.minimum_unit || 1;
                const maximumQuantity = userRolePrice?.maximum_unit || "";
                const steps = userRolePrice?.step || 1;

                return {
                    key: i,
                    id: key?.id,
                    price: key?.price || price,
                    OriginalPrice: OriginalPrice,
                    quantity: key?.quantityApplied || 0,
                    minimumQuantity: minimumQuantity || 1,
                    maximumQuantity: maximumQuantity || "",
                    steps: steps || 1,
                    categorySlug: key?.product?.categoryInfo?.categorySlug || null,
                    name: key?.product?.name,
                    value: key?.product?.id,
                    originalVat: key?.vat || 0,
                    vat: getApplicableVat({ originalVat: key?.vat }),
                    priceBlobData: key?.details?.price || userRolePrice,
                    unitCount: key?.details?.unitCount || key?.product?.unitCount,
                    cent: (key?.details?.cent === 0 || key?.details?.cent === '0' || key?.details?.cent === 0.25 || key?.details?.cent === '0.25') ? key?.product?.cent : 1,
                    pfand: key?.details?.pfand !== undefined ? key.details.pfand : key?.product?.pfand,
                    vatOnPfand: key?.details?.vatOnPfand !== undefined ? key.details.vatOnPfand : key?.product?.vatOnPfand,
                    isKastenpfandEnabled: key?.details?.isKastenpfandEnabled !== undefined ? key.details.isKastenpfandEnabled : key?.product?.isKastenpfandEnabled,
                    kastenpfand: key?.details?.kastenpfand !== undefined ? key.details.kastenpfand : key?.product?.kastenpfand,
                    vatOnKastenpfand: key?.details?.vatOnKastenpfand !== undefined ? key.details.vatOnKastenpfand : key?.product?.vatOnKastenpfand,
                    images: key?.product?.images,
                    orderProductDate: key?.details?.orderProductDate || null,
                    salesPersonId: key?.salesPersonId || 0,
                };
            });
            setMyOrderList(listData);
            setOldState(listData);
            setCouponInfo(
                order?.couponInfo && order?.couponInfo?.trim() !== ""
                    ? JSON.parse(order?.couponInfo)
                    : null
            );
        }
    }, [order, userSelected, productsFetched, dispatch, session?.user?.accessToken]);

    //comment: This USeEffect is using for set state variable of shipping  and billing address
    // useEffect(() => {
    //     setShippingAddress(
    //         order && modifyAddressAlert
    //             ? selectedUserAddressDetails?.shippingAddress ||
    //             selectedUserAddressDetails
    //             : address && address.length > 0 && address.find((key) => key?.addressType == 1 && key?.isDefault == 1)
    //     );

    //     setBillingAddress(
    //         order && modifyAddressAlert
    //             ? selectedUserAddressDetails?.billingAddress ||
    //             selectedUserAddressDetails
    //             : address && address.length > 0 && address.find((key) => key?.addressType == 2 && key?.isDefault == 1)
    //     );
    // }, [address, order]);

    const getApplicableVat = useCallback(
        (item: any) => {
            if (BillingAddress?.country !== "DE") return 0;
            return Number(item?.originalVat ?? item?.vat) || 0;
        },
        [BillingAddress?.country],
    );

    //comment: This USeEffect is using for calaculate total invoice for products, product discount and also fetch product in alphabetically aseccnding order

    // const calculateTotalValue = () => {
    //     setLoadingSubmit(true);
    //     let finalVatOnProductTemp = 0;
    //     const totalInvoice =
    //         myOrderList?.length > 0 &&
    //         myOrderList?.reduce((total: any, item: any) => {
    //             const vat = BillingAddress?.country === "DE" ? Number(item?.vat) : 0;

    //             // const vatOnProduct = Number(
    //             //     (Number(item?.price) * Number(vat ? vat : 0)) / 100
    //             // );
    //             // const productTotalAmount = Number(item?.price) + vatOnProduct;
    //             // const itemTotal = productTotalAmount * Number(item?.quantity);
    //             const activeCoupon = coupon || safeParse(couponInfo) || safeParse(order?.couponInfo);
    //             const productDiscount = activeCoupon
    //                 ? ((Number(item?.price)) * (Number(activeCoupon?.discountValue) || 0)) / 100 // Ensure we don't get NaN when discountValue is null or undefined
    //                 : 0;
    //             const discountedPrice = ((Number(item?.price)) - productDiscount) * item?.quantity; // Discounted price after applying discount
    //             const priceForVatCalculation = activeCoupon
    //                 ? discountedPrice
    //                 : (Number(item?.price)) * item?.quantity; // Decide if VAT should be calculated on discounted price or original price

    //             // Calculate VAT based on the price after discount (if applicable) or the original price
    //             let vatOnProductTotal =
    //                 vat > 0 ? (priceForVatCalculation * vat) / 100 : 0;

    //             // Accumulate VAT on product
    //             finalVatOnProductTemp += vatOnProductTotal;
    //             setFinalVatOnProduct(finalVatOnProductTemp)
    //             const vatOnProduct = Number(
    //                 (Number(item?.price) * Number(vat ? vat : 0)) / 100
    //             );
    //             const productTotalAmount = Number(item?.price) + vatOnProduct;
    //             const itemTotal = productTotalAmount * Number(item?.quantity);
    //             return total + itemTotal;
    //         }, 0);
    //     const totalInvoiceForProduct =
    //         myOrderList?.length > 0 &&
    //         myOrderList?.reduce((total: any, item: any) => {
    //             const itemTotal = Number(item?.price) * Number(item?.quantity);
    //             return total + itemTotal;
    //         }, 0);
    //     const totalPfand =
    //         myOrderList?.length > 0 &&
    //         myOrderList?.reduce((total: any, item: any) => {
    //             const itemTotal = item?.cent ? parseFloat(item?.unitCount) * 0.25 * item?.quantity : 0;
    //             return total + itemTotal;
    //         }, 0);
    //     const productDiscount =
    //         couponInfo?.discountType === "per"
    //             ? (totalInvoiceForProduct * Number(couponInfo?.discountValue)) / 100
    //             : couponInfo?.discountValue || 0;
    //     const finalAmount =
    //         session?.userDetails?.userRole != 5 && (totalInvoiceForProduct >= couponInfo?.validAfterAmt)
    //             ? totalInvoice - productDiscount
    //             : totalInvoice;
    //     setCouponDiscount(!isNaN(productDiscount) && (totalInvoiceForProduct >= couponInfo?.validAfterAmt) ? productDiscount : 0);
    //     setTotalInvoice(!isNaN(finalAmount) ? finalAmount : 0);
    //     setpFand(totalPfand);
    //     setLoadingSubmit(false);
    // };

    const calculateTotalValue = useCallback(
        (orderItems: any, appliedCoupon: any) => {
            if (!orderItems?.length) {
                setFinalCalculation((prev) => ({
                    ...prev,
                    pFand: 0,
                    kastenpfand: 0,
                    totalInvoice: 0,
                    couponDiscount: 0,
                    shippingFeeApplicableAmount: 0,
                    finalVatOnProduct: 0,
                    shippingFee: order ? prev.shippingFee : 0,
                }));
                return;
            }

            const lineItems = orderItems.map((item: any) => {
                const isVapesGas = item?.categorySlug === "vapes-gas";
                return {
                    product: { excludeFromCoupon: isVapesGas },
                    name: item?.name,
                    quantity: Number(item?.quantity) || 0,
                    unitPrice: {
                        netAmount: Number(item?.price) || 0,
                        taxRatePercentage: getApplicableVat(item),
                    },
                    discountPercentage:
                        appliedCoupon?.discountType === "per" && !isVapesGas
                            ? Number(appliedCoupon?.discountValue) || 0
                            : 0,
                }
            });

            const pfandNetAmount = orderItems.reduce((sum: any, item: any) => {
                const isPfandApplicable =
                    item?.pfand !== undefined && item?.pfand !== null
                        ? Number(item.pfand) > 0
                        : (item?.cent === 0.25 || item?.cent === "0.25" || (Number(item?.cent) > 0 && item?.cent !== 1 && item?.cent !== "1"));
                if (!isPfandApplicable) return sum;
                const pfandPerUnit = Number(
                    item?.pfand !== undefined && item?.pfand !== null
                        ? item.pfand
                        : 0.25
                );
                return (
                    sum +
                    pfandPerUnit *
                    (Number(item?.unitCount) || 0) *
                    (Number(item?.quantity) || 0)
                );
            }, 0);

            const pfandVatRate = orderItems.reduce((rate: any, item: any) => {
                const isPfandApplicable =
                    item?.pfand !== undefined && item?.pfand !== null
                        ? Number(item.pfand) > 0
                        : (item?.cent === 0.25 || item?.cent === "0.25" || (Number(item?.cent) > 0 && item?.cent !== 1 && item?.cent !== "1"));
                if (isPfandApplicable) return Number(item?.vatOnPfand) ?? 19;
                return rate;
            }, 19);


            const kastenpfandNetAmount = orderItems.reduce((sum: any, item: any) => {
                const isKastenpfandApplicable =
                    (item?.isKastenpfandEnabled === true ||
                        item?.isKastenpfandEnabled === 1) &&
                    Number(item?.kastenpfand || 0) > 0;
                if (!isKastenpfandApplicable) return sum;
                return sum + Number(item.kastenpfand) * (Number(item?.quantity) || 0);
            }, 0);

            const kastenpfandVatRate = orderItems.reduce((rate: any, item: any) => {
                const isKastenpfandApplicable =
                    (item?.isKastenpfandEnabled === true ||
                        item?.isKastenpfandEnabled === 1) &&
                    Number(item?.kastenpfand || 0) > 0;
                if (isKastenpfandApplicable) return Number(item?.vatOnKastenpfand) ?? 19;
                return rate;
            }, 19);

            const invoiceSummary = getInvoiceSummary({
                lineItems,
                address: {
                    billingAddress: {
                        country: BillingAddress?.country || BillingAddress?.countryCode,
                    },
                },
                totalPrice: {
                    shippingFee: 0,
                },
                pfand: {
                    totalAmount: pfandNetAmount,
                    taxRatePercentage: isGermanyBillingAddress ? pfandVatRate : 0,
                },
                kastenpfand: {
                    totalAmount: kastenpfandNetAmount,
                    taxRatePercentage: isGermanyBillingAddress ? kastenpfandVatRate : 0,
                },
                coupon: appliedCoupon || null,
            });

            const applicableAmount = invoiceSummary?.subtotalBeforeDiscount || 0;
            const shippingApplicableAmount = invoiceSummary?.subtotalNetAfterDiscount || 0;

            const finalAmount =
                session?.userDetails?.userRole !== 5
                    ? invoiceSummary?.subtotalNetAfterDiscount || 0
                    : applicableAmount;

            setFinalCalculation((prev) => ({
                ...prev,
                pFand: invoiceSummary?.pfandAmount || 0,
                kastenpfand: invoiceSummary?.kastenpfandAmount || 0,
                totalInvoice: finalAmount,
                finalVatOnProduct: invoiceSummary?.productTaxAmount || 0,
                couponDiscount: invoiceSummary?.totalDiscountAmount || 0,
                shippingFeeApplicableAmount: shippingApplicableAmount,
                shippingFee: order
                    ? prev.shippingFee
                    : getShippingFeeForAmount(shippingApplicableAmount),
            }));
        },
        // ↓ no myOrderList / couponInfo here — those come in as arguments
        [
            BillingAddress?.country,
            BillingAddress?.countryCode,
            getApplicableVat,
            getShippingFeeForAmount,
            order,
            session?.userDetails?.userRole,
        ],
    );

    // productDropdown is computed synchronously — no extra render cycle needed
    const productDropdown = useMemo(() => {
        const selectedProductIds = new Set((myOrderList || []).map((p: any) => p?.value));
        const filtered = myOrderList?.length
            ? (productList || []).filter((product: any) => !selectedProductIds.has(product?.value))
            : productList || [];
        return [...filtered].sort((a: any, b: any) => a.label.localeCompare(b.label));
    }, [myOrderList, productList]);

    // Auto-remove coupon when the eligible cart total drops below the minimum required amount
    useEffect(() => {
        if (!couponInfo?.validAfterAmt) return;
        const couponEligibleAmount = myOrderList.reduce((sum: any, item: any) => {
            if (item?.categorySlug === "vapes-gas") return sum;
            return sum + (Number(item?.price) || 0) * (Number(item?.quantity) || 0);
        }, 0);
        if (couponEligibleAmount < Number(couponInfo.validAfterAmt)) {
            //@ts-ignore
            dispatch(resetCouponInfo());
            setCouponInfo(null);
            // toast.show("Coupon removed: order total dropped below the minimum required amount.", {
            //     type: 'danger',
            //     placement: "bottom",
            //     duration: 2000,
            //     animationType: "zoom-in",
            // });
        }
    }, [myOrderList, couponInfo?.validAfterAmt, dispatch]);

    // const updatedOrderList = useMemo(() => {
    //     if (!myOrderList?.length) return [];

    //     const updatedMyOrderList = myOrderList.map((item: any) => ({
    //         ...item,
    //         vat: BillingAddress?.country === "DE" ? item?.vat : 0,
    //     }));
    //     console.log(updatedMyOrderList, "updatedMyOrderList")
    //     return updatedMyOrderList
    // }, [BillingAddress?.country]);

    // O(1) product lookup instead of O(n) find per item
    const productMap = useMemo(
        () => new Map((productList as any[]).map((p: any) => [p.value, p])),
        [productList]
    );

    const updatedOrderList = useMemo(() => {
        if (!myOrderList?.length) return [];

        return myOrderList.map((item: any) => {
            const originalProduct = productMap.get(item.value);

            return {
                ...item,
                vat:
                    BillingAddress?.country === "DE"
                        ? originalProduct?.originalVat ?? item?.originalVat ?? 0
                        : 0,
            };
        });
    }, [myOrderList, productMap, BillingAddress?.country]);

    // Recalculate totals — couponInfo is kept in sync with the Redux coupon by the effect
    // above, so using only couponInfo here avoids a double-fire every time a coupon is applied.
    useEffect(() => {
        calculateTotalValue(myOrderList, safeParse(couponInfo));
    }, [calculateTotalValue, couponInfo, myOrderList]);

    // Sync VAT on existing items only when billing country or product list changes.
    // Skip the update if no VAT values actually changed to avoid a cascade re-render.
    useEffect(() => {
        if (!myOrderList?.length) return;
        const hasVatChanged = updatedOrderList.some(
            (item: any, i: number) => item?.vat !== myOrderList[i]?.vat
        );
        if (hasVatChanged) {
            setMyOrderList(updatedOrderList);
        }
    }, [BillingAddress?.country, productList]);


    //comment: This UseEffect is using for getAddressListing reducer function by dispatch method
    useEffect(() => {
        if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
            };
            let userId = userSelected?.value || null;

            setIsAddressLoading(true);
            dispatch(getAddressListing({ config, userId }))
                .unwrap()
                .finally(() => setIsAddressLoading(false));
        }
    }, [session?.user?.status, userSelected?.value]);

    //comment: This UseEffect is using for notify user through mail about address Edit accessibility when isFocused value is true
    useEffect(() => {
        if (isFocused) {
            setModifyAddressAlert(true);
        }
    }, [isFocused])





    //comment: This Functionlity is using for add product in product list section UI
    const handlePress = ({ setFieldValue, additionalUpdates, values, createEntry, setAdditionalUpdates }: any) => {
        setFieldValue("categoryId", "");
        setFieldValue("productId", "");
        createEntry(
            values?.productId?.price,
            values?.Quantity,
            values?.productId?.label,
            values?.productId?.value,
            values?.productId?.id,
            setFieldValue,
            values,
            values?.productId?.vat,
            values?.productId?.originalVat,
            values?.productId?.unitCount,
            values?.productId?.priceArray
        );
        setAdditionalUpdates({
            ...additionalUpdates,
            updatedProducts: true,
        });
    };



    //comment: handle function for submit values filled in input field
    const handleSubmit = async (formValues: any, myOrderLists: any, avdNav: any, setFieldValue: any) => {
        if (!formValues?.userId) {
            toast.show(`${t("toast.PleaseSelectUserFirst")}`, {
                type: 'sucess',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        }
        if (order?.status === 4) {
            toast.show(`${t("toast.OrderAlreadyCompleted")}`, {
                type: 'sucess',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        }

        const errorsofBillingAddress =
            Object.keys(validateShippingAddress(BillingAddress)).length > 0;
        const errorsofShippingAddress =
            Object.keys(validateShippingAddress(shippingAddress)).length > 0;

        if (errorsofBillingAddress) {
            toast.show(`${t("toast.BillingAddressIsRequiredToPlaceThisOrder")}.`, {
                type: 'sucess',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        } else if (errorsofShippingAddress) {
            toast.show(`${t("toast.ShippingAddressIsRequiredToPlaceThisOrder")}.`, {
                type: 'sucess',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        }
        setLoadingSubmit(true);

        try {
            let transformedData;
            const productInvoice =
                myOrderLists.length > 0 &&
                    // myOrderLists.reduce((total: any, item: any) => {
                    //     const applicableVat = getApplicableVat(item);
                    //     const itemTotal =
                    //         Number(item?.price) * Number(item?.quantity) +
                    //         Number(item?.price) *
                    //         Number(item?.quantity) *
                    //         (applicableVat / 100);
                    //     return total + itemTotal;
                    // }, 0);
                    finalCalculation?.totalInvoice != null
                    ? finalCalculation.totalInvoice + (finalCalculation.finalVatOnProduct || 0)
                    : myOrderLists.length > 0 &&
                    myOrderLists.reduce((total: any, item: any) => {
                        const applicableVat = getApplicableVat(item);
                        const itemTotal =
                            Number(item?.price) * Number(item?.quantity) +
                            Number(item?.price) *
                            Number(item?.quantity) *
                            (applicableVat / 100);
                        return total + itemTotal;
                    }, 0);

            const now = convertToBerlinTime(null, "YYYY-MM-DD HH:mm:ss"); // Get current time in Berlin
            const formattedNow = now.slice(0, 19);
            if (order?.id) {
                transformedData = myOrderLists?.map((item: any, i: any) => {
                    const details = {
                        price: item?.priceBlobData,
                        unitCount: item?.unitCount,
                        orderProductDate: item?.orderProductDate || formattedNow,
                        cent: (item?.pfand !== undefined && item?.pfand !== null
                            ? Number(item.pfand) > 0
                            : (item?.cent === 0.25 || item?.cent === '0.25' || (Number(item?.cent) > 0 && item?.cent !== 1 && item?.cent !== '1'))) ? 0 : 1,
                        pfand: Number(
                            item?.pfand !== undefined && item?.pfand !== null
                                ? item.pfand
                                : 0.25
                        ),
                        vatOnPfand: isGermanyBillingAddress ? (item?.vatOnPfand ?? 19) : 0,
                        isKastenpfandEnabled:
                            item?.isKastenpfandEnabled === true ||
                            item?.isKastenpfandEnabled === 1,
                        kastenpfand: Number(item?.kastenpfand ?? 0),
                        vatOnKastenpfand: isGermanyBillingAddress
                            ? (item?.vatOnKastenpfand ?? 19)
                            : 0,
                    };
                    return {
                        orderId: order?.id,
                        key: i,
                        id: item?.id,
                        productId: item?.value,
                        quantityApplied: item?.quantity,
                        totalAmount: item?.quantity * item?.price,
                        price: item?.price,
                        vat: getApplicableVat(item),
                        details: JSON.stringify(details),
                        salesPersonId: !item?.id
                            ? order?.salesPersonId == session?.user?.userId
                                ? session?.user?.userId
                                : 0
                            : item?.salesPersonId || 0,
                        pfand: item?.pfand ?? 0.25,
                        vatOnPfand: isGermanyBillingAddress ? (item?.vatOnPfand ?? 19) : 0,
                        kastenpfand: Number(item?.kastenpfand ?? 0),
                        vatOnKastenpfand: isGermanyBillingAddress
                            ? (item?.vatOnKastenpfand ?? 19)
                            : 0,
                    };
                });
            } else {
                transformedData = myOrderLists?.map((item: any, i: any) => {
                    const details = {
                        price: item?.priceBlobData,
                        unitCount: item?.unitCount,
                        orderProductDate: item?.orderProductDate || formattedNow,
                        cent: (item?.pfand !== undefined && item?.pfand !== null
                            ? Number(item.pfand) > 0
                            : (item?.cent === 0.25 || item?.cent === '0.25' || (Number(item?.cent) > 0 && item?.cent !== 1 && item?.cent !== '1'))) ? 0 : 1,
                        pfand: Number(
                            item?.pfand !== undefined && item?.pfand !== null
                                ? item.pfand
                                : 0.25
                        ),
                        vatOnPfand: isGermanyBillingAddress ? (item?.vatOnPfand ?? 19) : 0,
                        isKastenpfandEnabled:
                            item?.isKastenpfandEnabled === true ||
                            item?.isKastenpfandEnabled === 1,
                        kastenpfand: Number(item?.kastenpfand ?? 0),
                        vatOnKastenpfand: isGermanyBillingAddress
                            ? (item?.vatOnKastenpfand ?? 19)
                            : 0,
                    };
                    return {
                        key: i,
                        id: item?.id,
                        productId: item?.value,
                        quantityApplied: item?.quantity,
                        totalAmount: item?.quantity * item?.price,
                        price: item?.price,
                        vat: getApplicableVat(item),
                        details: JSON.stringify(details),
                        salesPersonId: !item?.id
                            ? order?.salesPersonId == session?.user?.userId
                                ? session?.user?.userId
                                : 0
                            : item?.salesPersonId || 0,
                        pfand: item?.pfand ?? 0.25,
                        vatOnPfand: isGermanyBillingAddress ? (item?.vatOnPfand ?? 19) : 0,
                        kastenpfand: Number(item?.kastenpfand ?? 0),
                        vatOnKastenpfand: isGermanyBillingAddress
                            ? (item?.vatOnKastenpfand ?? 19)
                            : 0,
                    };
                });
            }
            let addressForOrder = {
                shippingAddress: shippingAddress,
                billingAddress: BillingAddress,
            };
            let dataParams = {
                userId: formValues?.userId?.value,
                roleId: userSelected?.roleId,
                status: avdNav == "avdNav" ? 0 : formValues?.status?.value,
                invoiceTotal: productInvoice,
                products: transformedData,
                invoiceId: order?.invoiceId || " ",
                couponInfo: couponInfo
                    ? {
                        ...couponInfo,
                        couponDiscount: finalCalculation?.couponDiscount,
                        grandTotal: finalCalculation?.totalInvoice,
                    }
                    : "",
                addressDetails: addressForOrder,
                productsTotalAmount:
                    myOrderLists?.length > 0
                        ? myOrderLists?.reduce(
                            (total: any, item: any) =>
                                total + Number(item?.price) * Number(item?.quantity),
                            0
                        )
                        : 0,
                notificationFor: formValues?.userId?.value,
                messageType: 8,
                shippingFee: finalCalculation?.shippingFee,
                remark: formValues?.remark,
                customerComments: formValues?.customerComments,
                sendNotification: false,
                modifyAddressAlert: modifyAddressAlert,
                salesPersonId: formValues?.salesPersonId?.value || 0,
            };
            if (transformedData?.length === 0) {
                toast.show(`${t("toast.PleaseSelectProduct")}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                setLoadingSubmit(false);
                return;
            }
            const url = order && order?.id ? `/order/${order?.id}` : "/create-order";
            const config = {
                accessToken: session?.user?.accessToken,
            };
            const response =
                order && order?.id
                    ? await ApiService.put(url, dataParams, config)
                    : await ApiService.post(url, dataParams, config);
            const data = await response.json();
            if (response?.ok && data?.status === 1) {
                if (!order) {
                    setMyOrderList([]);
                }
                if (
                    session &&
                    session?.user?.status === "authenticated" &&
                    session?.user?.accessToken
                ) {
                    const config = {
                        accessToken: session?.user?.accessToken,
                    };
                    // setFieldValue("userId", null);
                    setFieldValue("productId", "");
                    setFieldValue("Quantity", "");
                    setFieldValue("total", "");
                    setFieldValue("categoryId", null);
                    if (!orderId) {
                        setSalesePersons(null);
                        setUserFilter(null)
                        setArchive(null)
                        setYearFilter(null)
                        setSearchText('')
                        setSearchParam('')
                        orderStatusFromFilter(null)
                    }
                    const notificationValues = {
                        notificationFor: formValues?.userId?.value,
                        messageType: order && order?.id ? 7 : 8,
                        productId: 0,
                        additionalInfo: JSON.stringify({
                            orderId: data?.data?.id || order?.id,
                            ...additionalUpdates,
                        }),
                    };

                    await dispatch(createNotification({ notificationValues, config }))
                        .unwrap()
                        .then(
                            (res) => {
                                if (res.status == 1) {
                                    toast.show(`${t("toast.UserWillBeNotifiedAboutHisOrderStatus")}.`, {
                                        type: 'info',
                                        placement: "bottom",
                                        duration: 2000,
                                        animationType: "zoom-in",
                                    })
                                }
                            }
                        )
                        .catch((error) => {
                            toast.show(`${t("toast.SomethingWentWrongWithTheNotifications")}.`, {
                                type: 'danger',
                                placement: "bottom",
                                duration: 2000,
                                animationType: "zoom-in",
                            });
                        }
                        );


                    !!avdNav === false && toast.show(`${data.message}`, {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });

                    !!avdNav === false &&
                        navigation.navigate("OrderAdmin")
                }
            } else {
                toast.show(`${data?.message}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
            }
        } catch (error: any) {
            toast.show(`${error?.message}`, {
                type: 'danger',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
        } finally {
            setLoadingSubmit(false);
            RefreshList()
        }
    };

    handleSubmitRef.current = handleSubmit;

    //comment: This functionality is using for navigate to order admin screen
    const navigateToList = () => {
        navigation.navigate("OrderAdmin")
    };
    //comment: This functionality is using for validate email formate
    const isValidEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleCodeScanned = (data: any): void => {
        if (!data) return;

        // Close scanner immediately to prevent multiple triggers
        setShowScanner(false);

        // Defer execution to JS thread (fixes Hermes microtask error)
        setTimeout(() => {
            handleCodeScannedAsync(data);
        }, 0);
    };

    const handleCodeScannedAsync = async (codes: any): Promise<void> => {
        try {
            if (codes.length > 0 && setFieldValueRef.current) {
                const scannedValue = codes[0].value;
                if (!scannedValue) {
                    Alert.alert("Scan Error", "No code detected. Please try again.");
                    return;
                }
                if (scannedValue) {
                    const targetCode = String(scannedValue || "").trim();
                    const normalizedTarget = targetCode.replace(/^0+/, "");
                    let scannedProduct: any = productList.find(
                        (item: any) => String(item?.EAN || item?.EANNumber || "").trim() === targetCode
                    );
                    if (!scannedProduct && normalizedTarget) {
                        scannedProduct = productList.find((item: any) => {
                            const candidate = String(item?.EAN || item?.EANNumber || "").trim().replace(/^0+/, "");
                            return Boolean(candidate) && candidate === normalizedTarget;
                        });
                    }

                    // Product not found in catalogue
                    if (!scannedProduct) {
                        toast.show(`${t("messages.messageForNotAbleToScan")}`, {
                            type: 'danger',
                            placement: "bottom",
                            duration: 3000,
                            animationType: "zoom-in",
                        });
                        return;
                    }

                    // Product already in the order list — show popup, do NOT populate form
                    const isAlreadyAdded = myOrderList.some(
                        (item: any) => String(item?.value) === String(scannedProduct?.value)
                    );
                    if (isAlreadyAdded) {
                        toast.show("This product is already in the order list.", {
                            type: 'danger',
                            placement: "bottom",
                            duration: 3000,
                            animationType: "zoom-in",
                        });
                        return;
                    }

                    const isProductDropdownReady =
                        Array.isArray(productDropdown) && productDropdown.length > 0;
                    if (!isProductDropdownReady) {
                        return;
                    }

                    // Normal selection path — product found and not yet in list
                    setFieldValueRef.current?.("productId", scannedProduct);
                    setFieldValueRef.current?.("Quantity", Number(scannedProduct?.minimumQuantity));
                    setFieldValueRef.current?.("total", scannedProduct?.price * Number(scannedProduct?.minimumQuantity));
                }
            }
            // 👉 PUT YOUR EXISTING LOGIC HERE
            // Example (adjust to your actual logic):

            // setFieldValueRef.current?.("productId", data);

            // If you were calling API:
            // const res = await someApiCall(data);

        } catch (error) {
            console.log("Scan error:", error);
        }
    };

    // const handleCodeScanned_ = useCallback((codes: any[]) => {

    // }, [productDropdown, setShowScanner, toast, t]);


    //comment: This Functionality is using for calling getproducts method to get all Product Data
    const getProductList = async () => {
        try {
            setProductLoading(true);
            let config = {
                accessToken: session?.user?.accessToken,
            };
            dispatch(getAdminOrderProducts({
                config, roleId: userSelected?.roleId,
                comp: true
            })).then((result) => {
                const productData = result?.payload?.data || [];
                const productListing = productData?.length > 0 && productData?.map((data: any) => {
                    let priceDetails: any = {};
                    let price = 0;
                    let minimumQuantity = 0;
                    let maximumQuantity = null;
                    let steps = 1;
                    if (data?.price) {
                        priceDetails =
                            data?.priceType == 0
                                ? data?.price?.find((item: any) => item?.roleId == 0)
                                : (data?.price?.find((item: any) => item?.roleId == userSelected?.roleId) ||
                                    data?.price?.find((item: any) => item?.roleId == 0));
                        price =
                            priceDetails?.["discount_total_price"] ||
                            priceDetails?.["total_price"] ||
                            0;
                        minimumQuantity = priceDetails?.["minimum_unit"] || 1;
                        maximumQuantity = priceDetails?.["maximum_unit"] || null;
                        steps = priceDetails?.["step"] || 1;
                    }
                    return {
                        label:
                            data?.availability == 0
                                ? `${data?.name} (Out of stock)`
                                : data?.name,
                        value: data?.id,
                        price,
                        parentId: data?.categoryInfo?.id,
                        minimumQuantity,
                        maximumQuantity,
                        steps,
                        categorySlug: data?.categoryInfo?.categorySlug || null,
                        originalVat: data?.categoryInfo?.vat,
                        vat: getApplicableVat({
                            originalVat: data?.categoryInfo?.vat,
                        }),
                        priceArray: priceDetails,
                        unitCount: data?.unitCount,
                        cent: data?.cent,
                        pfand: data?.pfand,
                        vatOnPfand: data?.vatOnPfand,
                        isKastenpfandEnabled: data?.isKastenpfandEnabled,
                        kastenpfand: data?.kastenpfand,
                        vatOnKastenpfand: data?.vatOnKastenpfand,
                        availability: data?.availability,
                        visibility: data?.showProduct,
                        images: data?.images,
                        EAN: data?.EANNumber,
                        salesPersonId: data?.salesPersonId || 0,
                    };
                });
                setProductsFetched(true);
                setProductList(productListing);
            }).catch(() => {
                setProductList([]);
            }).finally(() => {
                setProductLoading(false);
            });
        } catch (error) {
            console.error("Error fetching product data:", error);
        }
    };


    const createEntry = (
        productPrice: any,
        productQuantity: any,
        productName: any,
        productId: any,
        ExistanceId: any,
        setFieldValue: any,
        values: any,
        vat: any,
        originalVat: any,
        unitCount: any,
        priceBlobData: any
    ) => {
        setFieldValue("status", { label: "Awaiting approval", value: 0 });
        if (!values?.userId) {
            toast.show(`${t("toast.PleaseSelectUserFirst")}.`, {
                type: 'info',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        }
        if (productQuantity <= 0) {
            toast.show(`${t("toast.QuantityMustBeGreaterThan")} ${values?.productId?.minimumQuantity}`, {
                type: 'info',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            return;
        }
        if (isNaN(values?.productId?.maximumQuantity)) {
            if (
                productQuantity < Number(values?.productId?.minimumQuantity) ||
                productQuantity > Number(values?.productId?.maximumQuantity)
            ) {
                toast.show(`${t("toast.QuantityMustBeGreaterThan")} ${values?.productId?.minimumQuantity}  ${t("toast.AndSmallerThan")} ${values?.productId?.maximumQuantity}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                return;
            }
        }

        const selectedProduct: any = productList.find(
            (product: any) => product?.value == productId
        );

        // Vaps-gas category mixing guard
        const incomingCategorySlug =
            selectedProduct?.categorySlug || null;
        const isIncomingVapsGas = incomingCategorySlug === "vapes-gas";

        // Only validate when editing an existing order and there are already products
        if (order && myOrderList.length > 0) {
            // Scenario 1: ALL existing products are vapes-gas → only vapes-gas can be added
            const existingIsVapesGasOnly = myOrderList.every(
                (item: any) => item?.categorySlug === "vapes-gas",
            );
            // Scenario 2: NO existing product is vapes-gas but at least one has a known slug → vapes-gas cannot be added
            const existingHasAnyVapesGas = myOrderList.some(
                (item: any) => item?.categorySlug === "vapes-gas",
            );
            const existingHasKnownNonVapesGas = myOrderList.some(
                (item: any) => item?.categorySlug && item?.categorySlug !== "vapes-gas",
            );


            if (existingIsVapesGasOnly && !isIncomingVapsGas) {
                toast.show("This order contains only vapes-gas products. You can only add more vapes-gas products to it.", {
                    type: "danger",
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                return
            }

            if (!existingHasAnyVapesGas && existingHasKnownNonVapesGas && isIncomingVapsGas) {
                toast.show("This order contains non-vapes-gas products. You cannot add a vapes-gas product to it.", {
                    type: "danger",
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                return
            }
        }


        const originalVatValue =
            Number(
                selectedProduct?.originalVat ?? originalVat ?? vat,
            ) || 0;
        const newItem = {
            id: ExistanceId,
            price: productPrice,
            unitCount: unitCount,
            priceBlobData: priceBlobData,
            OriginalPrice: values?.productId?.priceArray?.total_price,
            quantity: productQuantity,
            maximumQuantity: selectedProduct?.maximumQuantity,
            minimumQuantity: selectedProduct?.minimumQuantity,
            steps: selectedProduct?.steps,
            name: productName ? productName : selectedProduct?.label,
            value: productId,
            originalVat: originalVatValue,
            vat: getApplicableVat({ originalVat: originalVatValue }),
            cent: values?.productId?.cent,
            pfand: values?.productId?.pfand,
            vatOnPfand: values?.productId?.vatOnPfand,
            isKastenpfandEnabled: values?.productId?.isKastenpfandEnabled,
            kastenpfand: values?.productId?.kastenpfand,
            vatOnKastenpfand: values?.productId?.vatOnKastenpfand,
            availability: selectedProduct?.availability,
            label: productName ? productName : selectedProduct?.label,
            images: selectedProduct?.images,
            categorySlug: selectedProduct?.categorySlug || null,
        };
        if (ExistanceId) {
            setMyOrderList((prevItems: any) => {
                const updatedItems = prevItems?.map((item: any) => {
                    if (item?.value === productId) {
                        return newItem; // Update the existing item
                    } else {
                        return item; // Keep other items unchanged
                    }
                });
                return updatedItems;
            });
        } else {
            setMyOrderList((prevItems: any) => [...prevItems, newItem]);
        }
        setFieldValue("productId", "");
        setFieldValue("total", "");
        setFieldValue("price", "");
        setFieldValue("Quantity", "");
        setHiglight("");
    };

    // useEffect(() => {
    //     setMyOrderList((prevItems = []) => {
    //         let hasChanged = false;
    //         const nextItems = prevItems.map((item: any) => {
    //             const nextVat = getApplicableVat(item);
    //             if (Number(item?.vat) === nextVat) return item;
    //             hasChanged = true;
    //             return { ...item, vat: nextVat };
    //         });
    //         return hasChanged ? nextItems : prevItems;
    //     });

    //     setProductList((prevItems = []): any => {
    //         let hasChanged = false;
    //         const nextItems = prevItems.map((item: any) => {
    //             const nextVat = getApplicableVat(item);
    //             if (Number(item?.vat) === nextVat) return item;
    //             hasChanged = true;
    //             return { ...item, vat: nextVat };
    //         });
    //         return hasChanged ? nextItems : prevItems;
    //     });
    // }, [getApplicableVat]);


    //comment: This Functionlity is using for trigger handle blur effect when the condition are mismatch accordingly
    const handleBlur = (value: any, values: any, property: any, id: any) => {
        const enteredValue = Number(value);

        if (value === "" || Number.isNaN(enteredValue)) {
            setError("Quantity must be a number");
            return;
        }

        const min = Number(values?.minimumQuantity || 1);
        const step = Number(values?.steps || 1);
        const max = values?.maximumQuantity;

        if (enteredValue === 0 && max == null) {
            setError("Quantity cannot be zero.");
            return;
        }

        if (enteredValue < min) {
            setError(`Quantity must be at least ${min}`);
            return;
        }

        if (max != null && enteredValue > Number(max)) {
            setError(`Quantity must be at most ${max}`);
            return;
        }

        // enforce step
        if ((enteredValue - min) % step !== 0) {
            setError(`Quantity must increment by ${step} starting at ${min}`);
            return;
        }

        // valid — clear errors and update list only if needed
        setError(null);
        setMyOrderList((prev = []) => {
            const idx = prev.findIndex((it: any) => it?.value == id);
            if (idx === -1) return prev;
            const item: any = prev[idx];
            if (item?.[property] === enteredValue) return prev;
            const next: any = prev.slice();
            next[idx] = { ...item, [property]: enteredValue };
            return next;
        });
    };

    const validationSchema = useMemo(() => Yup.object().shape({
        productQuantity: Yup.number()
            .typeError(t("validation.mustBeNumber", { field: t("fields.price") }))
            .min(1, t("validation.mustBeGreaterThan", { field: t("fields.price"), value: 0 })),
    }), [t]);

    const handleChangeText = (text: any, min: any, max: any, step: any, setFieldValue: any, values: any) => {

        handleBlur(
            text,
            values?.productId,
            "quantity",
            values?.productId?.value
        );
    };

    //comment: This Functionlity is using for adding new addresses by dispatching redux functions (update address, add address), after then dispatch getAddressList to 
    //fetch address List of both shipping and billing address
    const addNewAddress = async (formValues: any) => {
        if (
            session &&
            session?.user?.status == "authenticated" &&
            session?.user?.accessToken
        ) {
            try {
                const config = {
                    accessToken: session?.user?.accessToken,
                };
                const payload = {
                    ...formValues,
                    userId: userSelected?.value,
                };
                dispatch(
                    formValues?.id
                        ? updateAddress({
                            addressId: formValues?.id,
                            formValues: payload,
                            config,
                        })
                        : addAddress({ formValues: payload, config })
                )
                    .unwrap()
                    .then((res: any) => {
                        if (res?.status == 1) {
                            if (res.status === 1) {
                                dispatch(
                                    getAddressListing({ config, userId: userSelected?.value })
                                )
                                    .unwrap()
                                    .then((res) => { });
                            }
                        }
                    })
                    .catch((error: any) => {
                        toast.show(error?.message, {
                            type: "danger",
                            placement: "bottom",
                            duration: 2000,
                            animationType: "zoom-in",
                        });
                    });
            } catch (error: any) {
                toast.show(error?.message, {
                    type: "danger",
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
            }
        }
    };

    const [isKeyboardVisible, setKeyboardVisible] = useState(false);

    useEffect(() => {
        const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
            setKeyboardVisible(true);
        });

        const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
            setKeyboardVisible(false);
        });

        // Cleanup subscriptions
        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    const isTablet = windowWidth >= 600

    const sortedBalanceSheetDetails: any = order && [...order?.balanceSheetDetails]?.sort(
        (a, b) => b.id - a.id,
    );

    const allProductsAreVapesGas = useMemo(
        () =>
            myOrderList.length > 0 &&
            myOrderList.every((item: any) => item?.categorySlug === "vapes-gas"),
        [myOrderList],
    );

    const {
        headerHeight,
        headerTranslateY,
        headerOpacity,
        onHeaderLayout,
        onScroll,
        resetHeader,
    } = useCollapsibleHeader(60);

    useFocusEffect(
        useCallback(() => {
            resetHeader();
        }, [resetHeader]),
    );

    const formAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.timing(formAnim, {
            toValue: 1,
            duration: 240,
            useNativeDriver: Platform.OS !== 'web',
        }).start();
    }, [formAnim]);

    const webNoOutline: any = Platform.select({
        web: { outlineStyle: 'none' },
        default: {},
    });

    return (isLoading && orderId ?
        <View style={styles.screen}>
            <Header title={`${t("adminMenu.orderSection.createOrderForm.EditOrder")}`} onScreenChange={() => navigation.navigate("OrderAdmin")} />
            <AdminLoading title={`${t("loading.PleaseWaitLoading")}...`} />
        </View>
        :
        <View style={styles.screen}>
            <CollapsibleHeaderOverlay
                headerTranslateY={headerTranslateY}
                headerOpacity={headerOpacity}
                onLayout={onHeaderLayout}
            >
                <Header title={orderId ? `${t("adminMenu.orderSection.createOrderForm.EditOrder")}` : `${t("adminMenu.orderSection.createOrderForm.CreateNewOrder")}`} onScreenChange={() => navigation.navigate("OrderAdmin")} />
            </CollapsibleHeaderOverlay>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                enabled={Platform.OS === "ios"}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={styles.container}
                    contentContainerStyle={[styles.scrollContent, { paddingTop: headerHeight + 14 }]}
                    ref={scrollViewRef}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    nestedScrollEnabled={true}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.contentWrapper}>
                        <Formik
                            initialValues={initialValues}
                            validationSchema={validationSchema}
                            onSubmit={async (values: any, { setSubmitting, resetForm }: any) => {
                                setSubmitting(false);
                            }}
                            enableReinitialize
                        >
                            {({
                                setFieldValue,
                                values,
                                dirty,
                                errors,
                                touched,
                                handleBlur,
                                isSubmitting,
                                resetForm
                            }: any) => {
                                valuesRef.current = values;
                                setFieldValueRef.current = setFieldValue;
                                return (
                                    <>
                                        {showConfirmAlert ? (
                                            <ConfirmDialogPopup
                                                visible={visibleDialog}
                                                title={t("adminMenu.orderSection.createOrderForm.Note")}
                                                message={t("adminMenu.orderSection.createOrderForm.ThisWillNotifyTheUserThroughEmail")}
                                                iconType="mail"
                                                confirmText={t("adminMenu.orderSection.createOrderForm.Proceed")}
                                                cancelText={t("adminMenu.orderSection.createOrderForm.Abort")}
                                                onConfirm={() => {
                                                    setModifyAddressAlert(false);
                                                    setVisibleDialog(false);
                                                }}
                                                onCancel={() => {
                                                    setShowConfirmAlert(false);
                                                    setModifyAddressAlert(true);
                                                    setVisibleDialog(false);
                                                }}
                                            />
                                        ) : null}

                                        {orderId && (
                                            <View style={styles.containerTopHeader}>
                                                <ScrollView contentContainerStyle={{ flexDirection: "row", alignItems: "center" }} horizontal showsHorizontalScrollIndicator={false}>
                                                    <View style={[styles.awaitingApprovalButton, { backgroundColor: "#F8FAFC", borderColor: "#CBD5E1" }]}>
                                                        <Text style={[styles.awaitingApprovalText, { color: "#0F172A" }]}>{formatId(order?.id)}</Text>
                                                    </View>
                                                    <View style={styles.awaitingApprovalButton}>
                                                        <Text style={styles.awaitingApprovalText}>{order &&
                                                            orderStatusOption.length > 0 &&
                                                            orderStatusOption?.find((item) => item?.value == order?.status)?.label ||
                                                            orderStatusOption[0]?.label}</Text>
                                                    </View>
                                                    <View style={[
                                                        styles.awaitingApprovalButton,
                                                        Number(sortedBalanceSheetDetails?.[0]?.remainingAmount) == 0
                                                            ? { backgroundColor: "#DCFCE7", borderColor: "#BBF7D0" }
                                                            : Number(sortedBalanceSheetDetails?.[0]?.totalAmount) == Number(sortedBalanceSheetDetails?.[0]?.remainingAmount)
                                                                ? { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }
                                                                : { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
                                                    ]}>
                                                        <Text style={[
                                                            styles.awaitingApprovalText,
                                                            Number(sortedBalanceSheetDetails?.[0]?.remainingAmount) == 0
                                                                ? { color: "#15803D" }
                                                                : Number(sortedBalanceSheetDetails?.[0]?.totalAmount) == Number(sortedBalanceSheetDetails?.[0]?.remainingAmount)
                                                                    ? { color: "#DC2626" }
                                                                    : { color: "#1D4ED8" },
                                                        ]}>
                                                            {Number(sortedBalanceSheetDetails?.[0]?.remainingAmount) == 0 ? `${t("adminMenu.orderSection.createOrderForm.Paid")}` :
                                                                Number(sortedBalanceSheetDetails?.[0]?.totalAmount) ==
                                                                    Number(sortedBalanceSheetDetails?.[0]?.remainingAmount) ? `${t("adminMenu.orderSection.createOrderForm.Unpaid")}` : "Partially Paid"}
                                                        </Text>
                                                    </View>
                                                    <View style={[styles.awaitingApprovalButton, { backgroundColor: "#F8FAFC", borderColor: "#E2E8F0" }]}>
                                                        <Text style={[styles.awaitingApprovalText, { color: "#475569" }]}>{order &&
                                                            new Date(order?.createdAt).toLocaleDateString()}
                                                        </Text>
                                                    </View>
                                                </ScrollView>

                                                <ScrollView contentContainerStyle={{ flexDirection: "row", alignItems: "center" }} horizontal showsHorizontalScrollIndicator={false}>
                                                    {session?.userDetails?.userRole != 5 && (
                                                        <TouchableOpacity style={styles.printOrderButton} activeOpacity={0.75} onPress={() => {
                                                            navigation.navigate("OrderDetail", { item: order, random: Math.random() })
                                                        }}>
                                                            <Text style={styles.printOrderText}>{t("adminMenu.orderSection.createOrderForm.PrintTheOrderDetails")}</Text>
                                                        </TouchableOpacity>
                                                    )}
                                                    <TouchableOpacity style={styles.printOrderButton} activeOpacity={0.75} onPress={() => {
                                                        navigation.navigate("OrderDetailBarCode", { item: order, random: Math.random() })
                                                    }}>
                                                        <Text style={styles.printOrderText}>{t("adminMenu.orderSection.createOrderForm.DeliveryNote")}</Text>
                                                    </TouchableOpacity>
                                                    {order?.status !== 0 &&
                                                        session?.userDetails?.userRole !== 5 && (
                                                            <TouchableOpacity style={styles.printOrderButton} activeOpacity={0.75} onPress={() => {
                                                                navigation.navigate("OrderDetailLocalInvoice", { item: order, random: Math.random() })
                                                            }}>
                                                                <Text style={styles.printOrderText}>{t("adminMenu.orderSection.createOrderForm.LocalInvoice")}</Text>
                                                            </TouchableOpacity>
                                                        )}
                                                    {order && (Number(order?.status) !== 5 || Boolean(order?.invoiceId)) && (
                                                        <CreateLexOfficeInvoice
                                                            orderId={order?.id}
                                                            customerLexId={order?.userDetails?.lexofficeuserId}
                                                            invoiceUuid={order?.invoiceId}
                                                            userId={order?.userDetails?.id}
                                                            lexDocumentId={order?.invoiceDocumentId}
                                                            session={session}
                                                        />
                                                    )}
                                                </ScrollView>
                                            </View>
                                        )}

                                        <View style={{ backgroundColor: "transparent" }} pointerEvents={(order?.status == 5 || order?.status == 4) ? "none" : "auto"}>
                                            <View style={styles.formCard}>
                                                <View style={styles.sectionHeaderRow}>
                                                    <View style={styles.sectionIconBadge}>
                                                        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                            <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                                        </Svg>
                                                    </View>
                                                    <Text style={styles.sectionHeaderTitle}>Customer & Items</Text>
                                                </View>
                                            {session?.userDetails?.userRole !== 5 && <View><Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.Users")} {values?.userId
                                                ? "(" + values?.userId?.role?.split("-")[0] + ")"
                                                : ""}</Text>
                                                {order ? (<AdminDropdown
                                                    key={`users-select-for-venue`}
                                                    style={styles.additionalInput}
                                                    data={userList}
                                                    labelField="label"
                                                    valueField="value"
                                                    search
                                                    autoScroll={false}
                                                    searchPlaceholder={t("placholders.searchPlaceholder")}
                                                    placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterUserName")} `}
                                                    value={values.userId}
                                                    onChange={(category: any) => {
                                                        setFieldValue("userId", category);
                                                        setUserSelected(category);
                                                        setFieldValue("productId", "");
                                                        setFieldValue("Quantity", "");
                                                        setFieldValue("total", "");
                                                        setFieldValue("categoryId", null);
                                                    }}
                                                    disable
                                                />) : (<AdminDropdown
                                                    key={`users-select-for-venue`}
                                                    style={styles.additionalInput}
                                                    data={userList}
                                                    labelField="label"
                                                    valueField="value"
                                                    placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterUserName")} `}
                                                    search
                                                    autoScroll={false}
                                                    searchPlaceholder={t("placholders.searchPlaceholder")}
                                                    value={values.userId}
                                                    onChange={(category: any) => {
                                                        setFieldValue("userId", category);
                                                        setUserSelected(category);
                                                        setFieldValue("productId", "");
                                                        setFieldValue("Quantity", "");
                                                        setFieldValue("total", "");
                                                        setFieldValue("categoryId", null);
                                                        if (!order) {
                                                            setMyOrderList([]);
                                                        }
                                                    }}
                                                />)}</View>}

                                            {order &&
                                                session?.userDetails?.userRole === 2 &&
                                                order?.userDetails?.createdBy == 829 && (
                                                    <View style={{ marginTop: 10 }}>
                                                        <Text style={styles.label}>Upselling By</Text>
                                                        <AdminDropdown
                                                            key={`salesperson-select-for-upselling`}
                                                            style={styles.additionalInput}
                                                            data={salesPersons}
                                                            labelField="label"
                                                            valueField="value"
                                                            placeholder="Enter salesperson"
                                                            search
                                                            autoScroll={false}
                                                            searchPlaceholder={t("placholders.searchPlaceholder")}
                                                            value={values.salesPersonId}
                                                            onChange={(item: any) => {
                                                                setFieldValue("salesPersonId", item);
                                                            }}
                                                            disable={
                                                                !!order?.productDetails?.find((item: any) => item.salesPersonId > 0) ||
                                                                isPaidOrder
                                                            }
                                                        />
                                                    </View>
                                                )
                                            }

                                            {userSelected ? (<>
                                                {showInputs ? (
                                                    <View style={{ marginTop: 10 }}>
                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.SelectProduct")}</Text>
                                                        {productLoading ? (<View
                                                            style={[
                                                                styles.additionalInput,
                                                                {
                                                                    justifyContent: "center",
                                                                    alignItems: "center",
                                                                    height: 50,
                                                                },
                                                            ]}
                                                        >
                                                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                                <ActivityIndicator size="small" color={COLOURS.blue} />
                                                                <Text style={{ color: "#334155", marginLeft: 10, fontWeight: "600" }}>Loading Products..</Text>
                                                            </View>
                                                        </View>
                                                        ) : <AdminDropdown
                                                            key={values.productId}
                                                            style={styles.additionalInput}
                                                            data={productDropdown}
                                                            labelField="label"
                                                            valueField="value"
                                                            placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterProduct")}`}
                                                            search
                                                            autoScroll={false}
                                                            searchPlaceholder={t("placholders.searchPlaceholderProduct")}
                                                            value={values?.productId}
                                                            onChange={(product: any) => {
                                                                setFieldValue("productId", product);
                                                                setFieldValue(
                                                                    "Quantity",
                                                                    Number(product?.minimumQuantity || 0)
                                                                );
                                                                setFieldValue(
                                                                    "total",
                                                                    (Number(product?.price) || 0) * (Number(product?.minimumQuantity) || 0),
                                                                );
                                                                setError(null);
                                                            }}
                                                            flatListProps={{
                                                                initialNumToRender: 10,
                                                                maxToRenderPerBatch: 10,
                                                                windowSize: 5,
                                                            }}
                                                        />}
                                                        {Array.isArray(productDropdown) && productDropdown.length > 0 && (
                                                            <TouchableOpacity onPress={() => setShowScanner(true)} style={styles.iconButton} activeOpacity={0.78}>
                                                                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                                                                    <Path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
                                                                </Svg>
                                                                <Text style={{ color: "#223794", fontWeight: "700", fontSize: 13 }}>Scan Barcode</Text>
                                                            </TouchableOpacity>
                                                        )}
                                                    </View>) : (
                                                    order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 &&
                                                    !isPaidOrder && (
                                                        <View style={styles.addMoreProductContainer} >
                                                            <View>
                                                                <Text style={styles.addMoreProductText}>
                                                                    {t("adminMenu.orderSection.createOrderForm.AddMoreProduct")}
                                                                </Text>
                                                            </View>

                                                            <View>
                                                                <TouchableOpacity
                                                                    activeOpacity={0.8}
                                                                    onPress={() => setShowInputs((v: any) => !v)}
                                                                    style={{
                                                                        width: 44,
                                                                        height: 26,
                                                                        borderRadius: 13,
                                                                        backgroundColor: showInputs ? COLOURS.blue : '#CBD5E1',
                                                                        padding: 3,
                                                                        justifyContent: 'center',
                                                                        alignItems: showInputs ? 'flex-end' : 'flex-start',
                                                                    }}
                                                                >
                                                                    <View style={{
                                                                        width: 20,
                                                                        height: 20,
                                                                        borderRadius: 10,
                                                                        backgroundColor: '#FFFFFF',
                                                                    }} />
                                                                </TouchableOpacity>
                                                            </View>
                                                        </View>
                                                    )
                                                )

                                                }
                                            </>) : null}
                                            {values?.productId?.value ? (
                                                <View style={styles.containerFieldSet}>
                                                    <Text style={styles.productName}>{values?.productId?.label ? values?.productId?.label : ""}</Text>
                                                    <View style={styles.row}>
                                                        <View style={styles.column}>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.Price")}</Text>
                                                            <TextInput style={[styles.inputFieldSet, webNoOutline]} value={
                                                                values?.productId?.price
                                                                    ? values?.productId?.price?.toFixed(3)?.toString()
                                                                    : "0"
                                                            } editable={false} keyboardType="numeric" placeholderTextColor="#94A3B8" />
                                                        </View>
                                                        <View style={styles.column}>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.Quantity")}</Text>
                                                            <TextInput
                                                                style={[styles.inputFieldSet, webNoOutline]}
                                                                value={values?.Quantity?.toString()}
                                                                keyboardType="numeric"
                                                                editable={true}
                                                                placeholderTextColor="#94A3B8"
                                                                placeholder={t("placholders.enterQuantity")}
                                                                onChangeText={(text) => {
                                                                    setFieldValue("Quantity", text);
                                                                    handleChangeText(text, values?.productId?.minimumQuantity,
                                                                        !isNaN(values?.productId?.maximumQuantity)
                                                                            ? values.productId.maximumQuantity
                                                                            : undefined, values?.productId?.steps, setFieldValue, values)
                                                                    setQuantityText(text)
                                                                }
                                                                }
                                                            />
                                                            {((values?.maximumQuantity && values?.maximumQuantity != "" &&
                                                                quantityText > Number(values?.maximumQuantity)) ||
                                                                quantityText < Number(values?.minimumQuantity)
                                                            ) && <Text style={styles.helperText}>
                                                                    {t("validation.quantityRangeWithMax", {
                                                                        min: values?.productId?.minimumQuantity ?? 0,
                                                                        max: values?.productId?.maximumQuantity ?? 10000,
                                                                    })}
                                                                </Text>
                                                            }
                                                            {error &&
                                                                <Text style={styles.helperText}>{error}</Text>
                                                            }

                                                        </View>
                                                        <View style={styles.column}>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.Total")}</Text>
                                                            <TextInput style={[styles.inputFieldSet, webNoOutline, { color: "#475569", backgroundColor: "#F1F5F9" }]} keyboardType="numeric" value={(values?.productId?.price * values?.Quantity).toFixed(3).toString()} editable={false} />
                                                        </View>
                                                    </View>

                                                    {values?.Quantity &&
                                                        <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={() => handlePress({ createEntry, values, setFieldValue, additionalUpdates, setAdditionalUpdates })} disabled={loading || typeof error === "string"}>
                                                            {loading ? (
                                                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                                                    <Text style={[styles.buttonText, { marginLeft: 8 }]}>loading</Text>
                                                                </View>
                                                            ) : (
                                                                <Text style={styles.buttonText}>{t("adminMenu.orderSection.createOrderForm.AddProduct")}</Text>
                                                            )}
                                                        </TouchableOpacity>
                                                    }
                                                </View>
                                            ) : null}
                                            </View>


                                            {myOrderList.length > 0 && myOrderList ? (
                                                <>
                                                    <ProductOrderTable
                                                        myOrderList={myOrderList}
                                                        setMyOrderList={setMyOrderList}
                                                        setFieldValue={setFieldValue}
                                                        order={order}
                                                        orderId={orderId}
                                                        higlight={higlight}
                                                        setHiglight={setHiglight}
                                                        handleBlur={handleBlur}
                                                        error={error}
                                                        setError={setError}
                                                        priceError={priceError}
                                                        setPriceError={setPriceError}
                                                        onAutoSubmit={stableOnAutoSubmit}
                                                        setAdditionalUpdates={setAdditionalUpdates}
                                                        additionalUpdates={additionalUpdates}
                                                        isPaidOrder={isPaidOrder}
                                                    />
                                                </>) : (
                                                ""
                                            )}


                                            <View style={styles.innerContainer}>
                                                <View style={styles.sectionHeaderRow}>
                                                    <View style={styles.sectionIconBadge}>
                                                        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                            <Path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                                        </Svg>
                                                    </View>
                                                    <Text style={styles.sectionHeaderTitle}>Order Summary</Text>
                                                </View>

                                                {session?.userDetails?.userRole != 5 && (<View style={styles.row}>
                                                    <View style={styles.column}>
                                                        <Text style={[styles.label, styles.alignLabel]}>{t("adminMenu.orderSection.createOrderForm.Coupon")}</Text>
                                                        <View style={{ width: "100%", justifyContent: "center" }}>
                                                            <TextInput
                                                                style={[styles.input, webNoOutline]}
                                                                placeholder={t("placholders.total")}
                                                                editable={false}
                                                                value={finalCalculation?.couponDiscount?.toFixed(2)?.toString() || "0.00"}
                                                            />
                                                            {Number(couponDiscount.toFixed(3)) > 0 && couponInfo && session?.userDetails?.userRole !== 5 &&
                                                                !isPaidOrder && (
                                                                    <TouchableOpacity style={{
                                                                        position: "absolute", right: 12,
                                                                    }} onPress={() => {
                                                                        //@ts-ignore
                                                                        dispatch(resetCouponInfo());
                                                                        setCouponInfo(null);
                                                                        setFieldValue("status", {
                                                                            label: "Awaiting approval",
                                                                            value: 0,
                                                                        });
                                                                    }}>
                                                                        <CrossIcon />
                                                                    </TouchableOpacity>
                                                                )}
                                                        </View>
                                                    </View>
                                                    <View style={styles.column}>
                                                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                                                            <Text style={[styles.label, styles.alignLabel]} numberOfLines={1}>{t("adminMenu.orderSection.createOrderForm.ShippingFee")}</Text>
                                                            <View style={styles.shippingFeeContainer}>
                                                                <View>
                                                                    {session?.userDetails?.userRole == 2 &&
                                                                        order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 && (<Tooltip
                                                                            isVisible={tooltipVisible}
                                                                            content={<Text style={{ color: "#0F172A" }}>{t("adminMenu.orderSection.createOrderForm.RecalculateShippingFee")}.</Text>}
                                                                            placement="bottom"
                                                                            onClose={() => setTooltipVisible(false)}
                                                                        >
                                                                            <TouchableOpacity
                                                                                onPress={() => setTooltipVisible(true)}
                                                                                style={{ paddingHorizontal: 4 }}
                                                                            >
                                                                                <InfoIcon />
                                                                            </TouchableOpacity>
                                                                        </Tooltip>)}
                                                                </View>
                                                                {!isPaidOrder && <View>
                                                                    <TouchableOpacity
                                                                        onPress={() => handleReloadFee()}
                                                                        style={{ paddingHorizontal: 4 }}
                                                                    >
                                                                        {session?.userDetails?.userRole == 2 &&
                                                                            order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 && <RedoIcon />}
                                                                    </TouchableOpacity>
                                                                </View>}
                                                            </View>
                                                        </View>
                                                        <TextInput
                                                            style={[styles.input, webNoOutline]}
                                                            placeholder="1"
                                                            keyboardType="numeric"
                                                            editable={!(session?.userDetails?.userRole != 2 || isPaidOrder)}
                                                            value={
                                                                typeof finalCalculation?.shippingFee === 'number'
                                                                    ? finalCalculation.shippingFee.toFixed(2)
                                                                    : String(finalCalculation?.shippingFee ?? "0")
                                                            }
                                                            onChangeText={(value: any) => {
                                                                setFinalCalculation((prev) => ({
                                                                    ...prev,
                                                                    shippingFee: value,
                                                                }));
                                                                setShippingFee(
                                                                    Number(!isNaN(value) ? value : 0)
                                                                );
                                                                setFieldValue("status", {
                                                                    label: "Awaiting approval",
                                                                    value: 0,
                                                                });
                                                            }}
                                                        />
                                                    </View>
                                                </View>)
                                                }

                                                <View style={styles.row}>
                                                    <View style={styles.column}>
                                                        <Text style={[styles.label, styles.alignLabel]}>{t("adminMenu.orderSection.createOrderForm.InvoiceTotal")}</Text>
                                                        <TextInput
                                                            style={[styles.input, webNoOutline]}
                                                            editable={false}
                                                            value={
                                                                finalCalculation?.totalInvoice != null
                                                                    ? (
                                                                        finalCalculation.totalInvoice +
                                                                        (couponInfo ? (finalCalculation?.couponDiscount || 0) : 0)
                                                                    ).toFixed(2).toString()
                                                                    : "0.00"
                                                            }
                                                        />
                                                    </View>

                                                    <View style={styles.column}>
                                                        <Text style={[styles.label, styles.alignLabel]}>Total Vat</Text>
                                                        <TextInput
                                                            style={[styles.input, webNoOutline]}
                                                            editable={false}
                                                            value={finalCalculation?.finalVatOnProduct?.toFixed(2).toString() || "0.00"}
                                                        />
                                                    </View>
                                                </View>

                                                <View style={[styles.row, finalCalculation?.kastenpfand > 0 ? undefined : { marginBottom: 0 }]}>
                                                    <View style={styles.column}>
                                                        <Text style={[styles.label, styles.alignLabel]}>Pfand <Text style={{ fontSize: 11, color: "#64748B" }}>{invoiceSummary.showVatColumns && invoiceSummary.pfandTaxRatePercentage > 0 ? `(incl. ${Math.round(invoiceSummary.pfandTaxRatePercentage)}% VAT)` : ""}</Text></Text>
                                                        <TextInput
                                                            style={[styles.input, webNoOutline]}
                                                            editable={false}
                                                            value={finalCalculation?.pFand?.toFixed(2).toString() || "0.00"}
                                                        />
                                                    </View>
                                                    <View style={styles.column}>
                                                        <Text style={[styles.label, styles.alignLabel, { color: "#223794" }]}>{t("adminMenu.orderSection.createOrderForm.GrandTotal")}</Text>
                                                        <TextInput
                                                            style={[styles.input, webNoOutline, { backgroundColor: "#EEF2FF", borderColor: "#C7D2FE", color: "#223794", fontWeight: "800" }]}
                                                            editable={false}
                                                            value={
                                                                finalCalculation?.totalInvoice
                                                                    ? session?.userDetails?.userRole !== 5
                                                                        ? (
                                                                            finalCalculation?.totalInvoice +
                                                                            Number(finalCalculation?.shippingFee) +
                                                                            finalCalculation?.pFand +
                                                                            (finalCalculation?.kastenpfand || 0) +
                                                                            finalCalculation?.finalVatOnProduct
                                                                        ).toFixed(2).toString()
                                                                        : (
                                                                            finalCalculation?.totalInvoice +
                                                                            finalCalculation?.pFand +
                                                                            (finalCalculation?.kastenpfand || 0) +
                                                                            finalCalculation?.finalVatOnProduct
                                                                        ).toFixed(2).toString()
                                                                    : "0.00"
                                                            }
                                                        />
                                                    </View>
                                                </View>

                                                {finalCalculation?.kastenpfand > 0 ? (
                                                    <View style={[styles.row, { marginBottom: 0 }]}>
                                                        <View style={styles.column}>
                                                            <Text style={[styles.label, styles.alignLabel]}>Kastenpfand <Text style={{ fontSize: 11, color: "#64748B" }}>{invoiceSummary.showVatColumns && invoiceSummary.kastenpfandTaxRatePercentage > 0 ? `(incl. ${Math.round(invoiceSummary.kastenpfandTaxRatePercentage)}% VAT)` : ""}</Text></Text>
                                                            <TextInput
                                                                style={[styles.input, webNoOutline]}
                                                                editable={false}
                                                                value={finalCalculation?.kastenpfand?.toFixed(2).toString() || "0.00"}
                                                            />
                                                        </View>
                                                        <View style={[styles.column, { opacity: 0 }]} />
                                                    </View>
                                                ) : null}
                                            </View>


                                            {order?.status == 5 && <View style={{ zIndex: 555 }}>
                                                <View style={styles.content}>
                                                    <Text style={styles.text}>{t("common.OrderCancelled")}</Text>
                                                </View>
                                            </View>}

                                            {order?.status == 4 && <View style={{ zIndex: 555 }}>
                                                <View style={styles.content}>
                                                    <Text style={[styles.text, { color: "green" }]}>{t("common.OrderCompleted")}</Text>
                                                </View>
                                            </View>}


                                            <View style={styles.formCard}>
                                                <View style={styles.sectionHeaderRow}>
                                                    <View style={styles.sectionIconBadge}>
                                                        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                            <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                                        </Svg>
                                                    </View>
                                                    <Text style={styles.sectionHeaderTitle}>Notes, Status & Promotions</Text>
                                                </View>

                                                <Text style={styles.label}>{t("adminMenu.orderSection.createOrderForm.Remark")}</Text>
                                                <TextInput
                                                    style={[styles.textArea, webNoOutline]}
                                                    placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterRemark")}`}
                                                    multiline={true}
                                                    numberOfLines={5}
                                                    editable={!(order?.userDetails?.userRoleDet?.[0]?.isAdmin == 4 ||
                                                        session?.userDetails?.userRole === 5)}
                                                    onChangeText={(text) => {
                                                        const filteredText = removeEmojis(text);
                                                        setFieldValue("remark", filteredText)
                                                    }}
                                                    value={values.remark}
                                                    placeholderTextColor="#94A3B8"
                                                />

                                                <Text style={[styles.label, { marginTop: 12 }]}>{t("adminMenu.orderSection.createOrderForm.CustomerComment")}</Text>
                                                <TextInput
                                                    style={[styles.textArea, webNoOutline]}
                                                    placeholder={`${t("adminMenu.orderSection.createOrderForm.EnterRemark")}`}
                                                    multiline={true}
                                                    numberOfLines={5}
                                                    editable={!(order?.userDetails?.userRoleDet?.[0]?.isAdmin == 4 ||
                                                        session?.userDetails?.userRole === 5)}
                                                    onChangeText={(text) => {
                                                        const filteredText = removeEmojis(text);
                                                        setFieldValue("customerComments", filteredText)
                                                    }}
                                                    value={values.customerComments}
                                                    placeholderTextColor="#94A3B8"
                                                />

                                                {order ? (
                                                    <>
                                                        <Text style={[styles.label, { marginTop: 12 }]}>{t("adminMenu.orderSection.Status")}</Text>
                                                        <AdminDropdown
                                                            key={`status-${order?.id ?? 'new'}-${statusList.length}`}
                                                            style={[styles.additionalInput, { marginBottom: 8 }]}
                                                            data={statusList}
                                                            labelField="label"
                                                            valueField="value"
                                                            placeholder={t("adminMenu.orderSection.EnterStatus")}
                                                            value={values?.status}
                                                            onChange={(status: any) => {
                                                                setFieldValue("status", status);
                                                                setOrderStatus(status);
                                                                setAdditionalUpdates({
                                                                    ...additionalUpdates,
                                                                    changedStatus: status.label,
                                                                });
                                                            }}
                                                            autoScroll={false}
                                                            disable={
                                                                isLoading ||
                                                                    session?.userDetails?.userRole === 5 ||
                                                                    (order?.status > 0 && values?.status?.value == 0)
                                                                    ? true
                                                                    : false
                                                            }
                                                        />
                                                    </>
                                                ) : null}

                                                {session?.userDetails?.userRole !== 5 &&
                                                    !isAnAssigedOrder &&
                                                    !isPaidOrder &&
                                                    !allProductsAreVapesGas &&
                                                    !isLoading && (<View style={styles.couponContainer}>
                                                        <CouponApplingForm
                                                            order={order}
                                                            productList={myOrderList}
                                                            userId={userSelected?.value || 0}
                                                            dictonary={"en"}
                                                            removeCoupon={true}
                                                            existingCoupon={couponInfo}
                                                            onRemoveCoupon={() => setCouponInfo(null)}
                                                        />
                                                    </View>)}
                                            </View>

                                            {userSelected?.value ? (
                                                <View style={styles.addressDetailContainer}>
                                                    <View style={[styles.sectionHeaderRow, { justifyContent: "space-between" }]}>
                                                        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                                            <View style={styles.sectionIconBadge}>
                                                                <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                    <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="#223794" strokeWidth={2} />
                                                                    <Path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="#223794" strokeWidth={2} />
                                                                </Svg>
                                                            </View>
                                                            <Text style={styles.addressDetailText}>
                                                                {t("adminMenu.orderSection.AddressDetails")}
                                                            </Text>
                                                        </View>
                                                        {!isAnAssigedOrder && !isPaidOrder && !order && (
                                                            <View style={{ justifyContent: "flex-end", flexDirection: "row" }}>
                                                                {modifyAddressAlert ?
                                                                    <TouchableOpacity onPress={() => {
                                                                        setModifyAddressAlert(false)
                                                                        setShowConfirmAlert(true);
                                                                        setVisibleDialog(true)
                                                                    }}>
                                                                        <EditPencilIcon />
                                                                    </TouchableOpacity>
                                                                    : order?.id &&
                                                                    <TouchableOpacity onPress={() => setModifyAddressAlert(true)}>
                                                                        <Text style={{ color: "#15803D", borderColor: "#BBF7D0", backgroundColor: "#DCFCE7", borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, fontSize: 12, fontWeight: "700" }}>{t("common.SameAsPreviousAddress")}</Text>
                                                                    </TouchableOpacity>}
                                                            </View>)}
                                                    </View>
                                                    <View style={{ marginBottom: 4, marginTop: 2 }}>
                                                        {isAddressLoading ? (
                                                            <View style={{ height: 100, justifyContent: 'center', alignItems: 'center' }}>
                                                                <ActivityIndicator size="small" color={COLOURS.blue} />
                                                                <Text style={{ color: '#64748B', marginTop: 6, fontSize: isTablet ? 15 : 13 }}>{t("loading.PleaseWaitLoading")}...</Text>
                                                            </View>
                                                        ) : (
                                                            <AdminAddressBoxs
                                                                getProductList={getProductList}
                                                                handleSubmit={addNewAddress}
                                                                setShowAddressModal={setShowAddressModal}
                                                                adminPannel={true}
                                                                modifyAddressAlert={modifyAddressAlert}
                                                                userId={userSelected?.value}
                                                                showAddressModal={showAddressModal}
                                                                orderAddress={selectedUserAddressDetails}
                                                                userSelected={userSelected}
                                                                isPaidOrder={isPaidOrder}
                                                            />
                                                        )}
                                                    </View>
                                                </View >
                                            ) : null}

                                            {(!order || hasPermission("edit-order", session?.user?.alias)) && (
                                                <View style={[styles.buttonContainer, isKeyboardVisible ? {
                                                    ...Platform.select({
                                                        ios: { marginBottom: 100 },
                                                        android: { marginBottom: 100 },
                                                    })
                                                } : {}]}>
                                                    <Button
                                                        mode="outlined"
                                                        onPress={() => {
                                                            navigateToList()
                                                        }}
                                                        style={styles.footerCancelBtn}
                                                    >
                                                        <Text style={{ color: "#334155", fontSize: isTablet ? 16 : 14, fontWeight: "700" }}>
                                                            {`${t("adminMenu.orderSection.createOrderForm.Cancel")}`}
                                                        </Text>
                                                    </Button>
                                                    <Button
                                                        mode="contained"
                                                        loading={loadingSubmit || isAddressLoading}
                                                        disabled={loadingSubmit || isAddressLoading}
                                                        onPress={() => {
                                                            if (
                                                                order &&
                                                                orderStatus?.value !== 0 &&
                                                                iniOrderStatus.value !== 0 &&
                                                                dirty == true
                                                            ) {
                                                                setVisibleEditConfirmation(true);
                                                                setShowModal(true)
                                                            } else {
                                                                setVisibleEditConfirmation(false);
                                                                priceError ? toast.show(priceError, {
                                                                    type: 'sucess',
                                                                    placement: "bottom",
                                                                    duration: 2000,
                                                                    animationType: "zoom-in",
                                                                }) : handleSubmit(values, myOrderList, undefined, setFieldValue);
                                                            }
                                                        }}
                                                        style={styles.footerSubmitBtn}
                                                        textColor="#fff"
                                                    >
                                                        <Text style={{ fontSize: isTablet ? 16 : 14, color: "#fff", fontWeight: "700" }}>{order && order?.id ? t("adminMenu.orderSection.createOrderForm.UpdateOrder") : t("adminMenu.orderSection.createOrderForm.CreateOrder")}</Text>
                                                    </Button>

                                                </View>)}

                                            {showModal ? (
                                                <ConfirmDialogPopup
                                                    visible={visibleEditConfirmation}
                                                    title={t("adminMenu.orderSection.createOrderForm.Confirmation")}
                                                    message={`${t("adminMenu.orderSection.createOrderForm.OrderIs")} ${orderStatus?.label?.toLowerCase()}, ${t("adminMenu.orderSection.createOrderForm.EditOrderModalMsg")}`}
                                                    iconType="warning"
                                                    confirmText={t("adminMenu.orderSection.createOrderForm.Proceed")}
                                                    cancelText={t("adminMenu.orderSection.createOrderForm.Abort")}
                                                    onConfirm={() => {
                                                        let dataValues = {
                                                            ...values,
                                                            status: { label: "Awaiting approval", value: 0 },
                                                        };
                                                        handleSubmit(dataValues, myOrderList, undefined, setFieldValue);
                                                        setShowModal(false);
                                                        setVisibleEditConfirmation(false);
                                                    }}
                                                    onCancel={() => {
                                                        setShowModal(false);
                                                        setVisibleEditConfirmation(false);
                                                    }}
                                                />
                                            ) : null}

                                        </View >

                                    </>
                                )
                            }
                            }

                        </Formik>
                    </View>
                </ScrollView>

            </KeyboardAvoidingView >
            {
                sendInvoiceInMail && <Modal
                    visible={sendInvoiceInMail}
                    transparent={true}
                    animationType="fade"
                >
                    <View style={styles.overlay}>
                        <View style={[styles.modalContent, isKeyboardVisible ? {
                            ...Platform.select({
                                ios: { marginBottom: 200 }
                            })
                        } : {}]}>
                            <Text style={styles.title}>{t("adminMenu.orderSection.createOrderForm.SendingInvoiceThroughMail")}</Text>

                            <View style={styles.fieldContainer}>
                                <Text style={styles.label}>Email To</Text>
                                <TextInput
                                    style={[styles.input, webNoOutline]}
                                    value={emailTo}
                                    onChangeText={(text) => {
                                        setEmailTo(text)
                                        if (!isValidEmail(text)) {
                                            setEmailToError(`${t("adminMenu.orderSection.createOrderForm.EnterValidEmail")}`);
                                        } else {
                                            setEmailToError("");
                                        }
                                    }}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    placeholder="write email here"
                                    placeholderTextColor="#94A3B8"
                                />
                                {emailToError !== "" && (
                                    <Text style={{ color: "#DC2626", marginTop: 4, fontSize: 12, fontWeight: "600" }}>{emailToError}</Text>
                                )}
                            </View>

                            <View style={styles.fieldContainer}>
                                <Text style={styles.label}>Cc To (optional)</Text>
                                <TextInput
                                    style={[styles.input, webNoOutline]}
                                    value={carbonCopyTo}
                                    onChangeText={(text) => setCarbonCopyTo(text)}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    placeholder="write email here"
                                    placeholderTextColor="#94A3B8"
                                />
                            </View>

                            {invoiceLoading ? (
                                <View style={styles.loadingContainer}>
                                    <Text style={styles.loadingText}>
                                        Please wait while we process and send your invoice via email.
                                    </Text>
                                    <ActivityIndicator size="large" color={COLOURS.blue} style={{ marginTop: 16 }} />
                                </View>
                            ) : (
                                <View style={styles.buttonRow}>
                                    <TouchableOpacity
                                        style={styles.cancelButton}
                                        activeOpacity={0.75}
                                        onPress={() => {
                                            setSendInvoiceInMail(false)
                                            setEmailToError("")
                                        }}
                                    >
                                        <Text style={[styles.buttonText, { color: "#334155" }]}>{t("adminMenu.orderSection.createOrderForm.Cancel")}</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.confirmButton, !emailTo || emailToError ? { backgroundColor: "#CBD5E1" } : {}]}
                                        activeOpacity={0.8}
                                        onPress={() => {
                                            if (!emailTo || emailToError) {
                                                return;
                                            }
                                            setEmailToError("")
                                            setSendInvoiceInMail(false)
                                            setTimeout(() => {
                                                sendInvoiceThroughMail()
                                            }, 300)
                                        }}
                                        disabled={!emailTo || emailToError !== ""}
                                    >
                                        <Text style={styles.buttonText}>{t("adminMenu.orderSection.createOrderForm.Confirm")}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>
                </Modal>
            }

            {/* Modal for camera — use WebBarcodeScanner on web, VisionCamera on native */}
            {
                showScanner && (
                    Platform.OS === 'web' ? (
                        <WebBarcodeScanner
                            onClose={() => setShowScanner(false)}
                            onCodeScanned={(data) => {
                                setShowScanner(false);
                                handleCodeScanned(data);
                            }}
                        />
                    ) : (
                        <CameraScanner
                            hasPermissionCamera={hasPermissionCamera}
                            onClose={() => setShowScanner(false)}
                            onCodeScanned={(data) => {
                                setShowScanner(false); // 👈 CLOSE FIRST
                                handleCodeScanned(data);
                            }}
                        />
                    )
                )
            }
        </View >
    )
}

const CameraScanner = ({
    hasPermissionCamera,
    onClose,
    onCodeScanned,
}: {
    hasPermissionCamera: boolean;
    onClose: () => void;
    onCodeScanned: (codes: any[]) => void;
}) => {
    const {
        Camera,
        useCameraDevice,
        useCodeScanner,
        useCameraFormat,
    } = require('react-native-vision-camera');
    const { Vibration } = require('react-native');
    const isFocused = useIsFocused();
    const [appActive, setAppActive] = React.useState(true);
    const [cameraActive, setCameraActive] = React.useState(true);

    React.useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextState) => {
            setAppActive(nextState === 'active');
        });
        return () => subscription.remove();
    }, []);

    const device = useCameraDevice('back');
    const cameraRef = React.useRef<any>(null);
    const [torch, setTorch] = React.useState(false);
    const [zoom, setZoom] = React.useState(1.5); // 1.5x zoom by default to eliminate glare and curves
    const [antiGlare, setAntiGlare] = React.useState(false);
    const lastInteractionRef = React.useRef(Date.now());

    // Choose format: Full HD (1920x1080) at 60 FPS (fallback to 30 FPS) for smooth motion tracking
    const format = useCameraFormat(device, [
        { videoResolution: { width: 1920, height: 1080 } },
        { fps: 60 },
        { fps: 30 }
    ]);

    // Keep onCodeScanned stable to avoid closures
    const onCodeScannedRef = React.useRef(onCodeScanned);
    onCodeScannedRef.current = onCodeScanned;

    // Scan once: prevent multiple triggers per session
    const isScanningRef = React.useRef(true);

    // Auto-Zoom Search Cycle: Toggles zoom between 1.5x and 2.5x if camera is idle for 2.5s
    React.useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            if (now - lastInteractionRef.current >= 2500) {
                setZoom(prev => (prev <= 1.8 ? 2.5 : 1.5));
            }
        }, 2500);

        return () => clearInterval(interval);
    }, []);

    const codeScanner = useCodeScanner({
        // Limit symbologies for optimal CPU loop speed (50-70% speed up)
        codeTypes: ['qr', 'code-128', 'code-39', 'ean-13', 'ean-8', 'upc-e'],
        onCodeScanned: (codes: any[]) => {
            if (!isScanningRef.current) return;

            if (codes.length > 0 && codes[0].value) {
                isScanningRef.current = false;
                try {
                    Vibration.vibrate(100);
                } catch {
                    // Ignore haptic errors on unsupported simulators
                }
                setCameraActive(false);
                setTimeout(() => {
                    onCodeScannedRef.current([{ value: codes[0].value }]);
                }, 150);
            }
        }
    });

    const toggleTorch = () => {
        lastInteractionRef.current = Date.now();
        setTorch(prev => !prev);
    };

    const handleZoomIn = () => {
        lastInteractionRef.current = Date.now();
        setZoom(prev => Math.min(prev + 0.5, 5.0)); // Zoom cap at 5.0x
    };

    const handleZoomOut = () => {
        lastInteractionRef.current = Date.now();
        setZoom(prev => Math.max(prev - 0.5, 1.0)); // Zoom floor at 1.0x
    };

    const handleTapToFocus = async (event: any) => {
        lastInteractionRef.current = Date.now();
        if (cameraRef.current) {
            try {
                const { locationX, locationY } = event.nativeEvent;
                await cameraRef.current.focus({
                    x: locationX,
                    y: locationY,
                });
            } catch {
                // Focus failure safe (e.g. simulator or non-supporting lenses)
            }
        }
    };

    return (
        <Modal visible={true} animationType="slide" transparent={false} onRequestClose={onClose}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <BackArrow onCloseFilter={onClose} />
            </TouchableOpacity>
            {hasPermissionCamera ? (
                <View
                    style={styles.scannerContainer}
                    onStartShouldSetResponder={() => true}
                    onResponderRelease={handleTapToFocus}
                >
                    {device != null ? (
                        <Camera
                            ref={cameraRef}
                            style={styles.absoluteFill}
                            device={device}
                            isActive={isFocused && appActive && cameraActive}
                            codeScanner={codeScanner}
                            torch={torch ? 'on' : 'off'}
                            zoom={zoom}
                            format={format}
                            exposure={antiGlare ? -1.5 : 0}
                        />
                    ) : (
                        <View style={styles.permissionContainer}>
                            <ActivityIndicator size="large" color={COLOURS.blue} />
                            <Text style={styles.permissionDescription}>Initializing Camera...</Text>
                        </View>
                    )}
                    <View style={styles.scanOverlay} pointerEvents="none">
                        <View style={styles.scanFrame} />
                    </View>
                    <Text style={styles.scanHintText}>
                        Align barcode within the frame. (Zoom: {zoom.toFixed(1)}x)
                    </Text>

                    {/* Controls container */}
                    <View style={{
                        position: 'absolute',
                        bottom: 40,
                        left: 10,
                        right: 10,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                    }}>
                        <TouchableOpacity
                            style={{
                                backgroundColor: 'rgba(0,0,0,0.6)',
                                paddingVertical: 10,
                                paddingHorizontal: 8,
                                borderRadius: 20,
                                flex: 1,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(255,255,255,0.3)',
                            }}
                            onPress={handleZoomOut}
                        >
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>Zoom -</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={{
                                backgroundColor: torch ? 'rgba(255,215,0,0.7)' : 'rgba(0,0,0,0.6)',
                                paddingVertical: 10,
                                paddingHorizontal: 8,
                                borderRadius: 20,
                                flex: 1.5,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: torch ? '#FFD700' : 'rgba(255,255,255,0.3)',
                            }}
                            onPress={toggleTorch}
                        >
                            <Text style={{ color: torch ? '#000' : '#fff', fontSize: 12, fontWeight: 'bold' }}>
                                {torch ? 'Torch ON' : 'Torch OFF'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={{
                                backgroundColor: antiGlare ? 'rgba(30,144,255,0.7)' : 'rgba(0,0,0,0.6)',
                                paddingVertical: 10,
                                paddingHorizontal: 8,
                                borderRadius: 20,
                                flex: 1.5,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: antiGlare ? '#1E90FF' : 'rgba(255,255,255,0.3)',
                            }}
                            onPress={() => setAntiGlare(prev => !prev)}
                        >
                            <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>
                                {antiGlare ? 'Glare ON' : 'Anti-Glare'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={{
                                backgroundColor: 'rgba(0,0,0,0.6)',
                                paddingVertical: 10,
                                paddingHorizontal: 8,
                                borderRadius: 20,
                                flex: 1,
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor: 'rgba(255,255,255,0.3)',
                            }}
                            onPress={handleZoomIn}
                        >
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>Zoom +</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <View style={styles.permissionContainer}>
                    <Text style={styles.permissionTitle}>Camera Access Required</Text>
                    <Text style={styles.permissionDescription}>
                        To scan barcodes, please allow camera access from your device settings.
                    </Text>
                    <TouchableOpacity style={styles.settingsButton} onPress={() => Linking.openSettings()}>
                        <Text style={styles.settingsButtonText}>Open Settings</Text>
                    </TouchableOpacity>
                </View>
            )}
        </Modal>
    );
};

export default OrderCreate

//comment This functionality is using for get product list by calling API "/get-products-listing"
// export async function getproducts({ config, roleId }: any) {
//     let resData = null;
//     try {
//         const response = await ApiService.get(
//             config?.accessToken
//                 ? `/get-protected-products-listing?priceForRole=${roleId}&ps=${-1}&shopPage=${true}`
//                 : `/get-products-listing`,
//             {},
//             config,
//         );
//         const data = await response.json();
//         if (data?.status === 1 && data?.data) {
//             resData = data?.data;
//         } else if (data?.status === 0) {
//             resData = data?.message;
//         }
//     } catch (error) {
//         resData = error;
//     }
//     return resData || [];
// }

//comment This functionality is using for get user list by calling API "/get-users-listing"
export async function getUsers({ config, showDeleted }: any) {
    let users = null;
    try {
        const response = await ApiService.get(`/get-users-listing?showDeleted=${showDeleted}&ps=${-1}`, {}, config);
        const data = await response.json();
        if (data?.status === 1 && data?.data) {
            users = data?.data;
        } else if (data?.status === 0) {
            users = data?.message;
        }
    } catch (error) {
        users = error;
    }
    return users;
}

//comment This functionality is using for get Categories list by calling API "/get-category-listing"
export async function getCategories() {
    let Categories = null;
    try {
        const response = await ApiService.get(`/get-category-listing`);
        const data = await response.json();
        if (data?.status === 1 && data?.data) {
            Categories = data?.data;
        } else if (data?.status === 0) {
            Categories = data?.message;
        }
    } catch (error) {
        Categories = error;
    }
    return Categories;
}

//comment This functionality is using for get Orders list by calling API "/order/${orderId}"
export async function getOrders(orderId: any, config: any) {
    let resData = null;
    try {
        const response = await ApiService.get(`/order/${orderId}`, {}, config);
        const data = await response.json();
        if (data?.status === 1 && data?.data) {
            resData = data?.data;
        } else if (data?.status === 0) {
            resData = data?.message;
        }
    } catch (error) {
        resData = error;
    }
    return resData;
}
