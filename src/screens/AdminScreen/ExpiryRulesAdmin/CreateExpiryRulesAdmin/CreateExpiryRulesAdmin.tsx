import { useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Formik } from "formik";
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, HelperText, PaperProvider, TextInput } from 'react-native-paper';
import { useToast } from 'react-native-toast-notifications';
import Icon from 'react-native-vector-icons/MaterialIcons';
const MaterialIcon = Icon as any;
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from "yup";
import styles from '.';
import Header from '../../../../components/AppHeader/Header';
import ToggleSwitch from '../../../../components/ToggleSwitch/ToggleSwitch';
import { windowWidth } from '../../../../constants/common.constants';
import { createExpiryRule, getExpiryRuleInfo, getExpiryRulesList, resetExpiryRules } from '../../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../../redux/store';
import { COLOURS } from '../../../../Util/Color';

const CreateExpiryRulesAdmin = ({ route }: any) => {
    const { expiryRuleId, randomValue } = route.params || {};
    // const insets = useSafeAreaInsets();
    const navigation = useNavigation<DrawerNavigationProp<any>>();
    const { netConnection, session } = useSelector((state: RootState) => state?.auth);
    const expiryRules = useSelector((state: RootState) => state.product.expiryRules);
    const dispatch: AppDispatch = useDispatch();
    const expiryRuleInfo: any = expiryRuleId
        ? useSelector((state: RootState) => state.product.expiryRuleInfo)
        : null;
    const [initialValues, setInitialValues] = useState({
        ruleName: "",
        status: false,
        daysLeft: 0,
        deductionPercentage: 0,
    });
    const toast = useToast();
    const isTablet = windowWidth >= 600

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
            dispatch(getExpiryRulesList({ config }));
        }
    }, [session]);

    useEffect(() => {
        if (expiryRuleInfo) {
            setInitialValues({
                ruleName: expiryRuleInfo?.ruleName,
                status: expiryRuleInfo?.status,
                daysLeft: expiryRuleInfo?.daysLeft,
                deductionPercentage: expiryRuleInfo?.deductionPercentage,
            });
        }
        return () => { };
    }, [expiryRuleInfo?.id, expiryRuleInfo?.status]);

    useEffect(() => {
        if (
            session &&
            session?.user?.status === "authenticated" &&
            session?.user?.accessToken &&
            expiryRuleId
        ) {
            const config = {
                accessToken: session?.user?.accessToken,
            };
            dispatch(getExpiryRuleInfo({ ruleId: expiryRuleId, config }));
        }

        return () => { };
    }, [expiryRuleId, session, randomValue]);

    const handleSubmit = async (formValues: any, resetForm: any) => {
        // Check if there is an existing rule for the same range
        if (expiryRuleId) {
            formValues = {
                ...formValues,
                id: expiryRuleId,
            };
        }
        const overlappingRule = expiryRules.find((rule: any) => {
            // Check if the daysLeft falls within the range of any existing rule
            const isDaysLeftInRange =
                formValues.daysLeft >= rule.daysLeft &&
                formValues.daysLeft <= rule.deductionPercentage;

            // Also check if the deductionPercentage is within the range of any existing rule
            const isDeductionPercentageInRange =
                formValues.deductionPercentage >= rule.daysLeft &&
                formValues.deductionPercentage <= rule.deductionPercentage;

            // Return true if there's any overlap, checking specifically for daysLeft
            return isDaysLeftInRange || isDeductionPercentageInRange;
        });

        // Validate for duplicate daysLeft
        const isDaysLeftDuplicate = expiryRules.some(
            (rule: any) => rule.daysLeft === formValues.daysLeft,
        );

        if (isDaysLeftDuplicate && !expiryRuleId) {
            toast.show(`A rule already exists for ${formValues.daysLeft} days. Please remove the existing rule first.`, {
                type: "success",
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
                successColor: "green"
            });
            return;
        }
        // Additional validation for invalid input
        if (
            Number(formValues.daysLeft) <= 0 ||
            Number(formValues.deductionPercentage <= 0)
        ) {
            toast.show("Days Left and Deduction Percentage must be greater than zero.", {
                type: "success",
                placement: "bottom",
                duration: 2000,
                animationType: "zoom-in",
                successColor: "green"
            });
            return;
        }

        try {
            const config = {
                accessToken: session?.user?.accessToken,
            };
            dispatch(createExpiryRule({ formValues, config, ruleId: expiryRuleId }))
                .unwrap()
                .then((res) => {
                    if (res?.status === 1) {
                        toast.show(`${res?.message}` || "Create a new expiry rule successfully", {
                            type: "success",
                            placement: "bottom",
                            duration: 2000,
                            animationType: "zoom-in",
                            successColor: "green"
                        });
                        navigation.navigate("ExpiryRulesAdmin")
                        dispatch(getExpiryRulesList({ config }))
                            .unwrap()
                            .then((res) => {
                                if (!expiryRuleId) {
                                    resetForm();
                                    dispatch(resetExpiryRules([]))
                                }
                            })
                            .catch((error) =>
                                toast.show(`${error?.message}` || `Something went wrong with the notifications.`, {
                                    type: "success",
                                    placement: "bottom",
                                    duration: 2000,
                                    animationType: "zoom-in",
                                    successColor: "green"
                                })
                            );
                    }
                })
                .catch((error) =>
                    toast.show(`${error?.message}` || `Something went wrong with the notifications.`, {
                        type: "success",
                        placement: "bottom",
                        duration: 2000,
                        animationType: "zoom-in",
                        successColor: "green"
                    })
                );
        } catch (error: any) {
        } finally {
        }
    };

    const validationSchema = Yup.object().shape({
        ruleName: Yup.string().required(`This Field is Required`),
        daysLeft: Yup.number()
            .typeError('Must be a number')
            .required('Required')
            .moreThan(0, 'Must be greater than 0'),
        deductionPercentage: Yup.number()
            .typeError('Must be a number')
            .required('Required')
            .min(0, 'Must be at least 0')
            .max(100, 'Must be at most 100'),
    });

    return (
        <View style={[styles.container]}>
            <Header title="Expiry Rule" onScreenChange={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

                {/* Create Rule Section */}
                <View style={[styles.card, styles.shadowElevated]}>
                    <Text style={styles.sectionTitle}>{expiryRuleId ? "Edit Expiry Rule" : "Create Expiry Rule"}</Text>
                    <PaperProvider theme={{ colors: { primary: '#223794', outline: '#E2E8F0', background: '#FFFFFF' } }}>
                        <Formik
                            key={JSON.stringify(initialValues)}
                            initialValues={initialValues}
                            validationSchema={validationSchema}
                            onSubmit={async (
                                values,
                                { setSubmitting, resetForm, setFieldValue },
                            ) => {
                                await handleSubmit(values, resetForm);
                                setSubmitting(false);
                            }}
                        >
                            {({ setFieldValue, values, errors, handleChange, handleBlur, touched, handleSubmit, isSubmitting }) => {
                                return (
                                    <>
                                        <View style={{ backgroundColor: "transparent" }}>

                                            <Text style={styles.label}>Expiry Rule Name</Text>
                                            <TextInput
                                                label=""
                                                mode="outlined"
                                                onChangeText={handleChange("ruleName")}
                                                onBlur={handleBlur("ruleName")}
                                                value={values.ruleName}
                                                //@ts-ignore
                                                error={touched.ruleName && errors.ruleName}
                                                style={styles.input}
                                                placeholder="Enter expiry rule name"
                                                placeholderTextColor={"#94A3B8"}
                                                textColor="#1E293B"
                                                disabled={expiryRuleId ? true : false}
                                                outlineColor="#E2E8F0"
                                                activeOutlineColor="#223794"
                                            />
                                            {touched.ruleName && errors.ruleName && (
                                                <HelperText
                                                    type="error"
                                                    visible={touched.ruleName && !!errors.ruleName}
                                                    style={{ marginTop: 2, color: "#EF4444" }}
                                                >
                                                    {touched.ruleName && typeof errors.ruleName === "string" && errors.ruleName}
                                                </HelperText>
                                            )}

                                            <Text style={styles.label}>No Of Days Left</Text>
                                            <TextInput
                                                label=""
                                                mode="outlined"
                                                onChangeText={handleChange("daysLeft")}
                                                onBlur={handleBlur("daysLeft")}
                                                value={values.daysLeft?.toString()}
                                                //@ts-ignore
                                                error={touched.daysLeft && errors.daysLeft}
                                                style={styles.input}
                                                placeholder="Number of days left"
                                                placeholderTextColor={"#94A3B8"}
                                                textColor="#1E293B"
                                                keyboardType="phone-pad"
                                                disabled={expiryRuleId ? true : false}
                                                outlineColor="#E2E8F0"
                                                activeOutlineColor="#223794"
                                            />
                                            {touched.daysLeft && errors.daysLeft && (
                                                <HelperText
                                                    type="error"
                                                    visible={touched.daysLeft && !!errors.daysLeft}
                                                    style={{ marginTop: 2, color: "#EF4444" }}
                                                >
                                                    {touched.daysLeft && typeof errors.daysLeft === "string" && errors.daysLeft}
                                                </HelperText>
                                            )}

                                            <Text style={styles.label}>Percentage Deduction %</Text>
                                            <TextInput
                                                label=""
                                                mode="outlined"
                                                onChangeText={handleChange("deductionPercentage")}
                                                onBlur={handleBlur("deductionPercentage")}
                                                value={values.deductionPercentage?.toString()}
                                                //@ts-ignore
                                                error={touched.deductionPercentage && errors.deductionPercentage}
                                                style={styles.input}
                                                placeholder="Percentage deduction amount"
                                                placeholderTextColor={"#94A3B8"}
                                                textColor="#1E293B"
                                                keyboardType="phone-pad"
                                                disabled={expiryRuleId ? true : false}
                                                outlineColor="#E2E8F0"
                                                activeOutlineColor="#223794"
                                            />
                                            {touched.deductionPercentage && errors.deductionPercentage && (
                                                <HelperText
                                                    type="error"
                                                    visible={touched.deductionPercentage && !!errors.deductionPercentage}
                                                    style={{ marginTop: 2, color: "#EF4444" }}
                                                >
                                                    {touched.deductionPercentage && typeof errors.deductionPercentage === "string" && errors.deductionPercentage}
                                                </HelperText>
                                            )}

                                        </View>

                                        <View style={styles.toggleContainer}>
                                            <ToggleSwitch
                                                label={"Rule Status:"}
                                                value={Number(values.status) ? true : false}
                                                onValueChange={() => {
                                                    Alert.alert(
                                                        "Confirm Action",
                                                        `Are you sure you want to ${Number(values.status) ? "Disable" : "Enable"}?`,
                                                        [
                                                            {
                                                                text: "Cancel",
                                                                style: "cancel",
                                                            },
                                                            {
                                                                text: "Yes",
                                                                onPress: () => {
                                                                    setFieldValue("status", !Number(values.status))
                                                                },
                                                            },
                                                        ],
                                                        { cancelable: true }
                                                    );
                                                }}
                                            />
                                            <Text style={[styles.toggleStatus, { color: Number(values.status) === 1 ? '#10B981' : '#EF4444' }]}>
                                                {Number(values.status) === 1 ? 'Enable' : 'Disable'}
                                            </Text>
                                        </View>

                                        <View style={styles.buttonContainer}>
                                            <TouchableOpacity
                                                style={[styles.button, styles.cancelButton]}
                                                onPress={() => {
                                                    navigation.goBack()
                                                }}
                                            >
                                                <Text style={[styles.buttonText, { color: '#223794' }]}>Cancel</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                onPress={() => handleSubmit()}
                                                disabled={isSubmitting}
                                                style={[
                                                    styles.button,
                                                    styles.createButton,
                                                    { backgroundColor: isSubmitting ? '#1D2D7B' : '#223794' }
                                                ]}
                                            >
                                                {isSubmitting ? (
                                                    <View style={styles.loginButton}>
                                                        <ActivityIndicator size="small" color="#fff" />
                                                        <Text style={styles.loginText}>{expiryRuleId ? "Updating" : "Creating"}...</Text>
                                                    </View>
                                                ) : (
                                                    <Text style={[styles.buttonText, { color: '#fff' }]}>
                                                        {expiryRuleId ? "Update Rule" : "Create Rule"}
                                                    </Text>
                                                )}
                                            </TouchableOpacity>

                                        </View>
                                    </>
                                )
                             }}
                        </Formik>
                    </PaperProvider>
                </View>

                {/* Existing Rules Section */}
                <View style={[styles.card, styles.shadowElevated]}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Expiry Ruleset</Text>
                        <MaterialIcon name="info-outline" size={20} color={'#223794'} />
                    </View>

                    <Text style={styles.note}>
                        Kindly be aware that adding new expiry rules within the specified range is restricted when an existing rule already exists in the database.
                    </Text>

                    <View style={styles.tableHeader}>
                        <Text style={[styles.tableHeaderText, { flex: 0.5 }]}>#</Text>
                        <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>No Of Days Remaining For Expiry</Text>
                        <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>Deduction percentage</Text>
                    </View>

                    {[...expiryRules]
                        ?.sort((a: any, b: any) => parseInt(a?.daysLeft) - parseInt(b?.daysLeft)).map((rule: any, index: number) => (
                            <View key={rule.id} style={[styles.tableRow, { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }]}>
                                <Text style={[styles.tableCell, { flex: 0.5, fontWeight: '700', color: '#64748B' }]}>{rule.id < 10 ? `0${rule.id}` : rule.id}</Text>
                                <Text style={[styles.tableCell, { flex: 1.5 }]}>{rule.daysLeft} Days</Text>
                                <Text style={[styles.tableCell, { flex: 1.5, fontWeight: '700', color: '#223794' }]}>{rule.deductionPercentage}%</Text>
                            </View>
                        ))}
                </View>
            </ScrollView>
        </View>
    );
};

export default CreateExpiryRulesAdmin;