import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    Modal,
    ActivityIndicator,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import Svg, { Circle, Path } from "react-native-svg";
import ApiService from "../../../../services/ApiService";
import { useTranslation } from "react-i18next";

// Component Import
import DownloadInvoiceButton from "./downloadInvoiceButton";
import { AppDispatch, RootState } from "../../../../redux/store";
import { checkLexOfficeUserExists, getUsersDetails } from "../../../../redux/slices/userSlice/userSlice";
import { createLexOfficeInvoice, getOrderInfo } from "../../../../redux/slices/order/orderSlice";
import { useToast } from "react-native-toast-notifications";
import ConfirmDialogPopup from "../../../../components/ConfirmDialogPopup/ConfirmDialogPopup";

const CreateLexOfficeInvoice = ({
    orderId,
    invoiceUuid,
    customerLexId,
    lexDocumentId,
    userId,
    session, // Passed from parent or session
}: any) => {
    const { t } = useTranslation();
    const dispatch: AppDispatch = useDispatch();
    const navigation = useNavigation();
    const user = useSelector((state: RootState) => state?.user?.user);

    const [isLoading, setIsLoading] = useState(false);
    const [showButton, setShowButton] = useState(!!invoiceUuid);
    const [show, setShowMe] = useState(false);
    const toast = useToast();
    // Dialog States
    const [showConfirmAlert, setShowConfirmAlert] = useState<any>({ status: false, type: null });
    const [userExistenceCheck, setUserExistenceCheck] = useState<any>({ status: false, type: null });
    const [userLexOfficeId, setUserLexOfficeId] = useState("");

    const config = { accessToken: session?.user?.accessToken };

    // Sync initial button state
    useEffect(() => {
        if (invoiceUuid) setShowButton(true);
    }, [invoiceUuid]);

    // Initial Data Fetch
    useEffect(() => {
        if (session?.user?.accessToken && userId) {
            dispatch(getUsersDetails({ config, userId }));
        }
    }, [userId, session?.user?.accessToken, dispatch]);

    const handleYasButton = async (type: any) => {
        setIsLoading(true);
        setShowConfirmAlert({ status: false, type: null });

        try {
            const res = await dispatch(createLexOfficeInvoice({ orderId, config })).unwrap();
            if (res.status === 1) {
                if (type == "create LexOffice Invoice") {
                    toast.show("Lex Office User is created successfully and Invoice is assigned to them.", {
                        type: 'success',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                } else {
                    toast.show(`${res.message || "Lex Office Invoice successfully created"}`, {
                        type: 'success',
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                    });
                }


                setShowButton(true);
                // In RN, we manually re-fetch data instead of router.refresh()
                dispatch(getOrderInfo({ config, orderId }));
            } else {
                setShowMe(false);
                toast.show(`${res.message}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
            }
        } catch (error: any) {
            toast.show(`${error.message}`, {
                type: 'info',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
            setShowMe(false);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClick = async () => {
        if (!userId) {
            Alert.alert("Error", "User data not loaded yet.");
            return;
        }

        setIsLoading(true);
        const lexOfficeId = user?.lexCustomerNumber || customerLexId;

        if (!lexOfficeId || lexOfficeId === "" || lexOfficeId === "undefined") {
            setUserExistenceCheck({ status: true, type: null });
            setIsLoading(false);
            return;
        }

        try {
            const checkResult = await dispatch(
                checkLexOfficeUserExists({ contactId: lexOfficeId, config })
            ).unwrap();

            if (checkResult?.exists) {
                setShowConfirmAlert({ status: true, type: "create LexOffice Invoice" });
            } else {
                toast.show(`${checkResult.message}`, {
                    type: 'info',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                setUserExistenceCheck({ status: true, type: null });
            }
        } catch (error: any) {
            toast.show(`${error.message}`, {
                type: 'info',
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateUserLexOffice = async () => {
        if (!userLexOfficeId || userLexOfficeId.trim() === "") {
            Alert.alert("Warning", "Please enter a Customer Number");
            return;
        }

        setIsLoading(true);
        try {
            const checkResult = await dispatch(
                checkLexOfficeUserExists({ contactId: userLexOfficeId, config })
            ).unwrap();

            if (!checkResult?.exists) {
                Alert.alert("Not Found", "LexOffice customer not found. Please check the number.");
                setIsLoading(false);
                return;
            }
            const formValues = {
                firstName: user?.firstName || "",
                lastName: user?.lastName || "",
                email: user?.email || "",
                phoneNumber: user?.phoneNumber || "",
                companyName: user?.companyName || "",
                lexCustomerNumber: userLexOfficeId,
                documentVerified: user?.documentVerified || false,
                businessInfo: user?.businessInfo || "",
                status: user?.status || 1,
                roleId: user?.userRoleDet?.[0]?.id || null,
                password: user?.password || "",
            };

            const response = await ApiService.put(`/user/${userId}`, formValues, config);
            const data = await response.json();

            if (data?.status === 1) {
                toast.show(`${data.message}`, {
                    type: 'success',
                    placement: "bottom",
                    duration: 2000,
                    animationType: "zoom-in",
                });
                setUserLexOfficeId("");
                setUserExistenceCheck({ status: false, type: null });
                dispatch(getUsersDetails({ config, userId }));
                setShowConfirmAlert({ status: true, type: "create LexOffice Invoice" });
            } else {
                Alert.alert("Error", data?.error?.message || "Failed to update user");
            }
        } catch (error) {
            Alert.alert("Error", "Network request failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View>
            {/* 1. Main Action Button */}
            {showButton ? (
                <DownloadInvoiceButton
                    invoiceId={invoiceUuid}
                    lexUserId={customerLexId}
                    session={session}
                    documentLexId={lexDocumentId}
                />
            ) : (
                <TouchableOpacity
                    style={[styles.primaryBtn, isLoading && styles.disabledBtn]}
                    onPress={handleClick}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <ActivityIndicator color="#fff" />
                            <Text style={styles.btnText}>Creating....</Text>
                        </>
                    ) : (
                        <>
                            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                                <Path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                            </Svg>
                            <Text style={styles.btnText}>Create Invoice</Text>
                        </>
                    )}
                </TouchableOpacity>
            )}

            {/* 2. Confirm Alert Modal */}
            <ConfirmDialogPopup
                visible={showConfirmAlert.status}
                title={t("confirmAfter.Confirm") || "Confirm Action"}
                message={`Are you sure you want to ${showConfirmAlert.type}? Once confirmed, this action cannot be undone, and the order will be finalized.`}
                onConfirm={() => handleYasButton(showConfirmAlert?.type)}
                onCancel={() => setShowConfirmAlert({ status: false, type: null })}
                confirmText="Yes, Proceed"
                cancelText="Cancel"
                iconType="warning"
            />

            {/* 3. User Existence Check Modal (Form) */}
            <Modal visible={userExistenceCheck.status} transparent animationType="slide">
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={styles.modalOverlay}
                >
                    <View style={styles.formBox}>
                        <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
                            <Svg width={50} height={50} viewBox="0 0 24 24" fill="none">
                                <Circle cx="12" cy="12" r="10" stroke="#1f3790" strokeWidth={1.8} />
                                <Path d="M12 16v-4M12 8h.01" stroke="#1f3790" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                            </Svg>
                            <Text style={styles.formTitle}>LexOffice User Required</Text>
                            <Text style={styles.formSubtitle}>
                                The customer does not have a LexOffice user associated. Please provide an existing ID or create a new one.
                            </Text>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>LexOffice Customer Number</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    value={userLexOfficeId}
                                    onChangeText={setUserLexOfficeId}
                                    placeholder="Enter number..."
                                />
                            </View>

                            <View style={styles.formActions}>
                                {userLexOfficeId.trim().length > 0 && (
                                    <TouchableOpacity
                                        style={styles.verifyBtn}
                                        onPress={handleUpdateUserLexOffice}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify & Use</Text>}
                                    </TouchableOpacity>
                                )}

                                <TouchableOpacity
                                    style={styles.createBtn}
                                    onPress={() => {
                                        setUserExistenceCheck({ status: false });
                                        setShowConfirmAlert({ status: true, type: "create LexOffice Invoice" });
                                    }}
                                >
                                    <Text style={styles.btnText}>Create New LexOffice User</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.cancelBtn}
                                    onPress={() => setUserExistenceCheck({ status: false })}
                                >
                                    <Text style={styles.cancelBtnText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    // container: { width: '100%' },
    primaryBtn: {
        backgroundColor: "#1f3790",
        paddingVertical: 8,
        paddingHorizontal: 14,
        height: 38,
        borderRadius: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        marginRight: 10,
    },
    disabledBtn: { opacity: 0.6 },
    btnText: { color: "#fff", fontWeight: "600", fontSize: 13, fontFamily: "SF Pro Text" },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        justifyContent: "center",
        padding: 20,
    },
    alertBox: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
    },
    modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
    modalBody: { textAlign: "center", color: "#666", marginBottom: 20 },
    modalFooter: { flexDirection: "row", gap: 20, alignItems: "center" },
    cancelLink: { padding: 10 },
    confirmBtn: { backgroundColor: "#1f3790", padding: 12, borderRadius: 8 },
    confirmBtnText: { color: "#fff", fontWeight: "bold" },
    formBox: {
        backgroundColor: "#fff",
        borderRadius: 24,
        padding: 24,
        maxHeight: '85%',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 8,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#1E293B",
        marginTop: 16,
        textAlign: 'center',
        fontFamily: 'SF Pro Text',
    },
    formSubtitle: {
        textAlign: "center",
        color: "#64748B",
        marginVertical: 14,
        fontSize: 14,
        lineHeight: 20,
        fontFamily: 'SF Pro Text',
    },
    inputGroup: { width: '100%', marginBottom: 20 },
    label: { fontWeight: "700", marginBottom: 8, color: "#334155", fontSize: 13 },
    input: {
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        width: '100%',
        color: '#0F172A',
        fontSize: 14,
    },
    formActions: { width: '100%', gap: 12 },
    verifyBtn: {
        backgroundColor: "#1f3790",
        height: 48,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    createBtn: {
        backgroundColor: "#10B981",
        height: 48,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    cancelBtn: {
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
    },
    cancelBtnText: {
        color: "#64748B",
        fontWeight: '700',
        fontSize: 14,
    },
});

export default CreateLexOfficeInvoice;
