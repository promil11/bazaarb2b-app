import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Formik } from 'formik';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Button } from 'react-native-paper';
import { useToast } from 'react-native-toast-notifications';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useDispatch } from 'react-redux';
import * as Yup from 'yup';
import styles from '.';
import { getPageToken, resetPassword } from '../../redux/slices/userSlice/userSlice';

const ResetPassword = ({ route }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { token } = route.params || {};
  const [passwordVisible, setPasswordVisible] = useState(false);
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  
  //comment: This Functionality is Using For Validate Token
  const validateToken = async () => {
    try {
      //@ts-ignore
      const res = await dispatch(getPageToken({ token })).unwrap();
      if (res?.status !== 1) {
        toast.show(t("toast.TokenExpiredPleaseRequestNewVerificationEmail"), { type: "danger", placement: "bottom" });
        setTimeout(() => navigation.navigate('Login'), 2000);
      } else {
        toast.show(res.message, { type: "info", placement: "bottom" });
      }
    } catch (error) {
      toast.show(t("toast.TokenExpiredPleaseRequestNewVerificationEmail"), { type: "danger", placement: "bottom" });
      navigation.navigate('Login');
    } 
  };

  //comment: This UseEffect Is using for calling Validate Function to validate token
  useEffect(() => {
    if (token) {
      validateToken();
    }
  }, []);

  // comment: Validation schema for validation inputs in form field
  const validationSchema = Yup.object().shape({
    password: Yup.string().min(8, t("validation.passwordMinLength", { field: t("fields.password"), length: 8 })).required(t("validation.Required")),
    passwordConfirmation: Yup.string().oneOf([Yup.ref("password")], t("validation.PasswordMatch")).required(t("validation.Required")),
  });

  // comment: This Functionality is Using For reset password if user possible to forgot password
  const handleResetPassword = async (values: { password: any; passwordConfirmation: any }) => {
    try {
      const formValues = {
        password: values.password, 
        token: token,
    };
      //@ts-ignore
      const res = await dispatch(resetPassword({formValues})).unwrap();
      if (res?.status === 1) {
        toast.show(res.message, { type: "success", placement: "bottom" });
        navigation.navigate('Login');
      } else {
        toast.show(res.message, { type: "danger", placement: "bottom" });
      }
    } catch (error:any) {
      toast.show(error.message || t("toast.UnknownError"), { type: "danger", placement: "bottom" });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
        <Formik
          initialValues={{ password: '', passwordConfirmation: '' }}
          validationSchema={validationSchema}
          onSubmit={handleResetPassword}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <>
              <LinearGradient colors={['#F1ECFF', '#FFFFFF']} style={styles.headerGradient}>
                <View style={styles.header}>
                  <Text style={styles.headerTitle}>{t("common.ResetPassword")}</Text>
                </View>
              </LinearGradient>
              <View style={{ top: 50 }}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabels}>{t("common.NewPassword")}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={t("placholders.enterNewPassword")}
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    secureTextEntry={!passwordVisible}
                  />
                  {touched.password && errors.password && <Text style={{color:"red"}} >{errors.password}</Text>}
                  <TouchableOpacity style={styles.passwordContainer} onPress={() => setPasswordVisible(!passwordVisible)}>
                    <Icon name={passwordVisible ? "eye" : "eye-slash"} size={20} color="#223794" />
                  </TouchableOpacity>
                </View>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabels}>{t("common.ConfirmPassword")}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={t("placholders.enterConfirmPassword")}
                    value={values.passwordConfirmation}
                    onChangeText={handleChange('passwordConfirmation')}
                    onBlur={handleBlur('passwordConfirmation')}
                    secureTextEntry={!confirmPasswordVisible}
                  />
                  {touched.passwordConfirmation && errors.passwordConfirmation && <Text style={{color:"red"}}>{errors.passwordConfirmation}</Text>}
                  <TouchableOpacity style={styles.passwordContainer} onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
                    <Icon name={confirmPasswordVisible ? "eye" : "eye-slash"} size={20} color="#223794" />
                  </TouchableOpacity>
                </View>
                <Button mode="contained" style={styles.button} onPress={handleSubmit as any}>
                {t("common.ResetPassword")}
                </Button>
              </View>
            </>
          )}
        </Formik>
    </SafeAreaView>
  );
};

export default ResetPassword;
