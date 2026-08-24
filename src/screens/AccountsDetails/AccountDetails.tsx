import { useNavigation } from "@react-navigation/core";
import { useIsFocused } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import { useSelector } from "react-redux";
import styles from ".";
import { RootState } from "../../redux/store";
import ApiService from "../../services/ApiService";
import { COLOURS } from "../../Util/Color";
import { isJsonValid } from "../../Util/Utilities";
import AccountPage from "./AccountsPage";
import Loading from "../../components/Loading/Loading";

const AccountDetails = () => {
  const { t } = useTranslation();
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const {netConnection, session} = useSelector((state: RootState) => state?.auth);
  
  const dictonary = "en";
  
  const fetchGetUserData = async () => {
    if (session && session?.user?.accessToken) {
      const userId = session?.userDetails?.userId || "";
      const config = {
        accessToken: session?.user?.accessToken,
      };
      const fetchedUser: any = await getUserData(userId, config);
      setUser(fetchedUser);
    }
  };
  const reStartUserDetail = () => {
    fetchGetUserData();
  }

  useEffect(() => {
    netConnection && reStartUserDetail();
  }, [netConnection]);

  //comment: UseEffect is using for fetch user data by there ID(userId)
  useEffect(() => {
    fetchGetUserData();
    return () => {
      setUser(null)
    } 
  }, [session, isFocused]);

  return (
    user ? (
      <AccountPage
        userData={user}
        dictonary={dictonary}
        navigation={navigation}
      />
    ) : (
      <Loading title={`${t("loading.AccountDetailIsFetching")}...`} />
    )

  );
};

export default AccountDetails;

//comment: this Functionality is using for making API call to fetch user data by ID(userId)
export async function getUserData(id: any, config?: any) {
  if (id !== null && id != "undefined" && id != "") {
    const response = await ApiService.get(`/user/${id}`, {}, config);
    const resData = await response?.json();
    if (resData != undefined && resData != null) {
      let bInfo: any = {};
      const rawBInfo = resData?.data?.businessInfo;
      if (rawBInfo) {
        if (typeof rawBInfo === 'object') {
          bInfo = rawBInfo;
        } else {
          try {
            bInfo = JSON.parse(rawBInfo);
          } catch (e) {
            bInfo = {};
          }
        }
      }
      return {
        name: resData?.data?.firstName || "",
        last_name: resData?.data?.lastName || "",
        email: resData?.data?.email || "",
        id: resData?.data?.id || "",
        userImage: resData?.data?.userImage || "",
        businessInfo: bInfo,
        companyName: resData?.data?.companyName || "",
      };
    }
  }
  return null;
}
