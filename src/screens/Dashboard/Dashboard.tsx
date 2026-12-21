import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import styles from ".";
import RightArrowIcon from "../../components/Icons/RightArrow/RightArrow.tsx";
import Search from "../../components/SearchBar/Search";
import { RootState } from "../../redux/store";
import ApiService from "../../services/ApiService";
import { isJsonValid } from "../../Util/Utilities";

const BagCardIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3 6H21M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MapPinCardIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
      stroke="#059669"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z"
      stroke="#059669"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const UserCardIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
      stroke="#223794"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const Dashboard = ({ navigation }: any) => {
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
    fetchGetUserData();
  }, []);

  const displayName = user?.name
    ? `${user.name} ${user.last_name || ""}`.trim()
    : session?.user?.name || "User";

  const avatarInitial = displayName.charAt(0).toUpperCase() || "U";
  const subtitleMeta = user?.companyName || user?.email || "";

  return (
    <View style={styles.container}>
      <View style={styles.topHeaderBar}>
        <View style={styles.searchContainer}>
          <Search showArrow={true} showMenu={false} searchShow={false} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.dashboardTitle}>
            {t("common.userDashboard.DASHBOARD")}
          </Text>

          <LinearGradient
            colors={["#1E2F8A", "#223794", "#3B5BDB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.welcomeCard}
          >
            <View style={styles.heroTopRow}>
              <View style={styles.heroTextCol}>
                <View style={styles.helloPill}>
                  <Text style={styles.welcomeTitle}>{t("myAccount.hello")}</Text>
                </View>
                <Text style={styles.userNameText} numberOfLines={1}>
                  {displayName}
                </Text>
                {subtitleMeta ? (
                  <Text style={styles.userMetaText} numberOfLines={1}>
                    {subtitleMeta}
                  </Text>
                ) : null}
              </View>
              <View style={styles.heroAvatar}>
                <Text style={styles.heroAvatarText}>{avatarInitial}</Text>
              </View>
            </View>

            <View style={styles.heroMessageBox}>
              <Text style={styles.welcomeBodyText}>
                {t("myAccount.body1")} {t("myAccount.body2")}
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.gridContainer}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.gridCard}
              onPress={() => navigation.navigate("Orders")}
            >
              <View>
                <View style={[styles.cardIconPill, styles.ordersIconBg]}>
                  <BagCardIcon />
                </View>
                <Text style={styles.cardTitle}>
                  {t("myAccount.RecentOrder")}
                </Text>
                <Text style={styles.cardSubtitle}>View purchase history</Text>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.cardActionPill}>
                  <Text style={styles.cardActionText}>
                    {t("orderPage.view") || "View"}
                  </Text>
                </View>
                <RightArrowIcon />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.gridCard}
              onPress={() =>
                navigation.navigate("Addresses", { screen: "Dashboard" })
              }
            >
              <View>
                <View style={[styles.cardIconPill, styles.addressIconBg]}>
                  <MapPinCardIcon />
                </View>
                <Text style={styles.cardTitle}>
                  {t("myAccount.ShippingBillingAddress")}
                </Text>
                <Text style={styles.cardSubtitle}>Manage destinations</Text>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.cardActionPill}>
                  <Text style={styles.cardActionText}>Edit</Text>
                </View>
                <RightArrowIcon />
              </View>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.accountQuickRow}
            onPress={() =>
              navigation.navigate("AccountDetails", {
                randomValue: Math.random(),
              })
            }
          >
            <View style={styles.accountQuickLeft}>
              <View style={[styles.cardIconPill, styles.ordersIconBg, { marginBottom: 0 }]}>
                <UserCardIcon />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.cardTitle}>
                  {t("common.userDashboard.ACCOUNT_DETAILS")}
                </Text>
                <Text style={[styles.cardSubtitle, { marginTop: 2 }]}>
                  {user?.email || displayName}
                </Text>
              </View>
            </View>
            <RightArrowIcon />
          </TouchableOpacity>
        </View>
      </ScrollView>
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
