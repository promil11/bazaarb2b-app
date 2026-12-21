import { useFocusEffect, useNavigation } from '@react-navigation/core';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Formik } from "formik";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, HelperText, PaperProvider, TextInput } from 'react-native-paper';
import Svg, { Circle, Path } from 'react-native-svg';
import { useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from "yup";
import styles from '.';
import CollapsibleHeaderOverlay from '../../../../components/AppHeader/CollapsibleHeaderOverlay';
import Header from '../../../../components/AppHeader/Header';
import ConfirmDialogPopup from '../../../../components/ConfirmDialogPopup/ConfirmDialogPopup';
import ToggleSwitch from '../../../../components/ToggleSwitch/ToggleSwitch';
import { createExpiryRule, getExpiryRuleInfo, getExpiryRulesList, resetExpiryRules } from '../../../../redux/slices/productSlice/productSlice';
import { AppDispatch, RootState } from '../../../../redux/store';
import { useCollapsibleHeader } from '../../../../Util/useCollapsibleHeader';
import { useScrollViewScrollToTopOnFocus } from '../../../../Util/Utilities';

const CreateExpiryRulesAdmin = ({ route }: any) => {
  const { expiryRuleId, randomValue } = route.params || {};
  const { t } = useTranslation();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { session } = useSelector((state: RootState) => state?.auth);
  const expiryRules = useSelector((state: RootState) => state.product.expiryRules);
  const expiryRuleInfoFromStore = useSelector((state: RootState) => state.product.expiryRuleInfo);
  const expiryRuleInfo: any = expiryRuleId ? expiryRuleInfoFromStore : null;
  const dispatch: AppDispatch = useDispatch();
  const scrollViewRef = useScrollViewScrollToTopOnFocus();
  const [statusConfirmVisible, setStatusConfirmVisible] = useState(false);
  const pendingStatusToggleRef = useRef<(() => void) | null>(null);

  const [initialValues, setInitialValues] = useState({
    ruleName: "",
    status: false,
    daysLeft: 0,
    deductionPercentage: 0,
  });
  const toast = useToast();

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
  }, [session, dispatch]);

  useEffect(() => {
    if (expiryRuleInfo) {
      setInitialValues({
        ruleName: expiryRuleInfo?.ruleName,
        status: expiryRuleInfo?.status,
        daysLeft: expiryRuleInfo?.daysLeft,
        deductionPercentage: expiryRuleInfo?.deductionPercentage,
      });
    }
    return () => {};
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

    return () => {};
  }, [expiryRuleId, session, randomValue, dispatch]);

  const handleSubmit = async (formValues: any, resetForm: any) => {
    if (expiryRuleId) {
      formValues = {
        ...formValues,
        id: expiryRuleId,
      };
    }

    const isDaysLeftDuplicate = (Array.isArray(expiryRules) ? expiryRules : []).some(
      (rule: any) => rule.daysLeft === formValues.daysLeft,
    );

    if (isDaysLeftDuplicate && !expiryRuleId) {
      toast.show(`A rule already exists for ${formValues.daysLeft} days. Please remove the existing rule first.`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
      return;
    }

    if (
      Number(formValues.daysLeft) <= 0 ||
      Number(formValues.deductionPercentage) <= 0
    ) {
      toast.show("Days Left and Deduction Percentage must be greater than zero.", {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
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
              successColor: "green",
            });
            navigation.navigate("ExpiryRulesAdmin");
            dispatch(getExpiryRulesList({ config }))
              .unwrap()
              .then(() => {
                if (!expiryRuleId) {
                  resetForm();
                  dispatch(resetExpiryRules([]));
                }
              })
              .catch((error) =>
                toast.show(`${error?.message}` || `Something went wrong with the notifications.`, {
                  type: "danger",
                  placement: "bottom",
                  duration: 2000,
                  animationType: "zoom-in",
                }),
              );
          }
        })
        .catch((error) =>
          toast.show(`${error?.message}` || `Something went wrong with the notifications.`, {
            type: "danger",
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          }),
        );
    } catch {}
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

  const sortedRules = [...(Array.isArray(expiryRules) ? expiryRules : [])]?.sort(
    (a: any, b: any) => parseInt(a?.daysLeft) - parseInt(b?.daysLeft),
  );

  return (
    <View style={styles.container}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <Header
          title={expiryRuleId ? "Edit Expiry Rule" : "Create Expiry Rule"}
          onScreenChange={() => navigation.goBack()}
        />
      </CollapsibleHeaderOverlay>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        enabled={Platform.OS === "ios"}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollViewRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContainer,
            { paddingTop: headerHeight + 14 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.contentWrapper, { opacity: formAnim }]}>
            {/* Create / Edit Rule Card */}
            <View style={styles.formCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionIconBadge}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                    <Circle cx="12" cy="12" r="9" stroke="#223794" strokeWidth={2} />
                    <Path d="M12 7v5l3 2" stroke="#223794" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>
                    {expiryRuleId ? "Edit Expiry Rule" : "Create Expiry Rule"}
                  </Text>
                  <Text style={styles.sectionSubtitle}>
                    Configure automatic discount percentage before expiry
                  </Text>
                </View>
              </View>

              <PaperProvider theme={{ colors: { primary: '#223794', outline: '#CBD5E1', background: '#FFFFFF' } }}>
                <Formik
                  key={JSON.stringify(initialValues)}
                  initialValues={initialValues}
                  validationSchema={validationSchema}
                  onSubmit={async (values, { setSubmitting, resetForm }) => {
                    await handleSubmit(values, resetForm);
                    setSubmitting(false);
                  }}
                >
                  {({ setFieldValue, values, errors, handleChange, handleBlur, touched, handleSubmit, isSubmitting }) => {
                    const isEnabled = Number(values.status) === 1 || values.status === true;
                    return (
                      <>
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
                          placeholderTextColor="#94A3B8"
                          textColor="#0F172A"
                          disabled={expiryRuleId ? true : false}
                          outlineColor="#CBD5E1"
                          activeOutlineColor="#223794"
                        />
                        {touched.ruleName && errors.ruleName && (
                          <HelperText
                            type="error"
                            visible={touched.ruleName && !!errors.ruleName}
                            style={styles.helperError}
                          >
                            {touched.ruleName && typeof errors.ruleName === "string" && errors.ruleName}
                          </HelperText>
                        )}

                        <View style={styles.twoColRow}>
                          <View style={styles.twoColItem}>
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
                              placeholder="e.g. 30"
                              placeholderTextColor="#94A3B8"
                              textColor="#0F172A"
                              keyboardType="phone-pad"
                              disabled={expiryRuleId ? true : false}
                              outlineColor="#CBD5E1"
                              activeOutlineColor="#223794"
                              right={<TextInput.Affix text="Days" textStyle={{ color: '#64748B', fontSize: 12, fontWeight: '700' }} />}
                            />
                            {touched.daysLeft && errors.daysLeft && (
                              <HelperText
                                type="error"
                                visible={touched.daysLeft && !!errors.daysLeft}
                                style={styles.helperError}
                              >
                                {touched.daysLeft && typeof errors.daysLeft === "string" && errors.daysLeft}
                              </HelperText>
                            )}
                          </View>

                          <View style={styles.twoColItem}>
                            <Text style={styles.label}>Percentage Deduction</Text>
                            <TextInput
                              label=""
                              mode="outlined"
                              onChangeText={handleChange("deductionPercentage")}
                              onBlur={handleBlur("deductionPercentage")}
                              value={values.deductionPercentage?.toString()}
                              //@ts-ignore
                              error={touched.deductionPercentage && errors.deductionPercentage}
                              style={styles.input}
                              placeholder="e.g. 15"
                              placeholderTextColor="#94A3B8"
                              textColor="#0F172A"
                              keyboardType="phone-pad"
                              disabled={expiryRuleId ? true : false}
                              outlineColor="#CBD5E1"
                              activeOutlineColor="#223794"
                              right={<TextInput.Affix text="%" textStyle={{ color: '#64748B', fontSize: 13, fontWeight: '700' }} />}
                            />
                            {touched.deductionPercentage && errors.deductionPercentage && (
                              <HelperText
                                type="error"
                                visible={touched.deductionPercentage && !!errors.deductionPercentage}
                                style={styles.helperError}
                              >
                                {touched.deductionPercentage && typeof errors.deductionPercentage === "string" && errors.deductionPercentage}
                              </HelperText>
                            )}
                          </View>
                        </View>

                        <View style={styles.toggleContainer}>
                          <ToggleSwitch
                            label={"Rule Status:"}
                            value={isEnabled}
                            onValueChange={() => {
                              pendingStatusToggleRef.current = () => {
                                setFieldValue("status", !Number(values.status));
                              };
                              setStatusConfirmVisible(true);
                            }}
                          />
                          <View
                            style={[
                              styles.statusBadgePill,
                              { backgroundColor: isEnabled ? '#DCFCE7' : '#FEE2E2' },
                            ]}
                          >
                            <View
                              style={[
                                styles.statusBadgeDot,
                                { backgroundColor: isEnabled ? '#16A34A' : '#EF4444' },
                              ]}
                            />
                            <Text style={[styles.toggleStatus, { color: isEnabled ? '#15803D' : '#DC2626' }]}>
                              {isEnabled ? 'Enable' : 'Disable'}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.buttonContainer}>
                          <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.8}
                          >
                            <Text style={[styles.buttonText, { color: '#334155' }]}>Cancel</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => handleSubmit()}
                            disabled={isSubmitting}
                            activeOpacity={0.85}
                            style={[
                              styles.button,
                              styles.createButton,
                              { opacity: isSubmitting ? 0.75 : 1 },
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

                        <ConfirmDialogPopup
                          visible={statusConfirmVisible}
                          title={t("confirmAfter.Confirm") || "Confirm Action"}
                          message={`Are you sure you want to ${isEnabled ? "Disable" : "Enable"}?`}
                          onConfirm={() => {
                            pendingStatusToggleRef.current?.();
                            pendingStatusToggleRef.current = null;
                            setStatusConfirmVisible(false);
                          }}
                          onCancel={() => {
                            pendingStatusToggleRef.current = null;
                            setStatusConfirmVisible(false);
                          }}
                          confirmText={t("confirmAfter.Yes") || "Yes"}
                          cancelText={t("confirmAfter.No") || "Cancel"}
                          iconType="warning"
                        />
                      </>
                    );
                  }}
                </Formik>
              </PaperProvider>
            </View>

            {/* Existing Ruleset Card */}
            <View style={styles.formCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionIconBadge}>
                  <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
                    <Path d="M4 6h16M4 12h16M4 18h10" stroke="#223794" strokeWidth={2} strokeLinecap="round" />
                  </Svg>
                </View>
                <Text style={[styles.sectionTitle, { flex: 1 }]}>Expiry Ruleset</Text>
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>{sortedRules.length}</Text>
                </View>
              </View>

              <View style={styles.noteBox}>
                <View style={styles.noteIconWrap}>
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                    <Circle cx="12" cy="12" r="10" stroke="#1D4ED8" strokeWidth={2} />
                    <Path d="M12 16v-4M12 8h.01" stroke="#1D4ED8" strokeWidth={2.2} strokeLinecap="round" />
                  </Svg>
                </View>
                <Text style={styles.noteText}>
                  Kindly be aware that adding new expiry rules within the specified range is restricted when an existing rule already exists in the database.
                </Text>
              </View>

              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderText, { flex: 0.6 }]}>#</Text>
                <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>Days Remaining</Text>
                <Text style={[styles.tableHeaderText, { flex: 1.2 }]}>Deduction</Text>
              </View>

              {sortedRules.map((rule: any, index: number) => (
                <View
                  key={rule.id ?? index}
                  style={[
                    styles.tableRow,
                    { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC' },
                    index === sortedRules.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={{ flex: 0.6, alignItems: 'center' }}>
                    <View style={styles.tableIdBadge}>
                      <Text style={styles.tableIdText}>{rule.id < 10 ? `0${rule.id}` : rule.id}</Text>
                    </View>
                  </View>
                  <View style={{ flex: 1.5, alignItems: 'center' }}>
                    <Text style={styles.tableCell}>{rule.daysLeft} Days</Text>
                  </View>
                  <View style={{ flex: 1.2, alignItems: 'center' }}>
                    <View style={styles.deductionPill}>
                      <Text style={styles.deductionPillText}>{rule.deductionPercentage}%</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateExpiryRulesAdmin;
