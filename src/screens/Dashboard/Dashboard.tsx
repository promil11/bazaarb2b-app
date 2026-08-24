import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View, Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import styles from ".";
import Search from "../../components/SearchBar/Search";
import { RootState } from "../../redux/store";
import ApiService from "../../services/ApiService";
import { isJsonValid } from "../../Util/Utilities";

import RightArrowIcon from "../../components/Icons/RightArrow/RightArrow.tsx";

const Dashboard = ({ navigation }: any) => {
  // const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const session = useSelector((state: RootState) => state?.auth?.session);

  useEffect(() => {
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
    fetchGetUserData()
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#F1ECFF", "#F8F9FA"]}
        style={[styles.headerGradient]}
      >
        <View style={styles.searchContainer}>
          <Search showArrow={true} showMenu={false} searchShow={false} />
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.dashboardTitle}>
          {t("common.userDashboard.DASHBOARD")}
        </Text>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>
            {t("myAccount.hello")}
          </Text>
          <Text style={styles.userNameText}>
            {user?.name || session?.user?.name || "User"}
          </Text>
          <Text style={styles.welcomeBodyText}>
            {t("myAccount.body1")} {t("myAccount.body2")}
          </Text>
        </View>

        <View style={styles.gridContainer}>
          <TouchableOpacity
            style={styles.gridCard}
            onPress={() => navigation.navigate("Orders")}
          >
            <View>
              <Text style={styles.cardTitle}>{t("myAccount.RecentOrder")}</Text>
              <Text style={styles.cardSubtitle}>View purchase history</Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardActionText}>View</Text>
              <RightArrowIcon />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridCard}
            onPress={() => navigation.navigate("Addresses", { screen: "Dashboard" })}
          >
            <View>
              <Text style={styles.cardTitle}>{t("myAccount.ShippingBillingAddress")}</Text>
              <Text style={styles.cardSubtitle}>Manage destinations</Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardActionText}>Edit</Text>
              <RightArrowIcon />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Dashboard;


export async function getUserData(id: any, config?: any) {
  if (id !== null && id != "undefined" && id != "") {
    const response = await ApiService.get(`/user/${id}`, {}, config);
    const resData = await response?.json();
    if (resData != undefined && resData != null) {
      return {
        name: resData?.data?.firstName || "",
        last_name: resData?.data?.lastName || "",
        email: resData?.data?.email || "",
        id: resData?.data?.id || "",
        userImage: resData?.data?.userImage || "",
        businessInfo: isJsonValid(resData?.data?.businessInfo) || "",
        companyName: resData?.data?.companyName || "",
      };
    }
  }
  return null;
}
