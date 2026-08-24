import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import { useToast } from "react-native-toast-notifications";
import { useDispatch, useSelector } from "react-redux";
import styles from ".";
import { COLOURS } from "../../Util/Color";
import { calculateInvoice } from "../../Util/Utilities";
import InvoiceLocalContainer from "../../components/InvoiceContainer/InvoiceLocalContainer";
import { getInvoice } from "../../redux/slices/order/orderSlice";
import { AppDispatch, RootState } from "../../redux/store";

const OrderDetailLocalInvoice = ({ route }: any) => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false);
  const [invoiceTotal, setInvoiceTotal] = useState(0);
  const [sellingAmount, setSellingAmount] = useState(0);
  const [sellingAmountType, setSellingAmountType] = useState(0);
  const [productTotalAmount, setProductTotalAmount] = useState(0);
  const { netConnection } = useSelector((state: RootState) => state?.auth);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { invoice }: any = useSelector((state: RootState) => state.order);

  const invoiceTitle = "Order Details";
  const { item, random } = route.params;
  const orderId = item?.id;

  const reStartOrderDetail = () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getInvoice({ orderId, config }))
    }
  }

  useEffect(() => {
    netConnection && reStartOrderDetail();
  }, [netConnection]);

  useEffect(() => {
    invoice && setLoading(false);
  }, [invoice])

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
      dispatch(getInvoice({ orderId, config }))
    }
  }, [session?.user?.accessToken, orderId, random]);

  //comment: This useEffect is using for fetch selling amount type and selling amount
  useEffect(() => {
    setSellingAmountType(invoice?.adjustmentFactors?.type);
    setSellingAmount(invoice?.adjustmentFactors?.value);
  }, [invoice]);

  //comment: This useEffect is using for fetch invoice total and product Total amount
  useEffect(() => {
    if (invoice) {
      const data = {
        ...invoice,
        productDetails: invoice?.lineItems,
      };
      const response = calculateInvoice(data, "productTotal");
      const invoiceData = calculateInvoice(
        data,
        "invoiceTotal",
        //@ts-ignore
        "existingOrder"
      );
      setProductTotalAmount(response);
      setInvoiceTotal(invoiceData);
    }
  }, [invoice]);

  //comment: This Funtionality is using for on refresh Screen when we stretch screen downward
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (
        session &&
        session?.user?.status === "authenticated" &&
        session?.user?.accessToken
      ) {
        const config = {
          accessToken: session?.user?.accessToken,
        };
        await dispatch(getInvoice({ orderId, config })).unwrap();
      }
    } catch (error: any) {
      toast.show(`${error?.message}`, {
        type: "danger",
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
        successColor: "green"
      })
    } finally {
      setRefreshing(false);
    }
  };


  return loading ? (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLOURS.blue} />
      <Text style={styles.loadingText}>{`${t("loading.OrderDetailIsFetching")}...`}</Text>
    </View>
  ) : invoice ? (
    <View style={{ flex: 1 }}>
      <InvoiceLocalContainer
        invoice={invoice}
        orderId={orderId}
        lang={"en"}
        invoiceTitle={invoiceTitle}
        productTotalAmount={productTotalAmount}
        invoiceTotal={invoiceTotal}
        sellingAmountType={sellingAmountType}
        sellingAmount={sellingAmount}
      />
    </View>
  ) : <ScrollView
    style={styles.scrollView}
    refreshControl={
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    }
  >
    <View>
    </View>
  </ScrollView>
};



export default OrderDetailLocalInvoice;
