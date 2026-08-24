import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import styles from '.';
import { RootState } from '../../redux/store';

const NotifyMe = ({  product, handleCheckboxChange }:any) => {
  const {t} = useTranslation()
  const productArray:any = useSelector(
    (state: RootState) => state.product?.userRequestedProductArray
  );
  const [check, setCheck] = useState(false);
  const [containData, setContainData] = useState();

  let currentItem

  useEffect(() => {
    setCheck(productArray.some((data:any) => data?.productId == product?.id))
    setContainData(productArray.find((data:any) => data?.productId == product?.id))
    currentItem = productArray.find((data:any) => data?.productId == product?.id)
  }, [productArray])
  
  const handleToggleSwitch = (value:any) => {
    setCheck(value);
    //@ts-ignore
      handleCheckboxChange(value, containData?.notificationId);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {t("common.NotifyMe")}
      </Text>
      <View style={styles.switchContainer}>
        <Switch
          value={check ? true : false}
          onValueChange={handleToggleSwitch}
          trackColor={{ false: '#767577', true: 'rgb(var(--primary-rgb))' }}
          thumbColor={check ? 'rgb(var(--primary-rgb))' : '#f4f3f4'}
        />
      </View>
    </View>
  );
};



export default NotifyMe;
