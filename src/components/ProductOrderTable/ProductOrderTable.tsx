import { IMAGE_BASE_URL } from "@envModule";
import { useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Dialog from "react-native-dialog";
import FastImage from 'react-native-fast-image';
import { useToast } from 'react-native-toast-notifications';
import { useSelector } from 'react-redux';
import styles from '.';
import { formatEuropeNumbers } from '../../Util/Utilities';
import { windowWidth } from '../../constants/common.constants';
import { RootState } from '../../redux/store';
import ApiService from '../../services/ApiService';
import CrossIcon from '../Icons/Cross/CrossIcon';
import DeleteIcon from '../Icons/Delete/DeleteIcon';

const ProductOrderTable = ({ myOrderList, setMyOrderList, setFieldValue, order, error, setError, priceError,
    setPriceError, onAutoSubmit, setAdditionalUpdates, additionalUpdates, isPaidOrder }: any) => {
    const [activeRow, setActiveRow] = useState(null);
    const [productData, setProductData] = useState(0);
    const [showPrice, setShowPrice] = useState(false);
    const [showConfirmAlert, setShowConfirmAlert] = useState({ status: false, type: null, });
    const { t } = useTranslation();
    const toast = useToast();
    const paymentDetails = useSelector(
        (state: RootState) => state?.balancesheet?.balancesheetInfo,
    );
    const [showPfand, setShowPfand] = useState(false);
    const [activePfandRow, setActivePfandRow] = useState(null);
    const navigation = useNavigation<DrawerNavigationProp<any>>();
    const [visible, setVisible] = useState(false);
    const [productVisibleModal, setProductVisibleModal] = useState(false)
    const handleCancel = () => { setVisible(false); setShowConfirmAlert({ status: false, type: null }); }
    const [currentUserId, setCurrentUserId] = useState();
    const [selectedProductData, setSelectedProductData] = useState<any>(null)
    const [showQuantity, setShowQuantity] = useState(false);
    const [activeQuantityRow, setActiveQuantityRow] = useState(null);
    const [activePriceRow, setActivePriceRow] = useState(null);
    const { session } = useSelector((state: RootState) => state?.auth);
    const currentUserActionHandler = (id: any, type: any, productValue: any) => {
        setCurrentUserId(id);
        setProductData(productValue);
        if (order) {
            setShowConfirmAlert({ status: true, type });
            setVisible(true)
        } else {
            handleDelete(productValue, id);
        }
    };

    const config = useCallback(() => ({
        accessToken: session?.user?.accessToken,
        'x-skip-log': true,
    }), [session]);

    const parseToNumber = (value: any): number => {
        const num = Number(value);
        return isNaN(num) ? 0 : num;
    };


    useEffect(() => {
        setFieldValue("productDetails", myOrderList);
    }, [myOrderList]);

    const uniqueProducts = Array.from(
        new Map(
            myOrderList.map((item: any) => [item?.priceBlobData?.productId, item])
        ).values()
    );


    const handleDelete = async (productId: any, id: any) => {
        try {
            if (order) {
                if (myOrderList.length === 1) {
                    toast.show(`${t("toast.OrderNeedsAtLeastOneProduct")}.`, {
                        type: 'sucess',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                    setVisible(false)
                    return;
                }
                if (id) {
                    setMyOrderList((prevItems: any) =>
                        prevItems.filter((item: any) => item.value !== productId)
                    );
                    let updateMyOrderList = myOrderList.filter(
                        (item: any) => item.value !== productId
                    );
                    const response = await ApiService.delete(`/ordered-product/${id}`, config());
                    const data = await response.json();
                    if (data?.status == 1) {
                        onAutoSubmit(updateMyOrderList, setFieldValue);
                        setAdditionalUpdates({
                            ...additionalUpdates,
                            updatedProducts: true,
                        });
                        setVisible(false)
                        toast.show(`${t("toast.ItemDeletedSuccessfully")}.`, {
                            type: 'sucess',
                            placement: "bottom",
                            duration: 2000,
                            animationType: "zoom-in",
                        });
                    } else if (data?.status === 0) {
                        toast.show(`${data?.message}`, {
                            type: 'info',
                            placement: "bottom",
                            duration: 2000,
                            animationType: "zoom-in",
                        });
                    }
                } else {
                    setMyOrderList((prevItems: any) =>
                        prevItems.filter((item: any) => item.value !== productId)
                    );
                    setAdditionalUpdates({ ...additionalUpdates, updatedProducts: null });
                    setVisible(false)
                    toast.show(`${t("toast.ItemDeletedSuccessfully")}.`, {
                        type: 'sucess',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                }
            } else {
                setMyOrderList((prevItems: any) =>
                    prevItems.filter((item: any) => item.value !== productId)
                );
                setAdditionalUpdates({ ...additionalUpdates, updatedProducts: null });
                setVisible(false)
                toast.show(`${t("toast.ItemDeletedSuccessfully")}.`, {
                    type: 'sucess',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
            }
        } catch (error) {
            toast.show(`${error}`, {
                type: 'danger',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
        }
    };

    const handleYasButton = (type: any,) => {
        switch (type) {
            case "delete item":
                handleDelete(productData, currentUserId);
                break;
            default:
                break;
        }
    };


    const handlePriceChange = (value: any, property: any) => {
        setFieldValue("productId", "");
        const newValue = value;
        if (value < 0) {
            setPriceError(`${t("toast.PleaseEnterValidPrice")}`);
        } else {
            setPriceError(null);
            setMyOrderList((prevItems: any) =>
                prevItems.map((item: any, index: any) =>
                    index === activeRow
                        ? {
                            ...item,
                            [property]: newValue,
                            priceBlobData: {
                                ...item?.priceBlobData,
                                total_price: newValue,
                            },
                        }
                        : item
                )
            );
        }
    };


    const handleInputChange = (value: any, property: any, key: any) => {
        // setFieldValue("status",{ label: "Awaiting approval", value: 0 });
        setFieldValue("productId", "");
        const newValue = value;
        const enteredValue = Number(value);
        const minimumQuantity = Number(key?.minimumQuantity);
        const steps = Number(key?.steps);
        const remainder = (enteredValue - minimumQuantity) % steps;
        if (
            key?.maximumQuantity != "" && key?.maximumQuantity != null &&
            (enteredValue > Number(key?.maximumQuantity) ||
                enteredValue < minimumQuantity)
        ) {
            key?.maximumQuantity != "" && key?.maximumQuantity != null ? setError(
                t("validation.quantityRangeWithMax", {
                    min: minimumQuantity,
                    max: key?.maximumQuantity,
                })
            ) : setError(
                t("validation.quantityRange", {
                    min: minimumQuantity,
                })
            );
        } else if (remainder !== 0) {
            t("validation.quantityMultiple", {
                steps,
            })
        } else {
            setError(null);
            setMyOrderList((prevItems: any) =>
                prevItems.map((item: any, index: any) =>
                    index === activeRow ? { ...item, [property]: newValue } : item,
                ),
            );
        }
    };

    const openModal = (key: any) => {
        setProductVisibleModal(true);
        setSelectedProductData(key);
    };

    const closeModal = () => {
        setProductVisibleModal(false);
        setSelectedProductData(null);
    };

    const isAnAssigedOrder =
        session?.userDetails?.userRole === 3 &&
        order?.salesPersonId === session?.user?.userId;

    const handlePfandChange = React.useCallback(
        (value: any, index: any) => {
            setFieldValue("productId", "");
            setFieldValue("status", {
                label: "Awaiting approval",
                value: 0,
            });
            const newValue = Number(value);
            if (isNaN(newValue) || newValue < 0) return;
            setMyOrderList((prevItems: any) =>
                prevItems.map((item: any, idx: any) =>
                    idx === index ? { ...item, pfand: newValue, cent: newValue > 0 ? 0 : 1 } : item
                )
            );
        },
        [setFieldValue, setMyOrderList]
    );

    return (
        <View>
            {showConfirmAlert?.status ? (
                <View>
                    <Dialog.Container visible={visible}>
                        <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
                            {/* <Icon name="close" size={24} color="#000" /> */}
                            <CrossIcon />
                        </TouchableOpacity>
                        <Dialog.Title>{t("adminMenu.orderSection.createOrderForm.Note")}!!</Dialog.Title>
                        <Dialog.Description>
                            {`${t("adminMenu.orderSection.createOrderForm.NoteTextFirst")} ${showConfirmAlert?.type}? ${t("adminMenu.orderSection.createOrderForm.NoteTextSecond")}`}
                        </Dialog.Description>
                        <Dialog.Button
                            label="OKAY"
                            onPress={() => handleYasButton(showConfirmAlert?.type)}
                        />

                    </Dialog.Container>
                </View>
            ) : null}

            <View style={{ marginTop: 20 }}>
                {uniqueProducts.length > 0 && uniqueProducts.map((key: any, i: any) => {
                    const isEditable =
                        order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 &&
                        session?.userDetails?.userRole !== 5;
                    return (<View key={i} style={[styles.productContainer, key?.salesPersonId ? { borderLeftWidth: 4, borderLeftColor: '#EAB308', borderColor: "#FEF08A" } : {}]}>
                        <View style={{ width: windowWidth * 0.2 }}>
                            <TouchableOpacity onPress={() => openModal(key)}>
                                <Image
                                    source={{
                                        uri: `${IMAGE_BASE_URL}/${key?.images?.find((image: any) => image?.primaryImage)?.imagePath || key?.images?.[0]?.imagePath || "images/default-pro.jpg"}`
                                    }} style={styles.productImage}
                                />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.productDetails}>
                            <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', width: windowWidth * 0.6 }}>
                                    <Text onPress={() => {
                                        navigation.navigate("CreateProductAdmin", { productId: key?.value })
                                    }} style={[styles.productName, { width: undefined, marginRight: 4, marginBottom: 0 }]}>{i + 1}. {key?.name}</Text>
                                    {key?.salesPersonId ? (
                                        <View style={{ backgroundColor: '#FEF08A', borderRadius: 12, paddingHorizontal: 6, paddingVertical: 1, marginBottom: 3 }}>
                                            <Text style={{ color: '#854D0E', fontSize: 10, fontWeight: '600' }}>Upsold</Text>
                                        </View>
                                    ) : null}
                                </View>
                                {order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 &&
                                    session?.userDetails?.userRole != 5 &&
                                    !paymentDetails?.[1] && !isPaidOrder && (
                                        <View>
                                            <TouchableOpacity onPress={() => {
                                                currentUserActionHandler(
                                                    key?.id,
                                                    "delete item",
                                                    key.value
                                                );
                                            }} style={[styles.deleteButton, { marginRight: 5 }]}>
                                                <Text style={styles.deleteIcon} >
                                                    <DeleteIcon />
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                            </View>
                            <View style={styles.priceDetails}>
                                <View style={styles.innerPriceDetail}>
                                    <View style={styles.columnUpper}>
                                        <Text style={styles.vatText}>{t("adminMenu.orderSection.createOrderForm.VAT")}- {Number(key?.vat || 0)}%</Text>
                                    </View>
                                    <View style={styles.columnUpper}>
                                        <Text style={styles.totalText}>{t("adminMenu.orderSection.createOrderForm.Total")} - €
                                            {formatEuropeNumbers(
                                                key?.price * key?.quantity +
                                                key?.price * ((key?.vat || 0) / 100) * key?.quantity
                                            )}</Text>
                                    </View>
                                </View>
                                <View style={styles.innerPriceDetail}>
                                    <View style={[styles.columnUpper]}>
                                        {/* <Text style={styles.vatText}>Pfand - {(key?.pfand !== undefined && key?.pfand !== null
                                            ? (key?.cent === 0 || key?.cent === '0')
                                            : (key?.cent === 0.25 || key?.cent === '0.25' || (Number(key?.cent) > 0 && key?.cent !== 1 && key?.cent !== '1'))) ? (
                                            `(${formatEuropeNumbers(key?.pfand !== undefined ? Number(key.pfand) : 0.25)}+${formatEuropeNumbers((key?.pfand !== undefined ? Number(key.pfand) : 0.25) * (key?.vatOnPfand !== undefined ? Number(key.vatOnPfand) : 19) / 100)})€x${key?.unitCount}`
                                        ) : 0}
                                        </Text> */}
                                        <Text style={styles.labelText}>
                                            Pfand -
                                        </Text>

                                        {showPfand && activePfandRow === i && isEditable && !isPaidOrder && !isAnAssigedOrder ? (
                                            <TextInput
                                                style={styles.inputBox}
                                                value={String(key?.pfand || 0)}
                                                keyboardType="numeric"
                                                onChangeText={(text) => handlePfandChange(text, i)}
                                                onBlur={() => {
                                                    setShowPfand(false);
                                                    setActivePfandRow(null);
                                                }}
                                            />
                                        ) : (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setShowPfand(true);
                                                    setActivePfandRow(i);
                                                }}
                                            >
                                                <Text style={styles.valueText}> {Number(key?.pfand || 0) > 0
                                                    ? `(${formatEuropeNumbers(Number(key.pfand))}+${formatEuropeNumbers(Number(key.pfand) * (key?.vatOnPfand !== undefined ? Number(key.vatOnPfand) : 19) / 100)})€x${key?.unitCount}`
                                                    : "€ 0,00"}</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                                <View style={styles.innerPriceDetail}>
                                    {/* Quantity Label */}
                                    <View style={styles.column}>
                                        <Text style={styles.labelText}>
                                            {t("adminMenu.orderSection.createOrderForm.Quantity")} - €
                                        </Text>

                                        {showQuantity && activeQuantityRow === i && !isPaidOrder &&
                                            order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 &&
                                            session?.userDetails?.userRole != 5 ? (
                                            <TextInput
                                                style={styles.inputBox}
                                                // value={key?.quantity}
                                                defaultValue={String(key?.quantity)}
                                                keyboardType="numeric"
                                                onChangeText={(text) => {
                                                    const enteredQuantity = Number(text);
                                                    const min = Number(key?.minimumQuantity);
                                                    const max = key?.maximumQuantity
                                                        ? Number(key?.maximumQuantity)
                                                        : undefined;

                                                    // Empty or non-number
                                                    if (!text || isNaN(enteredQuantity)) {
                                                        setError('Please enter a valid quantity');
                                                        return;
                                                    }

                                                    // Zero or negative
                                                    if (enteredQuantity <= 0) {
                                                        setError('Quantity must be greater than zero');
                                                        return;
                                                    }

                                                    // Below minimum
                                                    if (enteredQuantity < min) {
                                                        setError(`Minimum quantity is ${min}`);
                                                        return;
                                                    }

                                                    // Above maximum (only if max exists)
                                                    if (max !== undefined && enteredQuantity > max) {
                                                        setError(`Maximum quantity is ${max}`);
                                                        return;
                                                    }

                                                    // ✅ Valid input
                                                    setError(null);
                                                    handleInputChange(text, 'quantity', key);
                                                    setActiveRow(i);
                                                }}
                                                onBlur={() => {
                                                    setShowQuantity(false);
                                                    setActiveQuantityRow(null);
                                                    setActiveRow(null);
                                                    setError(null);
                                                }}
                                            />
                                        ) : (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setShowQuantity(true);
                                                    setActiveQuantityRow(i);
                                                    setActiveRow(i);
                                                }}
                                            >

                                                <Text style={styles.valueText}>{key?.quantity}</Text>
                                            </TouchableOpacity>
                                        )}

                                        {/* Error message for Quantity */}
                                        {error && activeQuantityRow === i ? (
                                            <Text style={styles.errorText}>{error}</Text>
                                        ) : null}
                                    </View>

                                    {/* Price Label */}
                                    <View style={styles.column}>
                                        <Text style={styles.labelText}>
                                            {t("adminMenu.orderSection.createOrderForm.Price")} - €
                                        </Text>

                                        {showPrice && activePriceRow === i && !isPaidOrder &&
                                            order?.userDetails?.userRoleDet?.[0]?.isAdmin !== 4 &&
                                            session?.userDetails?.userRole != 5 ? (
                                            <TextInput
                                                style={styles.inputBox}
                                                value={String(key?.price)}
                                                keyboardType="numeric"
                                                onChangeText={(text) => {
                                                    const enteredPrice = Number(text);
                                                    if (enteredPrice <= 0) {
                                                        setPriceError("Price cannot be negative nor Zero");
                                                    } else {
                                                        setPriceError(null); // Clear the error if input is valid
                                                        handlePriceChange(text, "price");
                                                    }
                                                    setActiveRow(i);
                                                }}
                                                onBlur={() => {
                                                    setShowPrice(false);
                                                    setActivePriceRow(null);
                                                    setActiveRow(null);
                                                }}
                                            />
                                        ) : (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setShowPrice(true);
                                                    setActivePriceRow(i);
                                                    setActiveRow(i);
                                                }}
                                            >
                                                <Text style={styles.valueText}>{formatEuropeNumbers(key?.price)}</Text>
                                                {
                                                    parseToNumber(key?.price) <= 0 && setPriceError("Price cannot be negative nor Zero")
                                                }
                                            </TouchableOpacity>
                                        )}

                                        {/* Error message for Price */}
                                        {priceError && activePriceRow === i ? (
                                            <Text style={styles.errorText}>{priceError}</Text>
                                        ) : null}
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>)
                })}
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={productVisibleModal}
                onRequestClose={closeModal}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                            <CrossIcon />
                        </TouchableOpacity>
                        <FastImage
                            source={{ uri: `${IMAGE_BASE_URL}/${selectedProductData?.images?.find((image: any) => image?.primaryImage)?.imagePath || selectedProductData?.images?.[0]?.imagePath || "images/default-pro.jpg"}` }}
                            style={styles.productImageModal}
                            resizeMode="contain"
                        />
                    </View>
                </View>
            </Modal>
        </View>
    )
}

export default React.memo(ProductOrderTable)
