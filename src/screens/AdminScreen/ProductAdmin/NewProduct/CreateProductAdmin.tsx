import { IMAGE_BASE_URL } from "@envModule";
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import dayjs from 'dayjs';
import { Formik } from "formik";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, InteractionManager, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import ImageCropPicker from 'react-native-image-crop-picker';
import { Button, HelperText, PaperProvider, TextInput } from 'react-native-paper';
import Svg, { Path } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import Tooltip from 'react-native-walkthrough-tooltip';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from 'yup';
import styles from '.';
import { COLOURS } from '../../../../Util/Color';
import { useCollapsibleHeader } from '../../../../Util/useCollapsibleHeader';
import { baseEncryptIt, calculateDaysLeft, convertToBerlinTime, hasPermission, slugify, translate, useScrollViewScrollToTopOnFocus } from '../../../../Util/Utilities';
import AdminDropdown from '../../../../components/AdminCommonSearch/AdminDropdown';
import CollapsibleHeaderOverlay from '../../../../components/AppHeader/CollapsibleHeaderOverlay';
import Header from '../../../../components/AppHeader/Header';
import BarcodeComponent from '../../../../components/BarCodeComponent/BarCode';
import DeleteAdminIcon from '../../../../components/Icons/DeleteAdmin/DeleteAdmin';
import InfoIcon from '../../../../components/Icons/Info/Info';
import TranslateIcon from '../../../../components/Icons/Translate/Translate';
import UploadIcon from '../../../../components/Icons/Upload/Upload';
import { windowWidth } from '../../../../constants/common.constants';
import { getCategoryList } from '../../../../redux/slices/category/categorySlice';
import { getFlavorList } from '../../../../redux/slices/flavour/flavorSlice';
import { getOriginList } from "../../../../redux/slices/origin/originSlice";
import { clearProductDetails, getExpiryRulesList, getProductInfo, resetProduct } from '../../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../../redux/store';
import ApiService from '../../../../services/ApiService';
import AdminLoading from '../../../../components/AdminLoading/AdminLoading';

type Errors = {
    [key: string]: any;
};

let TouchableOpacity: any;

if (Platform.OS === 'ios') {
    // Import from 'react-native-gesture-handler' for iOS
    TouchableOpacity = require('react-native-gesture-handler').TouchableOpacity;
} else {
    // Import from 'react-native' for Android
    TouchableOpacity = require('react-native').TouchableOpacity;
}
const ProductCreate = () => {
    const route = useRoute();
    // const insets = useSafeAreaInsets();
    const toast = useToast();
    const { t } = useTranslation()
    const filteredProductDetails: any = {}
    const [error, setErrors] = useState({});
    const dispatch: AppDispatch = useDispatch();
    const [date, setDate] = useState(new Date());
    const [isLoading, setIsLoading] = useState(true);
    const [userList, setUserList] = useState<any>([])
    const scrollViewRef = useScrollViewScrollToTopOnFocus();
    const [brandOptions, setBrandOptions] = useState<any>([])
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [category, setCategoriesOptions] = useState<any>([])
    const { productId, randomValue, setOnNavigate, category: categoryData, setBrandFilter,
        setCategoryFilter,
        setOutOfStockProduct,
        setVisibleProduct,
        setExpiryFilter }: any = route?.params || {};
    const [tooltipVisible, setTooltipVisible] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const navigation = useNavigation<DrawerNavigationProp<any>>();
    const formatDate = (date: any) => dayjs(date).format('DD/MM/YYYY');
    const originList = useSelector((state: RootState) => state.origin.originList);
    const flavorList = useSelector((state: RootState) => state?.flavour?.flavorList);
    const categoryList = useSelector((state: RootState) => state?.category?.categoryList);
    const session = useSelector((state: RootState) => state?.auth?.session);
    const productDetails: any = useSelector((state: RootState) => state?.product?.product)
    const [previewImages, setPreviewImages] = useState(productDetails?.images || null)
    const [existingImages, setExistingImages] = useState(productDetails?.images || null)
    const [users, setUsers] = useState(userList && Array.isArray(userList) && userList.length > 0
        ? userList?.filter(user => user?.isAdmin === 0 || user?.isAdmin === 4) : [])
    const [newPrice, setNewPrice] = useState(users)
    const [selectedRadio, setSelectedRadio] = useState(Number(productDetails?.priceType) || 0,);
    const isTablet = windowWidth >= 600
    const expiryRules = useSelector((state: RootState) => state.product.expiryRules);

    const [cropQueue, setCropQueue] = useState<any[]>([]);
    const [cropSetFieldValue, setCropSetFieldValue] = useState<any>(null);
    const [cropFieldName, setCropFieldName] = useState<string>('');
    const productImageRef = React.useRef<any[]>([]);

    useEffect(() => {
        if (cropQueue.length > 0) {
            const currentImage = cropQueue[0];

            if (Platform.OS === 'web') {
                const webAsset = {
                    fileName: currentImage.fileName || 'image.jpg',
                    fileSize: currentImage.fileSize,
                    height: currentImage.height,
                    imagePath: currentImage.uri,
                    isPrimary: false,
                    type: currentImage.type || 'image/jpeg',
                    uri: currentImage.uri,
                    width: currentImage.width,
                    file: currentImage.file,
                };
                setPreviewImages((prev: any) => [...(prev ?? []), webAsset]);
                const updatedImages = [...productImageRef.current, webAsset];
                if (cropSetFieldValue && cropFieldName) {
                    cropSetFieldValue(cropFieldName, updatedImages);
                }
                setCropQueue((prev) => prev.slice(1));
                return;
            }

            const startCrop = () => {
                const imagePath = Platform.OS === 'ios' && currentImage.uri
                    ? decodeURI(currentImage.uri)
                    : currentImage.uri;

                ImageCropPicker.openCropper({
                    path: imagePath,
                    width: 800,
                    height: 800,
                    cropping: true,
                    compressImageQuality: 0.9,
                    mediaType: 'photo',
                }).then((croppedImage) => {
                    const croppedAsset = {
                        fileName: croppedImage.filename || currentImage.fileName || 'cropped-image.jpg',
                        fileSize: croppedImage.size,
                        height: croppedImage.height,
                        imagePath: croppedImage.path,
                        isPrimary: false,
                        type: croppedImage.mime || 'image/jpeg',
                        uri: croppedImage.path,
                        width: croppedImage.width,
                    };

                    // Update preview list
                    setPreviewImages((prev: any) => [...(prev ?? []), croppedAsset]);

                    // Update Formik values using current value in ref
                    const updatedImages = [...productImageRef.current, croppedAsset];
                    if (cropSetFieldValue && cropFieldName) {
                        cropSetFieldValue(cropFieldName, updatedImages);
                    }

                    // Advance queue
                    setCropQueue((prev) => prev.slice(1));
                }).catch((err) => {
                    console.log("Crop cancelled or error:", err);
                    // Advance queue anyway to allow processing the next image
                    setCropQueue((prev) => prev.slice(1));
                });
            };

            if (Platform.OS === 'ios') {
                setTimeout(startCrop, 600); // Allow image picker transition to fully dismiss on iOS
            } else {
                startCrop();
            }
        }
    }, [cropQueue]);

    //comment: This UseEffect is using for set user state variable
    useEffect(() => {
        setSelectedRadio(productDetails?.priceType || 0)
    }, [productDetails])

    useEffect(() => {
        setUsers(userList)
    }, [userList])

    //comment: This Functionality is using for handle select multiple image 
    // const handleMultipleImagePicker = ({ setFieldValue, values }: any) => {
    //     launchImageLibrary(
    //         {
    //             mediaType: 'photo',
    //             selectionLimit: 0, // 0 means no limit, allowing multiple selections
    //         },
    //         (response) => {
    //             if (response.didCancel) {
    //                 toast.show('User cancelled image picker', {
    //                     type: "success",
    //                     placement: "bottom",
    //                     duration: 2000,
    //                     animationType: "zoom-in",
    //                     successColor: "green"
    //                 });
    //             } else if (response.errorCode) {

    //             } else {
    //                 // Process the selected images
    //                 if (response.assets) {
    //                     const newImages = response.assets.map(asset => ({
    //                         ...asset,
    //                         imagePath: asset.uri,
    //                         isPrimary: false,
    //                     }));
    //                     setPreviewImages([...previewImages ?? [], ...newImages]);
    //                     setFieldValue('productImage', [...(values.productImage ?? []), ...newImages]);
    //                 }
    //             }
    //         }
    //     );
    // };

    const handleMultipleImagePicker = ({ setFieldValue, values }: any) => {
        if (Platform.OS === 'web' && typeof document !== 'undefined') {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.multiple = true;
            input.style.display = 'none';
            input.onchange = () => {
                const files = Array.from(input.files || []);
                if (input.parentNode) input.parentNode.removeChild(input);
                if (!files.length) return;
                const queue = files.map((file) => ({
                    uri: URL.createObjectURL(file),
                    fileName: file.name,
                    fileSize: file.size,
                    type: file.type || 'image/jpeg',
                    file,
                }));
                setCropFieldName('productImage');
                setCropSetFieldValue(() => setFieldValue);
                setCropQueue(queue);
            };
            document.body.appendChild(input);
            input.click();
            return;
        }

        InteractionManager.runAfterInteractions(() => {
            launchImageLibrary({ mediaType: 'photo', selectionLimit: 0 })
                .then((response) => {
                    if (response.didCancel || !response.assets) return;
                    if (response.errorCode) {
                        toast.show('Error picking images', { type: 'danger', placement: 'bottom', duration: 2000 });
                        return;
                    }
                    const queue = response.assets.map((asset) => ({
                        uri: asset.uri,
                        fileName: asset.fileName,
                        type: asset.type,
                    }));
                    setCropFieldName('productImage');
                    setCropSetFieldValue(() => setFieldValue);
                    setCropQueue(queue);
                })
                .catch((err) => {
                    console.log('Image picker error:', err);
                    toast.show('Error picking images', { type: 'danger', placement: 'bottom', duration: 2000 });
                });
        });
    };


    useEffect(() => {
        const config = {
            accessToken: session?.user?.accessToken,
        };
        //@ts-ignore
        dispatch(getOriginList({ config }));
        //@ts-ignore
        dispatch(getFlavorList({ config }));

        if (!categoryData || categoryData.length === 0) {
            const encodedId = session?.user?.role == 5 ? baseEncryptIt(session.user.userId) : undefined;
            //@ts-ignore
            dispatch(getCategoryList({ config, encodedId }));
        }
    }, [categoryData]);

    //comment: This UseEffect is using for set state variable and calling functions to get data (getCategories, getRoles, getBrands)
    useEffect(() => {
        if (categoryData && categoryData.length > 0) {
            setCategoriesOptions(categoryData);
        } else if (Array.isArray(categoryList) && categoryList.length > 0) {
            const transformedCategories = categoryList.map((cat: any) => ({
                label: `${cat?.name}`,
                value: `${cat?.categorySlug}`,
                id: `${cat?.id}`,
            })).sort((a: any, b: any) => a.label.localeCompare(b.label));
            setCategoriesOptions(transformedCategories);
        }
    }, [categoryData, categoryList]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (session?.user?.accessToken) {
                    let dataList = await getRoles(session?.user?.accessToken) || [];
                    dataList = Array.isArray(dataList) ? dataList : [];
                    dataList.unshift({
                        id: 0,
                        name: "Default",
                        status: true,
                        isAdmin: 0,
                    });
                    setUserList(dataList)
                }
                const brand = await getBrands();
                const brandOptionsData = brand?.map((data: any) => ({ label: data?.name, value: data?.id })).sort((a: any, b: any) =>
                    a.label.toLowerCase().localeCompare(b.label.toLowerCase())
                );
                setBrandOptions(brandOptionsData)
            } catch (error) {

            } finally {
            }
        }
        fetchData()
    }, [])

    //comment: This Functionality is using for handle Delete image 
    const handleDeleteImage = async (index: any, imageId: any, setFieldValue: any, values: any) => {
        try {
            if (imageId) {
                const config = {
                    accessToken: session?.user?.accessToken,
                };
                // API call to delete image from server
                const response = await ApiService.delete(`/product-image/${imageId}`, config)
                const result = await response.json();
                if (result.status === 1) {
                    // Remove image from state
                    setPreviewImages(previewImages.filter((_: any, i: any) => i !== index));
                    setFieldValue('productImage', values?.productImage?.filter((_: any, i: any) => i !== index));
                }
            } else {
                // Remove locally selected image
                setPreviewImages(previewImages.filter((_: any, i: any) => i !== index));
                setFieldValue('productImage', values?.productImage?.filter((_: any, i: any) => i !== index));
            }
        } catch (error) {

        }
    };

    //comment: This Functionality is using for set Primary Image amoung selected images
    const setPrimaryImage = (index: any, setFieldValue: any) => {
        setFieldValue('primaryImage', index);
    };

    if (productDetails?.prices) {
        const defaultPrice = productDetails.prices.find(
            (price: any) => price.roleId === 0,
        );

        if (!defaultPrice) {
            filteredProductDetails["0"] = {
                unit_price: 1,
                total_price: 1,
                minimum_unit: 1,
                maximum_unit: null,
                step: 1,
            };
        }

        users.forEach((user) => {
            const userPrice = productDetails.prices.find(
                (price: any) => price.roleId === user.id,
            );
            if (userPrice) {
                const {
                    unit_price,
                    total_price,
                    minimum_unit,
                    maximum_unit,
                    step,
                    discount_total_price,
                    discount_unit_price,
                    id,
                } = userPrice;
                filteredProductDetails[user.id] = {
                    priceId: id,
                    unit_price,
                    total_price,
                    minimum_unit,
                    discount_total_price,
                    discount_unit_price,
                    maximum_unit,
                    step,
                };
            } else {
                filteredProductDetails[user.id] = {
                    unit_price: 1,
                    total_price: 1,
                    minimum_unit: 1,
                    maximum_unit: null,
                    step: 1,
                };
            }
        });
    }
    const getSelectValue = (options: any, id: any) =>
        options?.find((opt: any) => opt?.value === id) || null;

    const originOptions = useMemo(() => {
        return Array.isArray(originList)
            ? originList
                .filter((data: any) => data?.status == 1)
                .map((o: any) => ({ label: o?.originName, value: o?.id }))
                .sort((a: any, b: any) =>
                    a.label.toLowerCase().localeCompare(b.label.toLowerCase())
                )
            : [];
    }, [originList]);

    const flavourOptions = useMemo(() => {
        return Array.isArray(flavorList)
            ? flavorList
                .filter((data: any) => data.status == 1)
                .map((f: any) => ({ label: f.flavourName, value: f.id }))
                .sort((a: any, b: any) =>
                    a.label.toLowerCase().localeCompare(b.label.toLowerCase())
                )
            : [];
    }, [flavorList]);
    const [initialValues, setInitialValues] = useState({
        name: productDetails && productDetails?.name ? productDetails?.name : '',
        new: productDetails && productDetails?.new ? productDetails?.new : "",
        halal:
            productDetails && productDetails?.halal ? productDetails?.halal : "",
        nameDe:
            productDetails && productDetails?.nameDe ? productDetails?.nameDe : '',
        unitCount:
            productDetails && productDetails?.unitCount
                ? productDetails?.unitCount
                : 1,
        actualPrice:
            productDetails && productDetails?.actualPrice
                ? productDetails?.actualPrice
                : 0,
        price:
            productDetails && productDetails?.prices ? productDetails?.prices : users,
        slug: productDetails && productDetails?.slug ? productDetails?.slug : '',
        flavourId: getSelectValue(flavourOptions, productDetails?.flavourId),
        originId: getSelectValue(originOptions, productDetails?.originId),
        categoryId:
            productDetails && category?.length > 0
                ? category?.find(
                    (categorys: any) => categorys?.id == Number(productDetails?.categoryInfo?.id)
                )
                : null,
        brandId:
            productDetails && brandOptions?.length > 0
                ? brandOptions?.find(
                    (brand: any) => brand?.value === productDetails?.brand?.id
                )
                : null,
        availability:
            productDetails && productDetails?.availability
                ? productDetails?.availability
                : false,
        EANNumber:
            productDetails && productDetails?.EANNumber
                ? productDetails?.EANNumber
                : '',
        showProduct:
            productDetails &&
            productDetails?.showProduct &&
            !!productDetails?.showProduct,
        expiryDate:
            productDetails && productDetails.expiryDate
                ? String(productDetails.expiryDate).slice(0, 10) + 'T00:00'
                : dayjs().format('YYYY-MM-DD') + 'T00:00',
        primaryImage:
            productDetails &&
                productDetails?.images &&
                productDetails?.images?.length &&
                productDetails?.images?.findIndex((image: any) => image?.primaryImage) >= 0
                ? productDetails?.images?.findIndex((image: any) => image?.primaryImage)
                : 0,
        shortDescription:
            productDetails && productDetails?.shortDescription
                ? productDetails?.shortDescription
                : '',
        shortDescriptionDe:
            productDetails && productDetails?.shortDescriptionDe
                ? productDetails?.shortDescriptionDe
                : '',
        longDescription:
            productDetails && productDetails?.longDescription
                ? productDetails?.longDescription
                : '',
        longDescriptionDe:
            productDetails && productDetails?.longDescriptionDe
                ? productDetails?.longDescriptionDe
                : '',
        priceType: selectedRadio ? selectedRadio : 1,
        cent: (productDetails && (Number(productDetails.cent) === 0 || Number(productDetails.cent) === 0.25)) ? 0 : 1,
        pfand: productDetails?.pfand ?? 0,
        vatOnPfand: productDetails?.vatOnPfand ?? 19,
        isKastenpfandEnabled: productDetails?.isKastenpfandEnabled === true || productDetails?.isKastenpfandEnabled === 1 || productDetails?.isKastenpfandEnabled === "true" || productDetails?.isKastenpfandEnabled === "1",
        kastenpfand: productDetails?.kastenpfand ?? 0,
        vatOnKastenpfand: productDetails?.vatOnKastenpfand ?? 19,
    })


    //comment: this UseEffect is using for initial values of Create product page form 
    useEffect(() => {
        if (productDetails?.prices) {
            setSelectedRadio(Number(productDetails?.priceType) || 0);
            const dayesLeftForExpiry = calculateDaysLeft(
                productDetails?.expiryDate || new Date(),
            );
            const matchingRule: any = Array.isArray(expiryRules)
                ? expiryRules
                    .filter((rule: any) => rule?.status == 1) // Filter active rules first
                    .sort((a: any, b: any) => a.daysLeft - b.daysLeft) // Sort by `daysLeft`
                    .find((rule: any) => rule.daysLeft >= dayesLeftForExpiry) // Find the first matching rule
                : null;

            const newUsers = userList
                .filter((user: any) => user.isAdmin === 0 || user?.isAdmin === 4)
                .map((user: any) => ({ name: user.name, id: user?.id }));

            const newPrice: any = {};
            const isEdit = !!productDetails;

            if (!isEdit) {
                newPrice[0] = {
                    unit_price: 1,
                    total_price: 1,
                    minimum_unit: 1,
                    maximum_unit: null,
                    step: 1,
                };
            }

            newUsers.forEach((element: any) => {
                const priceObj = isEdit
                    ? productDetails?.priceType == 0
                        ? productDetails?.prices?.find((price: any) => price.roleId == 0)
                        : productDetails?.prices?.find((price: any) => price.roleId == element?.id)
                    : null;
                const priceId = isEdit
                    ? productDetails?.prices?.find((price: any) => price.roleId == element?.id)
                        ?.id
                    : null;

                const unit_price = Number(priceObj?.unit_price);
                const total_price = Number(priceObj?.total_price);
                const discount_total_price = Number(priceObj?.discount_total_price);
                const discount_unit_price = Number(priceObj?.discount_unit_price);

                newPrice[element?.id] = {
                    unit_price: isNaN(unit_price) ? 1 : Number(unit_price.toFixed(2)),
                    total_price: isNaN(total_price) ? 1 : Number(total_price.toFixed(2)),
                    minimum_unit: priceObj?.minimum_unit || 1,
                    maximum_unit: priceObj?.maximum_unit ?? null,
                    step: priceObj?.step || 1,
                    discount_total_price: isNaN(discount_total_price)
                        ? null
                        : Number(discount_total_price.toFixed(2)),
                    discount_unit_price: isNaN(discount_unit_price)
                        ? null
                        : Number(discount_unit_price.toFixed(2)),
                    priceId: priceId || null,
                };
            });

            const initalValue = {
                name: productDetails && productDetails?.name ? productDetails?.name : '',
                new: productDetails && productDetails?.new ? productDetails?.new : "",
                halal:
                    productDetails && productDetails?.halal ? productDetails?.halal : "",
                nameDe:
                    productDetails && productDetails?.nameDe ? productDetails?.nameDe : '',
                unitCount:
                    productDetails && productDetails?.unitCount
                        ? productDetails?.unitCount
                        : 1,
                actualPrice:
                    productDetails && productDetails?.actualPrice
                        ? productDetails?.actualPrice
                        : 0,
                price: newPrice,
                slug: productDetails && productDetails?.slug ? productDetails?.slug : '',
                flavourId: getSelectValue(flavourOptions, productDetails?.flavourId),
                originId: getSelectValue(originOptions, productDetails?.originId),
                categoryId:
                    productDetails && category?.length > 0
                        ? category?.find(
                            (categorys: any) => categorys?.id == Number(productDetails?.categoryInfo?.id)
                        )
                        : null,
                brandId:
                    productDetails && brandOptions?.length > 0
                        ? brandOptions?.find(
                            (brand: any) => brand?.value === productDetails?.brand?.id
                        )
                        : null,
                availability:
                    productDetails && productDetails?.availability
                        ? productDetails?.availability
                        : false,
                EANNumber:
                    productDetails && productDetails?.EANNumber
                        ? productDetails?.EANNumber
                        : '',
                showProduct:
                    productDetails &&
                    !!productDetails?.showProduct &&
                    !!productDetails?.showProduct,
                expiryDate:
                    productDetails && productDetails.expiryDate
                        ? String(productDetails.expiryDate).slice(0, 10) + 'T00:00'
                        : dayjs().format('YYYY-MM-DD') + 'T00:00',
                primaryImage:
                    productDetails &&
                        productDetails?.images &&
                        productDetails?.images?.length &&
                        productDetails?.images?.findIndex((image: any) => image?.primaryImage) >= 0
                        ? productDetails?.images?.findIndex((image: any) => image?.primaryImage)
                        : 0,
                shortDescription:
                    productDetails && productDetails?.shortDescription
                        ? productDetails?.shortDescription
                        : '',
                shortDescriptionDe:
                    productDetails && productDetails?.shortDescriptionDe
                        ? productDetails?.shortDescriptionDe
                        : '',
                longDescription:
                    productDetails && productDetails?.longDescription
                        ? productDetails?.longDescription
                        : '',
                longDescriptionDe:
                    productDetails && productDetails?.longDescriptionDe
                        ? productDetails?.longDescriptionDe
                        : '',
                priceType: selectedRadio ? selectedRadio : 0,
                daysLeft: matchingRule ? matchingRule?.daysLeft : null,
                expiryRuleNumber: matchingRule ? matchingRule?.id : null,
                discountPercentage: matchingRule
                    ? matchingRule?.deductionPercentage
                    : null,
                cent: (productDetails && (Number(productDetails.cent) === 0 || Number(productDetails.cent) === 0.25)) ? 0 : 1,
                pfand: productDetails?.pfand ?? 0.25,
                vatOnPfand: productDetails?.vatOnPfand ?? 19,
                isKastenpfandEnabled: productDetails?.isKastenpfandEnabled === true || productDetails?.isKastenpfandEnabled === 1 || productDetails?.isKastenpfandEnabled === "true" || productDetails?.isKastenpfandEnabled === "1",
                kastenpfand: productDetails?.kastenpfand ?? 0,
                vatOnKastenpfand: productDetails?.vatOnKastenpfand ?? 19,
            }
            setSelectedRadio(Number(productDetails?.priceType) || 0);
            setPreviewImages(productDetails?.images || null)
            setExistingImages(productDetails?.images || null)
            setInitialValues(initalValue)
        }
    }, [productDetails, userList, brandOptions, expiryRules, flavourOptions, originOptions, category])

    //comment: This UseEffect is using for dispatching reducer function getProductInfo 
    useEffect(() => {
        if (productId) {
            if (
                session &&
                session?.user?.status === "authenticated" &&
                session?.user?.accessToken
            ) {
                let encodedId = null;
                if (session?.user?.role == 5) {
                    encodedId = baseEncryptIt(session?.user?.userId);
                }
                dispatch(
                    getProductInfo({ productId, encodedId: encodedId ? encodedId : null })
                ).unwrap()
                    .then(
                        (res) => {
                            if (res.status == 1) {
                                setIsLoading(false)
                            }
                        })
                    .catch((err) => {
                        setIsLoading(false)
                    });
                const config = {
                    accessToken: session?.user?.accessToken,
                    "x-skip-log": true,
                };
                dispatch(getExpiryRulesList({ config }));
            }
        }
    }, [productId, session]);

    //comment: This UseEffect is using for filter userList data and set state variables
    useEffect(() => {
        if (
            userList &&
            userList.length > 0 &&
            userList.filter((user: any) => user.isAdmin === 0 || user?.isAdmin === 4)
                .length > 0
        ) {
            let newUsers = userList
                .filter((user: any) => user.isAdmin === 0 || user?.isAdmin === 4)
                .map((user: any) => ({ name: user.name, id: user?.id }))

            const newPrice: any = {}
            newUsers.forEach((element: any) => {
                const priceObj = productDetails?.prices?.find(
                    (price: any) => price.roleId == element?.id
                );
                //element?.name?.replace(/ /g, "_")
                newPrice[element?.id] = {
                    unit_price:
                        productDetails?.prices
                            ?.find((price: any) => price.roleId == element?.id)
                            ?.unit_price?.toFixed(2) || 1,
                    total_price:
                        productDetails?.prices
                            ?.find((price: any) => price.roleId == element?.id)
                            ?.total_price?.toFixed(2) || 1,
                    minimum_unit:
                        productDetails?.prices?.find((price: any) => price.roleId == element?.id)
                            ?.minimum_unit || 1,
                    maximum_unit:
                        productDetails?.prices?.find((price: any) => price.roleId == element?.id)
                            ?.maximum_unit || null,
                    step:
                        productDetails?.prices?.find((price: any) => price.roleId == element?.id)
                            ?.step || 1,
                };

                if (priceObj?.discount_total_price !== undefined) {
                    newPrice[element?.id].discount_total_price =
                        priceObj.discount_total_price;
                }

                if (priceObj?.discount_unit_price !== undefined) {
                    newPrice[element?.id].discount_unit_price =
                        priceObj.discount_unit_price;
                }
            });
            setInitialValues({ ...initialValues, price: newPrice });

            setNewPrice(newPrice)
            setUsers(newUsers)

            return () => {
                //@ts-ignore
                dispatch(clearProductDetails())
            }
        }
    }, [userList])

    // comment: Validation schema for validation inputs in form field
    const validationSchema = Yup.object().shape({
        name: Yup.string().required(t("validation.Required")),
        unitCount: Yup.number()
            .typeError(t("validation.mustBeNumber", { field: t("fields.unitCount") }))
            .min(1, t("validation.mustBeGreaterThan", { field: t("fields.unitCount"), value: 0 }))
            .required(t("validation.Required")), // ✅ Required field
        slug: Yup.string().required(t("validation.Required")),
        availability: Yup.string().required(t("validation.Required")),
        EANNumber: Yup.string().trim()
            .max(30, "EAN Number must be 30 characters or less").required(t("validation.Required")),
        shortDescription: Yup.string().required(t("validation.Required")),
        shortDescriptionDe: Yup.string().required(t("validation.Required")),
        longDescription: Yup.string().required(t("validation.Required")),
        longDescriptionDe: Yup.string().required(t("validation.Required")),
        expiryDate: Yup.date().required("Expiry Date is required"),
        price: Yup.object().shape(
            Object.fromEntries(
                users?.map(user => [
                    user.id,
                    Yup.object().shape({
                        unit_price: Yup.number()
                            .typeError(t("validation.mustBeNumber", { field: t("fields.unit_price") }))
                            .test(
                                "is-greater-than",
                                t("validation.mustBeGreaterThan", { field: t("fields.unit_price"), value: 0.001 }),
                                (value: any) => value === undefined || value > 0.001
                            )
                            .required(t("validation.Required")), // ✅ Required field
                        minimum_unit: Yup.number()
                            .typeError(t("validation.mustBeNumber", { field: t("fields.minimum_unit") }))
                            .required(t("validation.Required")), // ✅ Required field
                        step: Yup.number()
                            .typeError(t("validation.mustBeNumber", { field: t("fields.step") }))
                            .integer(t("validation.mustBeInteger", { field: t("fields.step") }))
                            .test(
                                "is-greater-than",
                                t("validation.mustBeGreaterThanZeroStep", { field: t("fields.step"), value: 1 }),
                                (value: any) => value === undefined || value >= 1
                            )
                            .required(t("validation.Required")), // ✅ Required field
                    }),
                ])
            )
        ),

    })

    const createSlug = (value: any, setFieldValue: any) => {
        if (typeof value !== 'undefined' && value !== null) {
            setFieldValue('name', value?.trimStart())
            setFieldValue('slug', slugify(value))
        }
    }

    useEffect(() => { }, [existingImages])

    //comment: handle function for submit values filled in input field 
    const handleSubmitProduct = async (formValues: any) => {
        // return
        setLoadingSubmit(true);
        try {
            if (!formValues.categoryId) {
                toast.show(`${t("toast.CategoryIsRequired")}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                return
            }
            const url =
                productDetails && productDetails?.id
                    ? `/product/${productDetails?.id}`
                    : '/create-product'

            if (typeof formValues.productImage !== 'string') {
                const formData: any = new FormData()
                if (formValues?.productImage?.length) {
                    Array?.from(formValues?.productImage).forEach((image: any) => {
                        if (Platform.OS === 'web' && image?.file) {
                            formData?.append('productImage[]', image.file);
                        } else {
                            formData?.append('productImage[]', {
                                uri: image.uri,   // The URI of the image file
                                type: image.type, // MIME type (e.g., 'image/jpeg' or 'image/png')
                                name: image.fileName,
                                imagePath: image.imagePath
                            });
                        }
                    })


                } else {
                    formData.append('productImage[]', formValues?.productImage)
                }
                formData.append(
                    "primaryImage",
                    formValues.primaryImage ? formValues.primaryImage : 0
                );
                formData.append("name", formValues.name ? formValues.name : "");
                formData.append("new", true);
                formData.append("halal", formValues.halal ? formValues.halal : false);
                formData.append("nameDe", formValues.nameDe ? formValues.nameDe : "");
                formData.append(
                    "shortDescriptionDe",
                    formValues.shortDescriptionDe ? formValues.shortDescriptionDe : ""
                );
                formData.append(
                    "longDescriptionDe",
                    formValues.longDescriptionDe ? formValues.longDescriptionDe : null
                );
                formData.append(
                    "flavourId",
                    formValues.flavourId ? formValues?.flavourId?.value : 0
                );
                formData.append(
                    "originId",
                    formValues.originId ? formValues?.originId?.value : 0
                );
                formData.append(
                    "categoryId",
                    formValues.categoryId ? Number(formValues?.categoryId?.id) : 0
                );
                formData.append(
                    "brandId",
                    formValues.brandId ? formValues?.brandId?.value : 0
                );
                formData.append(
                    "shortDescription",
                    formValues.shortDescription ? formValues.shortDescription : ""
                );
                formData.append(
                    "longDescription",
                    formValues.longDescription ? formValues.longDescription : ""
                );
                formData.append("slug", formValues.slug ? formValues.slug : "");
                formData.append(
                    "availability",
                    formValues.availability ? formValues.availability : false
                );
                formData.append(
                    "EANNumber",
                    formValues.EANNumber ? formValues.EANNumber : ""
                );
                formData.append(
                    "unitCount",
                    formValues.unitCount ? formValues.unitCount : 1
                );
                formData.append(
                    "actualPrice",
                    formValues?.actualPrice ? formValues?.actualPrice : 0
                );
                formData.append("showProduct", !!formValues.showProduct);
                formData.append(
                    "expiryDate",
                    formValues.expiryDate
                        ? convertToBerlinTime(formValues.expiryDate || null, "YYYY-MM-DD")
                        : ""

                );
                formData.append("createdBy", session?.user?.role == 5 ? session?.user?.userId : 1)
                formData.append(
                    "sendNotification",
                    initialValues.availability !== formValues.availability &&
                        formValues.availability === true
                        ? true
                        : false
                );
                formData.append("price", JSON?.stringify(formValues.price));
                formData.append("priceType", selectedRadio);
                formData.append("cent", Number(formValues.cent) === 0 ? 0 : 1);
                formData.append("pfand", Number(formValues.cent) === 0 ? (formValues.pfand ?? 0.25) : 0);
                formData.append("vatOnPfand", Number(formValues.cent) === 0 ? (formValues.vatOnPfand ?? 19) : 19);
                formData.append("isKastenpfandEnabled", formValues.isKastenpfandEnabled ? "true" : "false");
                formData.append("kastenpfand", formValues.isKastenpfandEnabled ? (formValues.kastenpfand ?? 0) : 0);
                formData.append("vatOnKastenpfand", formValues.isKastenpfandEnabled ? (formValues.vatOnKastenpfand ?? 19) : 19);

                const response = await ApiService.upload(url, formData, {
                    method: productDetails && productDetails.id ? 'PUT' : 'POST',
                    accessToken: session?.user?.accessToken,
                })

                const resData = await response.json()

                if (response.ok && resData?.status == 1) {

                    navigation.navigate("ProductAdmin", { refresh: true })
                    toast.show(productDetails?.id ? t("messages.productUpdated") : t("messages.productCreated"), {
                        type: 'sucess',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                } else {
                    toast.show(`${resData?.message}`, {
                        type: 'sucess',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                }
            }
            else {
                const submitData = {
                    ...formValues,
                    new: true,
                    halal: formValues?.halal || false,
                    actualPrice: formValues?.actualPrice || 0,
                    createdBy: session?.user?.role == 5 ? session?.user?.userId : 1,
                    originId: formValues.originId ? formValues.originId?.value : 0,
                    flavourId: formValues.flavourId ? formValues.flavourId?.value : 0,
                    categoryId: formValues.categoryId ? Number(formValues.categoryId?.id) : 0,
                    brandId: formValues.brandId ? formValues.brandId?.value : 0,
                    price: JSON.stringify(formValues.price),
                    priceType: selectedRadio,
                    cent: Number(formValues.cent) === 0 ? 0 : 1,
                    pfand: Number(formValues.cent) === 0 ? (formValues.pfand ?? 0.25) : 0,
                    vatOnPfand: Number(formValues.cent) === 0 ? (formValues.vatOnPfand ?? 19) : 19,
                    isKastenpfandEnabled: formValues.isKastenpfandEnabled,
                    kastenpfand: formValues.isKastenpfandEnabled ? (formValues.kastenpfand ?? 0) : 0,
                    vatOnKastenpfand: formValues.isKastenpfandEnabled ? (formValues.vatOnKastenpfand ?? 19) : 19,
                    sendNotification:
                        initialValues.availability !== formValues.availability &&
                            formValues.availability === true
                            ? true
                            : false
                }
                let config;
                if (
                    session &&
                    session?.user?.status === "authenticated" &&
                    session?.user?.accessToken
                ) {
                    config = {
                        accessToken: session?.user?.accessToken,
                    };
                }
                const response =
                    productDetails && productDetails?.id
                        ? await ApiService.put(`/product/${productDetails.id}`, submitData, config)
                        : await ApiService.post('/create-product', submitData, config)
                const data = await response.json()
                // setLoading(false);
                if (response.ok && data.status === 1) {
                    toast.show(productDetails?.id ? t("messages.productUpdated") : t("messages.productCreated"), {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                    navigation.navigate("ProductAdmin", { refresh: true })
                } else {
                    toast.show(`${data?.message}`, {
                        type: 'info',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                }
            }
        } catch (error: any) {
            toast.show(`${error?.message}`, {
                type: 'danger',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
        } finally {
            setLoadingSubmit(false)
            if (!productId) {
                setBrandFilter("")
                setCategoryFilter('')
                setOutOfStockProduct('')
                setVisibleProduct('')
                setExpiryFilter('')
            }
        }
    }


    const fieldsetValueUpdateHandler = (
        value: any, name: any,
        setFieldValue: any,
        type: any,
        currentRole: any,
        values: any,
        toFixedValue: any = 2
    ) => {
        const trimmedValue: any = parseFloat((value).toString()).toFixed(toFixedValue)
        let newErrors: Errors = { ...error };
        if (type === "minimum_unit" || type === "maximum_unit") {
            const newMinVal = name.includes("minimum_unit")
                ? parseFloat(trimmedValue)
                : parseFloat(values?.price[currentRole]?.minimum_unit);
            const newMaxVal = name.includes("maximum_unit")
                ? parseFloat(trimmedValue)
                : parseFloat(values?.price[currentRole]?.maximum_unit);

            if (name.includes("minimum_unit")) {
                if (isNaN(newMinVal) || newMinVal <= 0) {
                    newErrors[`price.${currentRole}.minimum_unit`] =
                        "Minimum quantity must be greater than 1";
                } else if (!isNaN(newMaxVal) && newMinVal >= newMaxVal) {
                    newErrors[`price.${currentRole}.minimum_unit`] =
                        t("validation.minimumUnitError");
                } else {
                    delete newErrors[`price.${currentRole}.minimum_unit`];
                }
                // Clear stale max error when the new min makes max valid again
                if (!isNaN(newMaxVal) && newMaxVal > newMinVal) {
                    delete newErrors[`price.${currentRole}.maximum_unit`];
                }
            }

            if (name.includes("maximum_unit")) {
                if (!isNaN(newMinVal) && newMaxVal <= newMinVal) {
                    newErrors[`price.${currentRole}.maximum_unit`] =
                        t("validation.maximumUnitError");
                } else {
                    delete newErrors[`price.${currentRole}.maximum_unit`];
                }
                // Clear stale min error when the new max makes min valid again
                if (!isNaN(newMinVal) && newMinVal < newMaxVal) {
                    delete newErrors[`price.${currentRole}.minimum_unit`];
                }
            }
        }

        let totalCent: any = 0
        if (type == "cent") {
            Object.entries(values?.price)?.map(([keyName, item], i) => {
                totalCent = Number(values?.cent) === 0 ? parseFloat((value * values?.unitCount).toString()).toFixed(toFixedValue) : 0
                setFieldValue(
                    `price.${keyName}.total_price`,
                    parseFloat((values?.unitCount * values?.price?.[keyName]?.unit_price + totalCent).toString())?.toFixed(2)
                );
                if (productDetails?.ExpiryRule) {
                    setFieldValue(
                        `price.${keyName}.discount_total_price`,
                        parseFloat(
                            (values?.unitCount *
                                values?.price?.[keyName]?.unit_price *
                                (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)).toString() +
                            totalCent
                        )?.toFixed(2)
                    );
                }
            });
        }


        if (type == 'unit_price') {
            setFieldValue(
                `price.${currentRole}.total_price`,
                parseFloat(
                    (values?.unitCount * value)?.toString()
                ).toFixed(toFixedValue)
            )
            setFieldValue(
                `price.${currentRole}.discount_total_price`,
                parseFloat(
                    (values?.unitCount *
                        value *
                        (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)).toString()).toFixed(2)
            )
            setFieldValue(
                `price.${currentRole}.discount_unit_price`,
                parseFloat(
                    ((value) *
                        (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
                    ).toString()).toFixed(2)
            )
        } else if (type == 'total_price') {
            setFieldValue(
                `price.${currentRole}.unit_price`,
                parseFloat((value / values?.unitCount)?.toString()).toFixed(toFixedValue)
            )

            setFieldValue(
                `price.${currentRole}.discount_total_price`,
                parseFloat(
                    (value *
                        (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)).toString()).toFixed(2)
            )
            setFieldValue(
                `price.${currentRole}.discount_unit_price`,
                parseFloat(
                    ((value / values?.unitCount) *
                        (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
                    ).toString()).toFixed(2)
            )
        } else if (name === 'unitCount') {
            Object.entries(values?.price)?.map(([keyName, item], i) => {
                setFieldValue(
                    `price.${keyName}.total_price`,
                    parseFloat((value * values?.price?.[keyName]?.unit_price).toString()).toFixed(toFixedValue)
                )
                if (productDetails?.ExpiryRule) {
                    setFieldValue(
                        `price.${keyName}.discount_total_price`,
                        parseFloat(
                            (value *
                                values?.price?.[keyName]?.unit_price *
                                (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)).toString()).toFixed(2)
                    );
                }
            })
        }


        // if (
        //     (type == "unit_price" || type == "total_price") &&
        //     productDetails?.ExpiryRule
        // ) {
        //     setFieldValue(
        //         `price.${currentRole}.discount_total_price`,
        //         parseFloat(
        //             (values?.unitCount *
        //                 value *
        //                 (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
        //             ).toString()).toFixed(2)
        //     );


        //     // console.log(parseFloat(
        //     //     (values?.unitCount *
        //     //         value *
        //     //         (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
        //     //     ).toString()).toFixed(2), "discount_total_price")


        //     setFieldValue(
        //         `price.${currentRole}.discount_unit_price`,
        //         parseFloat(
        //             ((value) *
        //                 (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
        //             ).toString()).toFixed(2)
        //     );

        //     // console.log(parseFloat(
        //     //     ((value / values?.unitCount) *
        //     //         (1 - productDetails?.ExpiryRule?.deductionPercentage / 100)
        //     //     ).toString()).toFixed(2), "discount_unit_price")

        // }
        setErrors(newErrors);
    }



    let canWeView: any = true
    let canWeEdit: any = true
    if (session?.user?.role != 2) {
        canWeView = session?.user?.permissionList?.some((permission) =>
            permission.includes("products")
        ) ?? true;
        canWeEdit = session?.user?.permissionList?.some(
            (permission) =>
                permission.includes("/products/:productId")
        ) ?? true;
    }


    //comment: This Functionality is using for toggle Date Picker visibility modal
    const toggleDatePicker = (currentExpiryDate?: any) => {
        if (currentExpiryDate) {
            setDate(new Date(currentExpiryDate));
        }
        setShowDatePicker((prev) => !prev);
    };

    const showAndroidPicker = (values: any, setFieldValue: any) => {
        const pickerDate = values.expiryDate ? new Date(values.expiryDate) : date;
        DateTimePickerAndroid.open({
            value: pickerDate,
            onChange: (event, selectedDate) => {
                if (event.type === 'set') {
                    handleDateChange(event, selectedDate, setFieldValue);
                }
            },
            mode: 'date',
            display: 'default',
        })
    };

    //comment: This Functionality is using for handle date change 
    const handleDateChange = (event: any, selectedDate: any, setFieldValue: (field: string, value: any) => void) => {
        if (Platform.OS === "ios") {
            if (event.type === 'set' && selectedDate) {
                setDate(selectedDate);
                setFieldValue("expiryDate", selectedDate.toISOString());
            }
        } else {
            if (Platform.OS === "android") {
                setShowDatePicker(false); // Close the picker
            }
            if (event.type === "set" && selectedDate) {
                setDate(selectedDate);
                setFieldValue("expiryDate", selectedDate.toISOString());
            }
            setShowDatePicker(false); // Close the date picker after processing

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

    const inputTheme = { roundness: 12 };

    return (
        <View style={styles.screen}>
            {isLoading && productId ? (
                <AdminLoading title={`${t("loading.PleaseWaitLoading")}...`} />
            ) : (
                <>
                    <CollapsibleHeaderOverlay
                        headerTranslateY={headerTranslateY}
                        headerOpacity={headerOpacity}
                        onLayout={onHeaderLayout}
                    >
                        <Header title={productId ? t("adminMenu.orderSection.createProductForm.EditProduct") : t("adminMenu.orderSection.createProductForm.CreateNewProduct")} onScreenChange={() => {
                            setOnNavigate && setOnNavigate(true)
                            navigation.navigate("ProductAdmin", { refresh: true })
                        }
                        } />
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
                                    enableReinitialize={true}
                                    initialValues={initialValues}
                                    validationSchema={validationSchema}
                                    validateOnChange={true} // Validate as soon as field values change
                                    onSubmit={async (values, { setSubmitting }: any) => {
                                        if (Object.keys(error).length > 0) {
                                            //@ts-ignore
                                            toast.show(error[Object.keys(error)[0]], {
                                                type: 'danger',
                                                placement: "bottom",
                                                duration: 2000,
                                                animationType: "zoom-in",
                                            });
                                            return;
                                        } else if (!values.categoryId) {
                                            toast.show("Category is required", {
                                                type: 'danger',
                                                placement: "bottom",
                                                duration: 2000,
                                                animationType: "zoom-in",
                                            });
                                            return;
                                        }
                                        await handleSubmitProduct(values)
                                        setSubmitting(false)
                                    }}
                                >
                                    {({
                                        setFieldValue,
                                        values,
                                        errors,
                                        touched,
                                        handleBlur,
                                        handleSubmit,
                                        isSubmitting,
                                        setFieldTouched
                                    }: any) => {
                                        productImageRef.current = values.productImage ?? [];
                                        return (

                                            <>
                                                <View style={styles.formCard}>
                                                    <View style={styles.containerTopHeader}>
                                                        <View style={styles.toggleTile}>
                                                            <Text style={styles.toggleTileLabel}>{t("adminMenu.orderSection.createProductForm.InStock")}</Text>
                                                            <Switch
                                                                trackColor={{ false: '#CBD5E1', true: COLOURS.blue }}
                                                                thumbColor={values.availability ? '#fff' : '#f8fafc'}
                                                                onValueChange={value => {
                                                                    setFieldValue('availability', value)
                                                                }}
                                                                value={values.availability}
                                                                style={styles.switch}
                                                            />
                                                        </View>

                                                        <View style={styles.toggleTile}>
                                                            <Text style={styles.toggleTileLabel}>{t("adminMenu.orderSection.createProductForm.ShowProduct")}</Text>
                                                            <Switch
                                                                trackColor={{ false: '#CBD5E1', true: COLOURS.blue }}
                                                                thumbColor={values.showProduct ? '#fff' : '#f8fafc'}
                                                                onValueChange={value => setFieldValue('showProduct', value)}
                                                                value={values.showProduct}
                                                                style={styles.switch}
                                                            />
                                                        </View>
                                                    </View>
                                                </View>

                                                {values.expiryRuleNumber && (
                                                    <View style={styles.expiryBanner}>
                                                        <Text style={styles.expiryBannerText}>
                                                            <Text style={{ color: "#DC2626", fontWeight: "800" }}>NOTE: </Text>{`This product ${calculateDaysLeft(productDetails?.expiryDate) == 0 ? "is expired" : `will expire in ${calculateDaysLeft(productDetails?.expiryDate)} days`} and is governed by Expiry Rule Id #0${values.expiryRuleNumber}. The price is currently displayed with a ${values.discountPercentage}% discount, which will be reflected across the site for this product.`}
                                                        </Text>
                                                    </View>
                                                )}

                                                <View style={styles.formCard}>
                                                    <View style={styles.sectionHeaderRow}>
                                                        <View style={styles.sectionIconBadge}>
                                                            <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                                            </Svg>
                                                        </View>
                                                        <Text style={styles.formSectionHeader}>{t("adminMenu.orderSection.createProductForm.GeneralInformation", "General Information")}</Text>
                                                    </View>
                                                    <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ProductName")}</Text>

                                                    <TextInput
                                                        placeholder={t("adminMenu.orderSection.createProductForm.EnterProductName")}
                                                        mode="outlined"
                                                        theme={inputTheme}
                                                        outlineColor="#CBD5E1"
                                                        activeOutlineColor={COLOURS.blue}
                                                        onChangeText={value => createSlug(value, setFieldValue)}
                                                        onBlur={handleBlur("name")}
                                                        value={values.name}
                                                        error={touched.name && errors.name}
                                                        style={styles.input}
                                                        placeholderTextColor="#94A3B8"
                                                        textColor="#0F172A"
                                                    />
                                                    {touched.name && errors.name && (
                                                        <HelperText
                                                            type="error"
                                                            visible={touched.name && !!errors.name}
                                                            style={styles.helperError}
                                                        >
                                                            {touched.name &&
                                                                typeof errors.name === "string" &&
                                                                errors.name}
                                                        </HelperText>
                                                    )}

                                                    <View style={styles.labelContainerProduct}>
                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ActualProductPrice")}</Text>
                                                        <Tooltip
                                                            isVisible={tooltipVisible}
                                                            content={<Text style={{ color: "#0F172A" }}>{t("popupmessage.onSalePriceZero")}</Text>}
                                                            placement="bottom"
                                                            onClose={() => setTooltipVisible(false)}
                                                        >
                                                            <TouchableOpacity
                                                                onPress={() => setTooltipVisible(true)}
                                                                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                                                            >
                                                                <InfoIcon />
                                                            </TouchableOpacity>

                                                        </Tooltip>
                                                    </View>
                                                    <TextInput
                                                        mode="outlined"
                                                        theme={inputTheme}
                                                        outlineColor="#CBD5E1"
                                                        activeOutlineColor={COLOURS.blue}
                                                        label=""
                                                        value={values.actualPrice?.toString()}
                                                        keyboardType="numeric"
                                                        style={styles.input}
                                                        left={<TextInput.Affix text="€" textStyle={{ color: "#0F172A" }} />}
                                                        onChangeText={(value) => {
                                                            setFieldValue("actualPrice", Number(value));
                                                            if (Number(value) <= 0 || isNaN(Number(value))) {
                                                                Object.keys(values?.price || {}).forEach((roleId) => {
                                                                    setFieldValue(`price.${roleId}.discount_total_price`, null);
                                                                    setFieldValue(`price.${roleId}.discount_unit_price`, null);
                                                                });
                                                            } else {
                                                                const discountPct = Number(values.discountPercentage);
                                                                if (discountPct > 0) {
                                                                    const factor = 1 - discountPct / 100;
                                                                    Object.keys(values?.price || {}).forEach((roleId) => {
                                                                        const rPrice: any = values.price[roleId];
                                                                        setFieldValue(
                                                                            `price.${roleId}.discount_total_price`,
                                                                            parseFloat(String(rPrice.total_price * factor)).toFixed(2)
                                                                        );
                                                                        setFieldValue(
                                                                            `price.${roleId}.discount_unit_price`,
                                                                            parseFloat(String(rPrice.unit_price * factor)).toFixed(2)
                                                                        );
                                                                    });
                                                                }
                                                            }

                                                        }}
                                                        placeholder='0'
                                                        placeholderTextColor="#94A3B8"
                                                        textColor="#0F172A"
                                                    />

                                                    <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.NoOfUnitPerCarton")}</Text>

                                                    <TextInput
                                                        label=""
                                                        mode="outlined"
                                                        theme={inputTheme}
                                                        outlineColor="#CBD5E1"
                                                        activeOutlineColor={COLOURS.blue}
                                                        keyboardType='numeric'
                                                        onChangeText={value => {
                                                            setFieldValue("unitCount", value)
                                                            fieldsetValueUpdateHandler(
                                                                value,
                                                                "unitCount",
                                                                setFieldValue,
                                                                "unitCount",
                                                                '',
                                                                {
                                                                    ...values,
                                                                    price: {
                                                                        ...values.price,
                                                                    },
                                                                }
                                                            )
                                                        }}
                                                        onBlur={handleBlur("unitCount")}
                                                        value={values.unitCount?.toString()}
                                                        error={touched.unitCount && errors.unitCount}
                                                        style={[styles.input, { marginBottom: 4 }]}
                                                        placeholderTextColor="#94A3B8"
                                                        textColor="#0F172A"
                                                    />
                                                    {touched.unitCount && errors.unitCount && (
                                                        <HelperText
                                                            type="error"
                                                            visible={touched.unitCount && !!errors.unitCount}
                                                            style={[styles.helperError, { marginTop: 0 }]}
                                                        >
                                                            {touched.unitCount &&
                                                                typeof errors.unitCount === "string" &&
                                                                errors.unitCount}
                                                        </HelperText>
                                                    )}
                                                </View>

                                                <View style={styles.formCard}>
                                                    <View style={styles.sectionHeaderRow}>
                                                        <View style={styles.sectionIconBadge}>
                                                            <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                <Path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                                            </Svg>
                                                        </View>
                                                        <Text style={styles.formSectionHeader}>{t("adminMenu.orderSection.createProductForm.PricingAndRoles", "Pricing & Roles")}</Text>
                                                    </View>
                                                    <View style={styles.priceTypeContainer}>
                                                        <View>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.PricingType")}</Text>
                                                            <View style={styles.radioGroup}>
                                                                <TouchableOpacity
                                                                    style={[styles.radioOption, selectedRadio == 0 && styles.radioOptionActive]}
                                                                    onPress={() => {
                                                                        const value = 0;
                                                                        setFieldValue("priceType", value);
                                                                        setSelectedRadio(value)
                                                                    }}
                                                                >
                                                                    <View style={[styles.radioCircle, { borderColor: selectedRadio == 0 ? COLOURS.blue : "#94A3B8" }]}>
                                                                        {selectedRadio == 0 && <View style={styles.radioDot} />}
                                                                    </View>
                                                                    <Text style={[styles.radioLabel, selectedRadio == 0 && styles.radioLabelActive]}>{t("adminMenu.orderSection.createProductForm.Simple")}</Text>
                                                                </TouchableOpacity>

                                                                <TouchableOpacity
                                                                    style={[styles.radioOption, selectedRadio == 1 && styles.radioOptionActive]}
                                                                    onPress={() => {
                                                                        const value = 1;
                                                                        setFieldValue("priceType", value);
                                                                        setSelectedRadio(value)
                                                                    }}
                                                                >
                                                                    <View style={[styles.radioCircle, { borderColor: selectedRadio == 1 ? COLOURS.blue : "#94A3B8" }]}>
                                                                        {selectedRadio == 1 && <View style={styles.radioDot} />}
                                                                    </View>
                                                                    <Text style={[styles.radioLabel, selectedRadio == 1 && styles.radioLabelActive]}>{t("adminMenu.orderSection.createProductForm.Tiered")}</Text>
                                                                </TouchableOpacity>
                                                            </View>
                                                        </View>
                                                        {productId && (
                                                            <View style={[styles.toggleTile, { flex: 0, minWidth: 150 }]}>
                                                                <Text style={styles.toggleTileLabel}>{t("adminMenu.orderSection.createProductForm.MarkAsNew")}</Text>
                                                                <Switch
                                                                    trackColor={{ false: '#CBD5E1', true: COLOURS.blue }}
                                                                    thumbColor={values.new ? '#fff' : '#f8fafc'}
                                                                    onValueChange={value => {
                                                                        setFieldValue('new', value)
                                                                    }}
                                                                    value={values.new}
                                                                    style={styles.switch}
                                                                    disabled={true}
                                                                />
                                                            </View>
                                                        )}
                                                    </View>

                                                    {Object.entries(selectedRadio == 0 ? {
                                                        0: values?.price?.["0"] || {},
                                                    } : Object.fromEntries(
                                                        Object.entries(values?.price || {}).filter(
                                                            ([key]) => key !== "0")
                                                    ))?.map(([keyName, item]: any, i) => {
                                                        if (!item) {
                                                            return null; // Skip rendering for undefined items
                                                        }
                                                        let isPrivilege = true;
                                                        const userName =
                                                            userList?.find((u: any) => u.id?.toString() == keyName)?.name ||
                                                            keyName;

                                                        if (session?.user?.role != 2) {
                                                            if (
                                                                session?.user?.permissionList?.some((permission: any) =>
                                                                    permission?.toLowerCase()?.includes(userName?.toLowerCase()),
                                                                )
                                                            ) {
                                                                isPrivilege = true;
                                                            } else {
                                                                isPrivilege = false;
                                                            }
                                                        }

                                                        return (
                                                            isPrivilege && (
                                                                <View key={`${keyName}-${i}`} style={styles.sectionContainer}>

                                                                    <View style={styles.roleTitlePill}>
                                                                        <Text style={styles.roleTitleText}>{userName == "0" ? "DEFAULT" : userName?.toUpperCase()}</Text>
                                                                    </View>

                                                                    {/* Row 1: Unit Price, Carton Price, Step */}
                                                                    <View style={styles.row}>
                                                                        {/* Unit Price */}
                                                                        <View style={styles.inputGroup}>
                                                                            <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.UnitPrice")}</Text>
                                                                            <TextInput
                                                                                mode="outlined"
                                                                                label=""
                                                                                keyboardType="numeric"
                                                                                onBlur={handleBlur("unit_price")}
                                                                                style={styles.input}
                                                                                left={<TextInput.Affix text="€" textStyle={{ color: "#000" }} />}
                                                                                //@ts-ignore
                                                                                value={item?.unit_price?.toString()} // Display value here
                                                                                onChangeText={(value) => {
                                                                                    let sanitizedValue = value
                                                                                        .replace(/,/g, '') // Remove commas
                                                                                        .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                        .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot


                                                                                    setFieldValue(`price.${keyName}.unit_price`, sanitizedValue)
                                                                                    fieldsetValueUpdateHandler(
                                                                                        sanitizedValue,
                                                                                        `price.${keyName}.unit_price`,
                                                                                        setFieldValue,
                                                                                        "unit_price",
                                                                                        keyName,
                                                                                        {
                                                                                            ...values,
                                                                                            price: {
                                                                                                ...values.price,
                                                                                                [keyName]: {
                                                                                                    ...values.price[keyName],
                                                                                                    ["unit_price"]: sanitizedValue, // Ensure the updated value is passed
                                                                                                },
                                                                                            },
                                                                                        },
                                                                                        2
                                                                                    )
                                                                                }}
                                                                                placeholderTextColor={"#969595"}
                                                                                textColor="#474646"
                                                                            />

                                                                            {touched?.price?.[keyName]?.unit_price && errors?.price?.[keyName]?.unit_price && (
                                                                                <HelperText
                                                                                    type="error"
                                                                                    visible={!!touched?.price?.[keyName]?.unit_price} // Ensure the field exists
                                                                                    style={{ marginTop: -10, color: "red" }}
                                                                                >
                                                                                    {typeof errors?.price?.[keyName]?.unit_price === "string" && errors?.price?.[keyName]?.unit_price}
                                                                                </HelperText>
                                                                            )}

                                                                            { //@ts-ignore 
                                                                                error?.[`price.${keyName}.unit_price`] && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={true}
                                                                                        style={{ marginTop: 4, color: "red" }}
                                                                                    >
                                                                                        {//@ts-ignore 
                                                                                            error?.[`price.${keyName}.unit_price`]}
                                                                                    </HelperText>
                                                                                )}
                                                                        </View>

                                                                        {/* Carton Price */}
                                                                        <View style={styles.inputGroup}>
                                                                            <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.CartonPrice")}</Text>
                                                                            <TextInput
                                                                                mode="outlined"
                                                                                label=""
                                                                                keyboardType="numeric"
                                                                                style={styles.input}
                                                                                left={<TextInput.Affix text="€" textStyle={{ color: "#000" }} />}
                                                                                //@ts-ignore
                                                                                value={item?.total_price?.toString()} // Display value here
                                                                                onChangeText={(value) => {
                                                                                    setFieldValue(`price.${keyName}.total_price`, value)
                                                                                    fieldsetValueUpdateHandler(
                                                                                        value,
                                                                                        `price.${keyName}.total_price`,
                                                                                        setFieldValue,
                                                                                        "total_price",
                                                                                        keyName,
                                                                                        values,
                                                                                    )
                                                                                }}
                                                                                placeholder={t("placholders.cartonPrice")}
                                                                                placeholderTextColor={"#969595"}
                                                                                textColor="#474646"
                                                                            />
                                                                        </View>

                                                                        {/* Step */}
                                                                        <View style={styles.inputGroup}>
                                                                            <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.Step")}</Text>
                                                                            <TextInput
                                                                                mode="outlined"
                                                                                label=""
                                                                                keyboardType="numeric"
                                                                                style={styles.input}
                                                                                //@ts-ignore
                                                                                value={item?.step?.toString()} // Display value here
                                                                                onChangeText={(value) => {
                                                                                    let sanitizedValue = value
                                                                                        .replace(/,/g, '') // Remove commas
                                                                                        .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                        .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot


                                                                                    setFieldValue(`price.${keyName}.step`, sanitizedValue)
                                                                                    fieldsetValueUpdateHandler(
                                                                                        sanitizedValue,
                                                                                        `price.${keyName}.step`,
                                                                                        setFieldValue,
                                                                                        "step",
                                                                                        keyName,
                                                                                        values,
                                                                                    )
                                                                                }
                                                                                }
                                                                                placeholderTextColor={"#969595"}
                                                                                textColor="#474646"
                                                                            />
                                                                            {touched?.price?.[keyName]?.step && errors?.price?.[keyName]?.step && (
                                                                                <HelperText
                                                                                    type="error"
                                                                                    visible={!!touched?.price?.[keyName]?.step} // Ensure the field exists
                                                                                    style={{ marginTop: -10, color: "red" }}
                                                                                >
                                                                                    {typeof errors?.price?.[keyName]?.step === "string" && errors?.price?.[keyName]?.step}
                                                                                </HelperText>
                                                                            )}

                                                                            { //@ts-ignore 
                                                                                error?.[`price.${keyName}.step`] && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={true}
                                                                                        style={{ marginTop: 4, color: "red" }}
                                                                                    >
                                                                                        {//@ts-ignore 
                                                                                            error?.[`price.${keyName}.step`]}
                                                                                    </HelperText>
                                                                                )}

                                                                        </View>
                                                                    </View>

                                                                    {/* Row 2: Min Qty, Max Qty */}
                                                                    <View style={styles.row}>
                                                                        <View style={styles.inputGroup}>
                                                                            <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.MinQty")}</Text>
                                                                            <TextInput
                                                                                mode="outlined"
                                                                                label=""
                                                                                keyboardType="numeric"
                                                                                style={styles.input}
                                                                                //@ts-ignore
                                                                                value={item?.minimum_unit?.toString()} // Display value here
                                                                                onChangeText={(value) => {
                                                                                    let sanitizedValue = value
                                                                                        .replace(/,/g, '') // Remove commas
                                                                                        .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                        .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot

                                                                                    setFieldValue(`price.${keyName}.minimum_unit`, sanitizedValue)
                                                                                    fieldsetValueUpdateHandler(
                                                                                        sanitizedValue,
                                                                                        `price.${keyName}.minimum_unit`,
                                                                                        setFieldValue,
                                                                                        "minimum_unit",
                                                                                        keyName,
                                                                                        values,
                                                                                    )
                                                                                }
                                                                                }
                                                                                onBlur={() => handleBlur(`price.${keyName}.minimum_unit`)}
                                                                                placeholderTextColor={"#969595"}
                                                                                textColor="#474646"
                                                                            />
                                                                            {touched?.price?.[keyName]?.minimum_unit && errors?.price?.[keyName]?.minimum_unit && (
                                                                                <HelperText
                                                                                    type="error"
                                                                                    visible={!!touched?.price?.[keyName]?.minimum_unit} // Ensure the field exists
                                                                                    style={{ marginTop: -10, color: "red" }}
                                                                                >
                                                                                    {typeof errors?.price?.[keyName]?.minimum_unit === "string" && errors?.price?.[keyName]?.minimum_unit}
                                                                                </HelperText>
                                                                            )}

                                                                            { //@ts-ignore 
                                                                                error?.[`price.${keyName}.minimum_unit`] && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={true}
                                                                                        style={{ marginTop: 4, color: "red" }}
                                                                                    >
                                                                                        {//@ts-ignore 
                                                                                            error?.[`price.${keyName}.minimum_unit`]}
                                                                                    </HelperText>
                                                                                )}
                                                                        </View>

                                                                        <View style={styles.inputGroup}>
                                                                            <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.MaxQty")}</Text>
                                                                            <TextInput
                                                                                mode="outlined"
                                                                                label=""
                                                                                keyboardType="numeric"
                                                                                style={styles.input}
                                                                                placeholder={t("validation.EnterMaxQuantity")}
                                                                                //@ts-ignore
                                                                                value={item?.maximum_unit?.toString()} // Display value here
                                                                                onChangeText={(value) => {
                                                                                    const sanitizedValue = value
                                                                                        .replace(/,/g, '') // Remove commas
                                                                                        .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                        .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot

                                                                                    setFieldValue(`price.${keyName}.maximum_unit`, sanitizedValue)
                                                                                    fieldsetValueUpdateHandler(
                                                                                        sanitizedValue,
                                                                                        `price.${keyName}.maximum_unit`,
                                                                                        setFieldValue,
                                                                                        "maximum_unit",
                                                                                        keyName,
                                                                                        values,
                                                                                    )
                                                                                }
                                                                                }
                                                                                onBlur={handleBlur(`price.${keyName}.maximum_unit`)}
                                                                                placeholderTextColor={"#969595"}
                                                                                textColor="#474646"
                                                                            />
                                                                            {touched?.price?.[keyName]?.maximum_unit && errors?.price?.[keyName]?.maximum_unit && (
                                                                                <HelperText
                                                                                    type="error"
                                                                                    visible={!!touched?.price?.[keyName]?.maximum_unit} // Ensure the field exists
                                                                                    style={{ marginTop: -10, color: "red" }}
                                                                                >
                                                                                    {typeof errors?.price?.[keyName]?.maximum_unit === "string" && errors?.price?.[keyName]?.maximum_unit}
                                                                                </HelperText>
                                                                            )}

                                                                            { //@ts-ignore 
                                                                                error?.[`price.${keyName}.maximum_unit`] && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={true}
                                                                                        style={{ marginTop: 4, color: "red" }}
                                                                                    >
                                                                                        {//@ts-ignore 
                                                                                            error?.[`price.${keyName}.maximum_unit`]}
                                                                                    </HelperText>
                                                                                )}
                                                                        </View>
                                                                    </View>

                                                                    {/* Row 3: disount unit price and discount carton price */}
                                                                    <View style={styles.row}>
                                                                        {item?.discount_total_price && item?.discount_total_price != 'NaN' &&
                                                                            <View style={styles.inputGroup}>
                                                                                <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.DiscountCartonPrice")}</Text>
                                                                                <TextInput
                                                                                    mode="outlined"
                                                                                    label=""
                                                                                    keyboardType="numeric"
                                                                                    style={styles.input}
                                                                                    //@ts-ignore
                                                                                    value={item?.discount_total_price ? parseFloat(item.discount_total_price).toFixed(4) : ''}
                                                                                    onChangeText={(value) => {
                                                                                        const sanitizedValue = value
                                                                                            .replace(/,/g, '') // Remove commas
                                                                                            .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                            .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot

                                                                                        setFieldValue(`price.${keyName}.discount_total_price`, sanitizedValue)
                                                                                        fieldsetValueUpdateHandler(
                                                                                            sanitizedValue,
                                                                                            `price.${keyName}.discount_total_price`,
                                                                                            setFieldValue,
                                                                                            "discount_total_price",
                                                                                            keyName,
                                                                                            {
                                                                                                ...values,
                                                                                                price: {
                                                                                                    ...values.price,
                                                                                                    ["discount_total_price"]: {
                                                                                                        ...values.price["discount_total_price"],
                                                                                                        ["discount_total_price"]: sanitizedValue, // Ensure the updated value is passed
                                                                                                    },
                                                                                                },
                                                                                            },
                                                                                        )
                                                                                    }
                                                                                    }
                                                                                    editable={false}
                                                                                    onBlur={() => handleBlur(`price.${keyName}.discount_total_price`)}
                                                                                    placeholderTextColor={"#969595"}
                                                                                    textColor="#474646"
                                                                                />
                                                                                {touched?.price?.[keyName]?.discount_total_price && errors?.price?.[keyName]?.discount_total_price && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={!!touched?.price?.[keyName]?.discount_total_price} // Ensure the field exists
                                                                                        style={{ marginTop: -10, color: "red" }}
                                                                                    >
                                                                                        {typeof errors?.price?.[keyName]?.discount_total_price === "string" && errors?.price?.[keyName]?.discount_total_price}
                                                                                    </HelperText>
                                                                                )}

                                                                                { //@ts-ignore 
                                                                                    error?.[`price.${keyName}.discount_total_price`] && (
                                                                                        <HelperText
                                                                                            type="error"
                                                                                            visible={true}
                                                                                            style={{ marginTop: 4, color: "red" }}
                                                                                        >
                                                                                            {//@ts-ignore 
                                                                                                error?.[`price.${keyName}.discount_total_price`]}
                                                                                        </HelperText>
                                                                                    )}
                                                                            </View>
                                                                        }
                                                                        {item?.discount_unit_price && item?.discount_unit_price != 'NaN' &&
                                                                            <View style={styles.inputGroup}>
                                                                                <Text style={styles.labelRole}>{t("adminMenu.orderSection.createProductForm.DiscountUnitPrice")}</Text>
                                                                                <TextInput
                                                                                    mode="outlined"
                                                                                    label=""
                                                                                    keyboardType="numeric"
                                                                                    style={styles.input}
                                                                                    //@ts-ignore
                                                                                    value={item?.discount_unit_price ? parseFloat(item.discount_unit_price).toFixed(4) : ''}
                                                                                    onChangeText={(value) => {
                                                                                        const sanitizedValue = value
                                                                                            .replace(/,/g, '') // Remove commas
                                                                                            .replace(/[^0-9.]/g, '') // Remove all non-numeric and non-dot characters
                                                                                            .replace(/(\..*?)\..*/g, '$1'); // Allow only one dot

                                                                                        setFieldValue(`price.${keyName}.discount_unit_price`, sanitizedValue)
                                                                                        fieldsetValueUpdateHandler(
                                                                                            sanitizedValue,
                                                                                            `price.${keyName}.discount_unit_price`,
                                                                                            setFieldValue,
                                                                                            "discount_unit_price",
                                                                                            keyName,
                                                                                            {
                                                                                                ...values,
                                                                                                price: {
                                                                                                    ...values.price,
                                                                                                    ["discount_unit_price"]: {
                                                                                                        ...values.price["discount_unit_price"],
                                                                                                        ["discount_unit_price"]: sanitizedValue, // Ensure the updated value is passed
                                                                                                    },
                                                                                                },
                                                                                            }
                                                                                        )
                                                                                    }
                                                                                    }
                                                                                    editable={false}
                                                                                    onBlur={handleBlur(`price.${keyName}.discount_unit_price`)}
                                                                                    placeholderTextColor={"#969595"}
                                                                                    textColor="#474646"
                                                                                />
                                                                                {touched?.price?.[keyName]?.discount_unit_price && errors?.price?.[keyName]?.discount_unit_price && (
                                                                                    <HelperText
                                                                                        type="error"
                                                                                        visible={!!touched?.price?.[keyName]?.discount_unit_price} // Ensure the field exists
                                                                                        style={{ marginTop: -10, color: "red" }}
                                                                                    >
                                                                                        {typeof errors?.price?.[keyName]?.discount_unit_price === "string" && errors?.price?.[keyName]?.discount_unit_price}
                                                                                    </HelperText>
                                                                                )}

                                                                                { //@ts-ignore 
                                                                                    error?.[`price.${keyName}.discount_unit_price`] && (
                                                                                        <HelperText
                                                                                            type="error"
                                                                                            visible={true}
                                                                                            style={{ marginTop: 4, color: "red" }}
                                                                                        >
                                                                                            {//@ts-ignore 
                                                                                                error?.[`price.${keyName}.discount_unit_price`]}
                                                                                        </HelperText>
                                                                                    )}
                                                                            </View>
                                                                        }
                                                                    </View>
                                                                </View>
                                                            )
                                                        );
                                                    })}

                                                    </View>

                                                    <View style={styles.formCard}>
                                                        <View style={styles.sectionHeaderRow}>
                                                            <View style={styles.sectionIconBadge}>
                                                                <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                    <Path d="M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zm11 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
                                                                </Svg>
                                                            </View>
                                                            <Text style={styles.formSectionHeader}>{t("adminMenu.orderSection.createProductForm.TaxesAndPfand", "Taxes & Pfand")}</Text>
                                                        </View>
                                                        <View style={{ marginBottom: 16 }}>
                                                            <View style={{ flexDirection: "row", justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Text style={styles.label}>Add Pfand</Text>
                                                                <View style={styles.radioGroup}>
                                                                    <TouchableOpacity
                                                                        style={[styles.radioOption, Number(values?.cent) === 0 && styles.radioOptionActive]}
                                                                        onPress={() => {
                                                                            setFieldValue("cent", 0); // Update Formik's value
                                                                            if (!values?.pfand || parseFloat(values?.pfand) === 0) {
                                                                                setFieldValue("pfand", 0.25);
                                                                            }
                                                                            if (!values?.vatOnPfand) {
                                                                                setFieldValue("vatOnPfand", 19);
                                                                            }
                                                                        }}
                                                                    >
                                                                        <View style={[styles.radioCircle, { borderColor: Number(values?.cent) === 0 ? COLOURS.blue : "#94A3B8" }]}>
                                                                            {Number(values?.cent) === 0 && <View style={styles.radioDot} />}
                                                                        </View>
                                                                        <Text style={[styles.radioLabel, Number(values?.cent) === 0 && styles.radioLabelActive]}>Yes</Text>
                                                                    </TouchableOpacity>

                                                                    <TouchableOpacity
                                                                        style={[styles.radioOption, Number(values?.cent) === 1 && styles.radioOptionActive]}
                                                                        onPress={() => {
                                                                            setFieldValue("cent", 1);
                                                                        }}
                                                                    >
                                                                        <View style={[styles.radioCircle, { borderColor: Number(values?.cent) === 1 ? COLOURS.blue : "#94A3B8" }]}>
                                                                            {Number(values?.cent) === 1 && <View style={styles.radioDot} />}
                                                                        </View>
                                                                        <Text style={[styles.radioLabel, Number(values?.cent) === 1 && styles.radioLabelActive]}>No</Text>
                                                                    </TouchableOpacity>
                                                                </View>
                                                            </View>
                                                            {Number(values?.cent) === 0 && (
                                                                <View style={styles.formulaBox}>
                                                                    <Text style={styles.formulaText}>€ {Number(values?.pfand || 0).toFixed(4)} × {values?.unitCount} = € {(values?.unitCount * Number(values?.pfand || 0)).toFixed(2)}</Text>
                                                                </View>
                                                            )}

                                                            {Number(values?.cent) === 0 && (
                                                                <View style={styles.row}>
                                                                    <View style={styles.field}>
                                                                        <Text style={styles.labelRole}>Pfand Value</Text>
                                                                        <TextInput
                                                                            mode="outlined"
                                                                            theme={inputTheme}
                                                                            outlineColor="#CBD5E1"
                                                                            activeOutlineColor={COLOURS.blue}
                                                                            label=""
                                                                            keyboardType="numeric"
                                                                            value={values.pfand?.toString()}
                                                                            onChangeText={(value) => {
                                                                                const sanitizedValue = value
                                                                                    .replace(/,/g, '')
                                                                                    .replace(/[^0-9.]/g, '')
                                                                                    .replace(/(\..*?)\..*/g, '$1');

                                                                                setFieldValue('pfand', sanitizedValue);
                                                                            }}
                                                                            placeholderTextColor="#94A3B8"
                                                                            left={<TextInput.Affix text="€" />}
                                                                            placeholder="Enter Pfand"
                                                                            style={styles.input}
                                                                            textColor="#0F172A"
                                                                        />
                                                                    </View>

                                                                    <View style={styles.field}>
                                                                        <Text style={styles.labelRole}>VAT on Pfand (%)</Text>
                                                                        <TextInput
                                                                            mode="outlined"
                                                                            theme={inputTheme}
                                                                            outlineColor="#CBD5E1"
                                                                            activeOutlineColor={COLOURS.blue}
                                                                            label=""
                                                                            keyboardType="numeric"
                                                                            value={values.vatOnPfand?.toString()}
                                                                            onChangeText={(value) => {
                                                                                const sanitizedValue = value
                                                                                    .replace(/[^0-9.]/g, '')
                                                                                    .replace(/(\..*?)\..*/g, '$1');

                                                                                setFieldValue('vatOnPfand', sanitizedValue);
                                                                            }}
                                                                            placeholder="Enter VAT"
                                                                            textColor="#64748B"
                                                                            style={styles.input}
                                                                            disabled={true}
                                                                        />
                                                                    </View>
                                                                </View>
                                                            )}
                                                        </View>

                                                        <View style={{ marginBottom: 16 }}>
                                                            <View style={{ flexDirection: "row", justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Text style={styles.label}>Add Kastenpfand</Text>
                                                                <View style={styles.radioGroup}>
                                                                    <TouchableOpacity
                                                                        style={[styles.radioOption, values?.isKastenpfandEnabled === true && styles.radioOptionActive]}
                                                                        onPress={() => {
                                                                            setFieldValue("isKastenpfandEnabled", true);
                                                                            if (!values?.vatOnKastenpfand) {
                                                                                setFieldValue("vatOnKastenpfand", 19);
                                                                            }
                                                                        }}
                                                                    >
                                                                        <View style={[styles.radioCircle, { borderColor: values?.isKastenpfandEnabled === true ? COLOURS.blue : "#94A3B8" }]}>
                                                                            {values?.isKastenpfandEnabled === true && <View style={styles.radioDot} />}
                                                                        </View>
                                                                        <Text style={[styles.radioLabel, values?.isKastenpfandEnabled === true && styles.radioLabelActive]}>Yes</Text>
                                                                    </TouchableOpacity>

                                                                    <TouchableOpacity
                                                                        style={[styles.radioOption, values?.isKastenpfandEnabled !== true && styles.radioOptionActive]}
                                                                        onPress={() => {
                                                                            setFieldValue("isKastenpfandEnabled", false);
                                                                        }}
                                                                    >
                                                                        <View style={[styles.radioCircle, { borderColor: values?.isKastenpfandEnabled !== true ? COLOURS.blue : "#94A3B8" }]}>
                                                                            {values?.isKastenpfandEnabled !== true && <View style={styles.radioDot} />}
                                                                        </View>
                                                                        <Text style={[styles.radioLabel, values?.isKastenpfandEnabled !== true && styles.radioLabelActive]}>No</Text>
                                                                    </TouchableOpacity>
                                                                </View>
                                                            </View>
                                                            {values?.isKastenpfandEnabled === true && (
                                                                <View style={styles.formulaBox}>
                                                                    <Text style={styles.formulaText}>€ {Number(values?.kastenpfand || 0).toFixed(4)} per case</Text>
                                                                </View>
                                                            )}

                                                            {values?.isKastenpfandEnabled === true && (
                                                                <View style={styles.row}>
                                                                    <View style={styles.field}>
                                                                        <Text style={styles.labelRole}>Kastenpfand Value</Text>
                                                                        <TextInput
                                                                            mode="outlined"
                                                                            theme={inputTheme}
                                                                            outlineColor="#CBD5E1"
                                                                            activeOutlineColor={COLOURS.blue}
                                                                            label=""
                                                                            keyboardType="numeric"
                                                                            value={values.kastenpfand?.toString()}
                                                                            onChangeText={(value) => {
                                                                                const sanitizedValue = value
                                                                                    .replace(/,/g, '')
                                                                                    .replace(/[^0-9.]/g, '')
                                                                                    .replace(/(\..*?)\..*/g, '$1');

                                                                                setFieldValue('kastenpfand', sanitizedValue);
                                                                            }}
                                                                            placeholderTextColor="#94A3B8"
                                                                            left={<TextInput.Affix text="€" />}
                                                                            placeholder="Enter Kastenpfand"
                                                                            style={styles.input}
                                                                            textColor="#0F172A"
                                                                        />
                                                                    </View>

                                                                    <View style={styles.field}>
                                                                        <Text style={styles.labelRole}>VAT on Kastenpfand (%)</Text>
                                                                        <TextInput
                                                                            mode="outlined"
                                                                            theme={inputTheme}
                                                                            outlineColor="#CBD5E1"
                                                                            activeOutlineColor={COLOURS.blue}
                                                                            label=""
                                                                            keyboardType="numeric"
                                                                            value={values.vatOnKastenpfand?.toString()}
                                                                            onChangeText={(value) => {
                                                                                const sanitizedValue = value
                                                                                    .replace(/[^0-9.]/g, '')
                                                                                    .replace(/(\..*?)\..*/g, '$1');

                                                                                setFieldValue('vatOnKastenpfand', sanitizedValue);
                                                                            }}
                                                                            placeholder="Enter VAT"
                                                                            textColor="#64748B"
                                                                            style={styles.input}
                                                                            disabled={true}
                                                                        />
                                                                    </View>
                                                                </View>
                                                            )}
                                                        </View>

                                                        <View style={[styles.toggleTile, { marginBottom: 14 }]}>
                                                            <Text style={styles.toggleTileLabel}>{t("adminMenu.orderSection.createProductForm.MarkAsHalal")}</Text>
                                                            <Switch
                                                                trackColor={{ false: '#CBD5E1', true: COLOURS.blue }}
                                                                thumbColor={values.halal ? '#fff' : '#f8fafc'}
                                                                onValueChange={value => {
                                                                    setFieldValue('halal', value)
                                                                }}
                                                                value={values.halal}
                                                                style={styles.switch}
                                                            />
                                                        </View>

                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ProductSlug")}</Text>
                                                        <TextInput
                                                            label=""
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            placeholder={t("adminMenu.orderSection.createProductForm.AutoGenerateSlug")}
                                                            onChangeText={value => setFieldValue("slug", value)}
                                                            onBlur={handleBlur("slug")}
                                                            value={values.slug}
                                                            error={touched.slug && errors.slug}
                                                            style={[styles.input, { marginBottom: 4 }]}
                                                            editable={false}
                                                            placeholderTextColor="#94A3B8"
                                                            textColor="#64748B"
                                                        />
                                                        {touched.slug && errors.slug && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.slug && !!errors.slug}
                                                                style={[styles.helperError, { marginTop: 0 }]}
                                                            >
                                                                {touched.slug &&
                                                                    typeof errors.slug === "string" &&
                                                                    errors.slug}
                                                            </HelperText>
                                                        )}
                                                    </View>

                                                    <View style={styles.formCard}>
                                                        <View style={styles.sectionHeaderRow}>
                                                            <View style={styles.sectionIconBadge}>
                                                                <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                    <Path d="M4 7h16M4 12h16M4 17h10" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
                                                                </Svg>
                                                            </View>
                                                            <Text style={styles.formSectionHeader}>{t("adminMenu.orderSection.createProductForm.AttributesAndDimensions", "Attributes & Dimensions")}</Text>
                                                        </View>

                                                        <View>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.Category")}</Text>
                                                            <AdminDropdown
                                                                key={`category-select-for-venue`}
                                                                style={styles.additionalInput}
                                                                data={category}
                                                                search
                                                                autoScroll={false}
                                                                searchPlaceholder="Search Category..."
                                                                labelField="label"
                                                                valueField="value"
                                                                placeholder={t("adminMenu.orderSection.createProductForm.SelectCategory")}
                                                                value={values?.categoryId}
                                                                onChange={(item: any) => {
                                                                    setFieldValue('categoryId', item)
                                                                }}
                                                            />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.BrandName")}</Text>
                                                            <AdminDropdown
                                                                key={`brand-select-for-venue`}
                                                                style={styles.additionalInput}
                                                                data={brandOptions}
                                                                search
                                                                autoScroll={false}
                                                                searchPlaceholder="Search Brand..."
                                                                labelField="label"
                                                                valueField="value"
                                                                placeholder={t("adminMenu.orderSection.createProductForm.EnterBrand")}
                                                                value={values?.brandId}
                                                                onChange={(item: any) => {
                                                                    setFieldValue('brandId', item)
                                                                }}
                                                            />
                                                        </View>

                                                        <View>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.OriginName")}</Text>
                                                            <AdminDropdown
                                                                key={`origin-select-for-venue`}
                                                                style={styles.additionalInput}
                                                                data={originOptions}
                                                                search
                                                                autoScroll={false}
                                                                searchPlaceholder="Search Origin..."
                                                                labelField="label"
                                                                valueField="value"
                                                                placeholder={t("adminMenu.orderSection.createProductForm.EnterOrigin")}
                                                                value={values?.originId}
                                                                onChange={(item: any) => {
                                                                    setFieldValue("originId", item);
                                                                }}
                                                            />
                                                        </View>

                                                        <View>
                                                            <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.FlavourName")}</Text>
                                                            <AdminDropdown
                                                                key={`flavour-select-for-venue`}
                                                                style={styles.additionalInput}
                                                                data={flavourOptions}
                                                                search
                                                                autoScroll={false}
                                                                searchPlaceholder="Search Flavour..."
                                                                labelField="label"
                                                                valueField="value"
                                                                placeholder={t("adminMenu.orderSection.createProductForm.EnterFlavour")}
                                                                value={values?.flavourId}
                                                                onChange={(item: any) => {
                                                                    setFieldValue('flavourId', item)
                                                                }}
                                                            />
                                                        </View>

                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ProductEANNumber")}</Text>

                                                        <TextInput
                                                            placeholder={t("adminMenu.orderSection.createProductForm.ProductEANNumber")}
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            onChangeText={value => setFieldValue("EANNumber", value)}
                                                            onBlur={handleBlur("EANNumber")}
                                                            value={values.EANNumber}
                                                            error={touched.EANNumber && errors.EANNumber}
                                                            style={[styles.input, { marginBottom: values?.EANNumber ? 12 : 4 }]}
                                                            placeholderTextColor="#94A3B8"
                                                            textColor="#0F172A"
                                                        />
                                                        {touched.EANNumber && errors.EANNumber && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.EANNumber && !!errors.EANNumber}
                                                                style={styles.helperError}
                                                            >
                                                                {touched.EANNumber &&
                                                                    typeof errors.EANNumber === "string" &&
                                                                    errors.EANNumber}
                                                            </HelperText>
                                                        )}
                                                        {values?.EANNumber && <BarcodeComponent
                                                            value={values?.EANNumber}
                                                            height={60}
                                                            displayValue={true} />
                                                        }
                                                    </View>

                                                    <View style={styles.formCard}>
                                                        <View style={styles.sectionHeaderRow}>
                                                            <View style={styles.sectionIconBadge}>
                                                                <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                                                                    <Path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
                                                                </Svg>
                                                            </View>
                                                            <Text style={styles.formSectionHeader}>{t("adminMenu.orderSection.createProductForm.ExpiryAndImages", "Expiry & Images")}</Text>
                                                        </View>

                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ExpiryDate")}</Text>

                                                        {Platform.OS === 'web' && showDatePicker && (
                                                            <Modal transparent={true} animationType="fade" visible={showDatePicker} onRequestClose={() => setShowDatePicker(false)}>
                                                                <Pressable
                                                                    style={{
                                                                        flex: 1,
                                                                        justifyContent: 'center',
                                                                        alignItems: 'center',
                                                                        backgroundColor: 'rgba(15, 23, 42, 0.5)',
                                                                        padding: 16,
                                                                    }}
                                                                    onPress={() => setShowDatePicker(false)}
                                                                >
                                                                    <Pressable
                                                                        style={{
                                                                            backgroundColor: 'white',
                                                                            width: '100%',
                                                                            maxWidth: 360,
                                                                            borderRadius: 20,
                                                                            padding: 18,
                                                                            borderWidth: 1,
                                                                            borderColor: '#E2E8F0',
                                                                            overflow: 'hidden',
                                                                        }}
                                                                        onPress={() => {}}
                                                                    >
                                                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                                                                            <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A' }}>
                                                                                {t("adminMenu.orderSection.createProductForm.ExpiryDate")}
                                                                            </Text>
                                                                            <TouchableOpacity onPress={() => setShowDatePicker(false)} style={{ padding: 4 }}>
                                                                                <Text style={{ fontSize: 16, fontWeight: '700', color: COLOURS.blue }}>✕</Text>
                                                                            </TouchableOpacity>
                                                                        </View>
                                                                        <View style={{ width: '100%', overflow: 'hidden', borderRadius: 12 }}>
                                                                            <input
                                                                                type="date"
                                                                                value={dayjs(values.expiryDate || date).format('YYYY-MM-DD')}
                                                                                onChange={(e: any) => {
                                                                                    const val = e?.target?.value;
                                                                                    if (val) {
                                                                                        const picked = new Date(`${val}T00:00:00`);
                                                                                        setDate(picked);
                                                                                        setFieldValue("expiryDate", `${val}T00:00`);
                                                                                    }
                                                                                }}
                                                                                style={{
                                                                                    display: 'block',
                                                                                    width: '100%',
                                                                                    maxWidth: '100%',
                                                                                    minWidth: 0,
                                                                                    minHeight: 44,
                                                                                    margin: 0,
                                                                                    padding: '10px 12px',
                                                                                    fontSize: 15,
                                                                                    borderRadius: 12,
                                                                                    border: '1px solid #CBD5E1',
                                                                                    backgroundColor: '#F8FAFC',
                                                                                    color: '#0F172A',
                                                                                    boxSizing: 'border-box',
                                                                                    WebkitAppearance: 'none',
                                                                                    appearance: 'none',
                                                                                    textAlign: 'center',
                                                                                } as any}
                                                                            />
                                                                        </View>
                                                                        <TouchableOpacity
                                                                            onPress={() => setShowDatePicker(false)}
                                                                            style={{
                                                                                marginTop: 14,
                                                                                backgroundColor: COLOURS.blue,
                                                                                borderRadius: 12,
                                                                                height: 44,
                                                                                alignItems: 'center',
                                                                                justifyContent: 'center',
                                                                            }}
                                                                        >
                                                                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                                                                                {t("confirmAfter.Okay") || "Done"}
                                                                            </Text>
                                                                        </TouchableOpacity>
                                                                    </Pressable>
                                                                </Pressable>
                                                            </Modal>
                                                        )}

                                                        {Platform.OS === 'ios' && showDatePicker && (
                                                            <Modal transparent={true} animationType="slide">
                                                                <View
                                                                    style={{
                                                                        flex: 1,
                                                                        justifyContent: 'center',
                                                                        alignItems: 'center',
                                                                        backgroundColor: 'rgba(15, 23, 42, 0.5)',
                                                                    }}
                                                                >
                                                                    <View
                                                                        style={{
                                                                            backgroundColor: 'white',
                                                                            width: '90%',
                                                                            maxWidth: 400,
                                                                            borderRadius: 20,
                                                                            padding: 14,
                                                                        }}
                                                                    >
                                                                        <TouchableOpacity
                                                                            style={{ alignSelf: 'flex-end', padding: 6 }}
                                                                            onPress={() => setShowDatePicker(false)}
                                                                        >
                                                                            <Text style={{ fontSize: 16, fontWeight: '700', color: COLOURS.blue }}>✕</Text>
                                                                        </TouchableOpacity>
                                                                        <DateTimePicker
                                                                            value={values.expiryDate ? new Date(values.expiryDate) : date}
                                                                            mode="date"
                                                                            display="inline"
                                                                            onChange={(event, selectedDate) => handleDateChange(event, selectedDate, setFieldValue)}
                                                                            style={{ width: 320 }}
                                                                            themeVariant='light'
                                                                        />
                                                                    </View>
                                                                </View>
                                                            </Modal>
                                                        )}

                                                        <TouchableOpacity onPress={Platform.OS === 'android' ? () => showAndroidPicker(values, setFieldValue) : () => toggleDatePicker(values.expiryDate)} >
                                                            <View pointerEvents="none">
                                                                <TextInput
                                                                    label=""
                                                                    mode="outlined"
                                                                    theme={inputTheme}
                                                                    outlineColor="#CBD5E1"
                                                                    activeOutlineColor={COLOURS.blue}
                                                                    onBlur={handleBlur("expiryDate")}
                                                                    value={formatDate(values.expiryDate)}
                                                                    error={touched.expiryDate && errors.expiryDate}
                                                                    style={styles.input}
                                                                    placeholderTextColor="#94A3B8"
                                                                    placeholder={`${formatDate(new Date())}`}
                                                                    editable={false}
                                                                    textColor="#0F172A"
                                                                />
                                                            </View>
                                                            {touched.expiryDate && errors.expiryDate && (
                                                                <HelperText
                                                                    type="error"
                                                                    visible={touched.expiryDate && !!errors.expiryDate}
                                                                    style={styles.helperError}
                                                                >
                                                                    {touched.expiryDate &&
                                                                        typeof errors.expiryDate === "string" &&
                                                                        errors.expiryDate}
                                                                </HelperText>
                                                            )}
                                                        </TouchableOpacity>

                                                        <Text style={styles.label}>
                                                            {t("adminMenu.orderSection.createProductForm.ProductImage")}
                                                        </Text>

                                                        <View style={styles.guidelineBox}>
                                                            <Text style={styles.guidelineTitle}>
                                                                Recommended Image Guidelines:
                                                            </Text>
                                                            <Text style={styles.guidelineBody}>
                                                                • Use a square aspect ratio (1:1) for clean product display (e.g. 800 x 800 pixels or 1000 x 1000 pixels).{"\n"}
                                                                • Supported formats: JPG, PNG, WEBP.{"\n"}
                                                                • Uploaded images will automatically scale to fit the card layout and details page without skewing or stretching.
                                                            </Text>
                                                        </View>

                                                        <TouchableOpacity
                                                            style={styles.imageUploader}
                                                            activeOpacity={0.78}
                                                            onPress={() => handleMultipleImagePicker({ setFieldValue, values })}
                                                        >
                                                            <View style={styles.uploadContainer}>
                                                                <View style={styles.uploadButton}>
                                                                    <UploadIcon />
                                                                </View>
                                                                <Text style={styles.uploadText}>
                                                                    {`${t("adminMenu.orderSection.createProductForm.TabToUpload")}`}
                                                                </Text>
                                                            </View>
                                                        </TouchableOpacity>

                                                        <View style={styles.imagePreviewContainer}>
                                                            {previewImages?.map((item: any, index: any) => {
                                                                const isLocalFile =
                                                                    item?.imagePath?.startsWith('file://') ||
                                                                    item?.imagePath?.startsWith('content://') ||
                                                                    item?.imagePath?.startsWith('data:') ||
                                                                    item?.imagePath?.startsWith('blob:') ||
                                                                    item?.imagePath?.startsWith('/');
                                                                const imageUri = isLocalFile
                                                                    ? (item.imagePath.startsWith('/') ? `file://${item.imagePath}` : item.imagePath)
                                                                    : `${IMAGE_BASE_URL}/${item?.imagePath || "images/default-pro.jpg"}`;
                                                                return (
                                                                    <View key={index} style={[styles.imageWrapper, values.primaryImage === index && styles.primaryImage]}>
                                                                        <FastImage
                                                                            source={{ uri: imageUri }}
                                                                            style={styles.image}
                                                                            resizeMode="contain"
                                                                        />
                                                                        <Pressable
                                                                            style={[
                                                                                styles.primaryButton,
                                                                                values.primaryImage === index && { backgroundColor: '#223794' },
                                                                            ]}
                                                                            onPress={() => {
                                                                                setPrimaryImage(index, setFieldValue)
                                                                            }}
                                                                        >
                                                                            <Text style={styles.primaryButtonText}>
                                                                                {values.primaryImage === index ? 'Primary Image' : 'Set as Primary'}
                                                                            </Text>
                                                                        </Pressable>
                                                                        <Pressable style={styles.deleteButton} onPress={() => handleDeleteImage(index, item.id, setFieldValue, values)}>
                                                                            <DeleteAdminIcon />
                                                                        </Pressable>
                                                                    </View>
                                                                )
                                                            })}
                                                        </View>

                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.ShortDescription")} </Text>

                                                        <TextInput
                                                            label=""
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            placeholder={t("adminMenu.orderSection.createProductForm.EnterProductShortDescription")}
                                                            onChangeText={value => setFieldValue("shortDescription", value?.trimStart())}
                                                            onBlur={handleBlur("shortDescription")}
                                                            value={values.shortDescription}
                                                            error={touched.shortDescription && errors.shortDescription}
                                                            style={styles.input}
                                                            placeholderTextColor="#94A3B8"
                                                            textColor="#0F172A"
                                                        />
                                                        {touched.shortDescription && errors.shortDescription && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.shortDescription && !!errors.shortDescription}
                                                                style={styles.helperError}
                                                            >
                                                                {touched.shortDescription &&
                                                                    typeof errors.shortDescription === "string" &&
                                                                    errors.shortDescription}
                                                            </HelperText>
                                                        )}

                                                        <TouchableOpacity
                                                            activeOpacity={0.78}
                                                            onPress={() =>
                                                                translate(
                                                                    setFieldValue,
                                                                    values,
                                                                    'shortDescription',
                                                                    'shortDescriptionDe'
                                                                )
                                                            }
                                                            style={styles.translateBtnPill}
                                                        >
                                                            <TranslateIcon width={18} height={18} />
                                                            <Text style={styles.translateBtnText}>Translate to German</Text>
                                                        </TouchableOpacity>

                                                        <Text style={styles.label}>Kurzbeschreibung (de)</Text>

                                                        <TextInput
                                                            label=""
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            placeholder='Kurzbeschreibung des Produkts eingeben'
                                                            onChangeText={value => setFieldValue("shortDescriptionDe", value?.trimStart())}
                                                            onBlur={handleBlur("shortDescriptionDe")}
                                                            value={values.shortDescriptionDe}
                                                            error={touched.shortDescriptionDe && errors.shortDescriptionDe}
                                                            style={styles.input}
                                                            placeholderTextColor="#94A3B8"
                                                            textColor="#0F172A"
                                                        />
                                                        {touched.shortDescriptionDe && errors.shortDescriptionDe && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.shortDescriptionDe && !!errors.shortDescriptionDe}
                                                                style={styles.helperError}
                                                            >
                                                                {touched.shortDescriptionDe &&
                                                                    typeof errors.shortDescriptionDe === "string" &&
                                                                    errors.shortDescriptionDe}
                                                            </HelperText>
                                                        )}

                                                        <Text style={styles.label}>{t("adminMenu.orderSection.createProductForm.LongDescription")}</Text>

                                                        <TextInput
                                                            label=""
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            placeholder={t("adminMenu.orderSection.createProductForm.EnterProductLongDescription")}
                                                            onChangeText={value => setFieldValue("longDescription", value?.trimStart())}
                                                            onBlur={handleBlur("longDescription")}
                                                            value={values.longDescription}
                                                            error={touched.longDescription && errors.longDescription}
                                                            style={[styles.input, { height: 108 }]}
                                                            placeholderTextColor="#94A3B8"
                                                            numberOfLines={10}
                                                            multiline={true}
                                                            textColor="#0F172A"
                                                        />
                                                        {touched.longDescription && errors.longDescription && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.longDescription && !!errors.longDescription}
                                                                style={styles.helperError}
                                                            >
                                                                {touched.longDescription &&
                                                                    typeof errors.longDescription === "string" &&
                                                                    errors.longDescription}
                                                            </HelperText>
                                                        )}

                                                        <TouchableOpacity
                                                            activeOpacity={0.78}
                                                            onPress={() =>
                                                                translate(
                                                                    setFieldValue,
                                                                    values,
                                                                    'longDescription',
                                                                    'longDescriptionDe'
                                                                )
                                                            }
                                                            style={styles.translateBtnPill}
                                                        >
                                                            <TranslateIcon width={18} height={18} />
                                                            <Text style={styles.translateBtnText}>Translate to German</Text>
                                                        </TouchableOpacity>

                                                        <Text style={styles.label}>Lange Beschreibung (de)</Text>

                                                        <TextInput
                                                            label=""
                                                            mode="outlined"
                                                            theme={inputTheme}
                                                            outlineColor="#CBD5E1"
                                                            activeOutlineColor={COLOURS.blue}
                                                            placeholder='Lange Beschreibung des Produkts eingeben'
                                                            onChangeText={value => setFieldValue("longDescriptionDe", value?.trimStart())}
                                                            onBlur={handleBlur("longDescriptionDe")}
                                                            value={values.longDescriptionDe}
                                                            error={touched.longDescriptionDe && errors.longDescriptionDe}
                                                            style={[styles.input, { height: 108, marginBottom: 4 }]}
                                                            placeholderTextColor="#94A3B8"
                                                            numberOfLines={10}
                                                            multiline={true}
                                                            textColor="#0F172A"
                                                        />
                                                        {touched.longDescriptionDe && errors.longDescriptionDe && (
                                                            <HelperText
                                                                type="error"
                                                                visible={touched.longDescriptionDe && !!errors.longDescriptionDe}
                                                                style={[styles.helperError, { marginTop: 0 }]}
                                                            >
                                                                {touched.longDescriptionDe &&
                                                                    typeof errors.longDescriptionDe === "string" &&
                                                                    errors.longDescriptionDe}
                                                            </HelperText>
                                                        )}
                                                    </View>

                                                    {(!productDetails || hasPermission("edit-product", session?.user?.alias)) && (
                                                        <View style={[styles.buttonContainer, isKeyboardVisible ? {
                                                            ...Platform.select({
                                                                ios: { marginBottom: 100 },
                                                                android: { marginBottom: 100 },
                                                            })
                                                        } : {}]}>
                                                            <Button
                                                                mode="outlined"
                                                                onPress={() => navigation.navigate("ProductAdmin", { refresh: true })}
                                                                style={styles.cancelBtnStyle}
                                                            >
                                                                <Text style={{ color: "#334155", fontSize: isTablet ? 16 : 14, fontWeight: "700" }}>
                                                                    {t("adminMenu.orderSection.createProductForm.Cancel")}
                                                                </Text>
                                                            </Button>
                                                            {(session?.user?.permissionList.some(
                                                                (permission: any) =>
                                                                    permission.includes("products/new") && !productId
                                                            ) || (canWeView && !productId) ||
                                                                (productId && canWeEdit)) && (
                                                                    <Button
                                                                        mode="contained"
                                                                        onPress={() => {
                                                                            handleSubmit();
                                                                        }}
                                                                        style={styles.btnStyle}
                                                                        loading={loadingSubmit}
                                                                        disabled={loadingSubmit || isSubmitting}
                                                                        textColor="#fff"
                                                                    >
                                                                        <Text style={{ fontSize: isTablet ? 16 : 14, color: "#fff", fontWeight: "700" }}>{productId ? t("adminMenu.orderSection.createProductForm.EditProduct") : t("adminMenu.orderSection.createProductForm.Done")}</Text>
                                                                    </Button>)}
                                                        </View>)}

                                            </>
                                        )
                                    }
                                    }

                                </Formik>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </>
            )}
        </View>
    )
}

export default ProductCreate

export async function getRoles(token: any, params = false) {
    "use server"
    let roles = null;
    try {
        if (token) {
            const config = {
                accessToken: token,
            };
            const response = await ApiService.get(`/get-user-roles?isUseForList=${params}`, {}, config);
            const data = await response.json();
            if (data?.status === 1 && data?.data) {
                roles = data?.data;
            } else if (data?.status === 0) {
                roles = data?.message;
            }
        }
    } catch (error) {
        roles = error;
    }
    return roles;
}


export async function getBrands() {
    let brandsList = null;
    try {
        const response = await ApiService.get(`/get-brands-listing`);
        const data = await response.json();
        if (data?.status === 1 && data?.data) {
            brandsList = data?.data;
        } else if (data?.status === 0) {
            brandsList = data?.message;
        }
    } catch (error) {
        brandsList = error;
    }
    return brandsList;
}

