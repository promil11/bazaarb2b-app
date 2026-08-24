import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationProp, ParamListBase, useNavigation, } from "@react-navigation/core";
import { createStackNavigator } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, View } from "react-native";
import { getBottomSpace } from "react-native-iphone-x-helper";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store.ts";
import ExpiryRulesAdmin from "../../screens/AdminScreen/ExpiryRulesAdmin/ExpiryRulesAdmin.tsx";
import OrderAdmin from "../../screens/AdminScreen/OrderAdmin/OrderAdmin.tsx";
import ProductAdmin from "../../screens/AdminScreen/ProductAdmin/ProductAdmin.tsx";
import UserAdmin from "../../screens/AdminScreen/UserAdmin/UserAdmin.tsx";
import Login from "../../screens/Auth/LoginScreen/LoginScreen.tsx";
import Contact from "../../screens/Contact/Contact.tsx";
import Home from "../../screens/Home/Home.tsx";
import LanguageSelectionScreen from "../../screens/LanguageSelection/LanguageSelection.tsx";
import Notification from "../../screens/Notification/Notification.tsx";
import Profile from "../../screens/Profile/Profile.tsx";
import ResetPassword from "../../screens/ResetPassword/ResetPassword.tsx";
import { hasPermission } from "../../Util/Utilities.tsx";
import CustomTabBar from "../BottomTabBar/BottomTabBar.tsx";
import ShoppingWithFilterDrawer from "../BottomTabsNavigator/index.tsx";

const BottomTabs = createBottomTabNavigator();
const Stack = createStackNavigator();

const linking = {
  prefixes: ["https://vnrl1.elb.cisinlive.com/app"],
  config: {
    screens: {
      ResetPassword: "ResetPassword/:token",
    },
  },
};

const BottomTabsNavigator = () => {
  const navigation: NavigationProp<ParamListBase> = useNavigation();
  const [loading, setLoading] = useState(false); // New loading state
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const session = useSelector((state: RootState) => state?.auth?.session);
  const { redirectToLogin } = useSelector((state: RootState) => state.auth)
  const { needUpdateVersion }: any = useSelector((state: RootState) => state?.version);
  const [initialRoute, setInitialRoute] = useState<string | null>("Home");


  useEffect(() => {
    const handleDeepLink = (event: { url: string }) => {
      const url = event.url;
      if (url) {
        const pathAndToken = url.replace(
          "https://vnrl1.elb.cisinlive.com/app/",
          ""
        );
        const pathSegments = pathAndToken.split("/");
        const path = pathSegments[0];
        const token = pathSegments[1];

        if (path === "ResetPassword" && token) {
          setInitialRoute("ResetPassword");
          navigation.navigate("ResetPassword", { token });
        } else {
          setInitialRoute("Home");
        }
      }
    };

    const getInitialUrl = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        const pathAndToken = initialUrl.replace(
          "https://vnrl1.elb.cisinlive.com/app/",
          ""
        );
        const pathSegments = pathAndToken.split("/");
        const path = pathSegments[0];
        const token = pathSegments[1];
        if (path === "ResetPassword" && token) {
          setInitialRoute("ResetPassword");
          navigation.navigate("ResetPassword", { token });
        } else {
          setInitialRoute("Home");
        }
      } else {
        setInitialRoute("Home");
      }
    };
    const subscription = Linking.addEventListener("url", handleDeepLink);
    getInitialUrl();
    return () => {
      subscription.remove();
    };
  }, []);

  if (!initialRoute) {
    return null;
  }

  useEffect(() => {
    if (needUpdateVersion) {
      setTooltipVisible(true);
    }
  }, [needUpdateVersion]);

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      {initialRoute === "ResetPassword" ? (
        <Stack.Screen name="ResetPassword" component={ResetPassword} />
      ) : redirectToLogin ? <Stack.Screen name="Login" component={Login} /> : (
        <Stack.Screen name="BottomTabs">
          {() => (
            <MainStackNavigator
              session={session}
              isAdminSide={false}
              tooltipVisible={tooltipVisible}
              setTooltipVisible={setTooltipVisible}
              loading={loading}
            />
          )}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
};



const MainStackNavigator = ({ isAdminSide = false, session, tooltipVisible, setTooltipVisible }: any) => {
  const { t } = useTranslation();
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#ffffff',
      }}
    >
      <BottomTabs.Navigator
        initialRouteName="Home"
        tabBar={(props) => (
          <CustomTabBar
            isAdminSide={isAdminSide}
            tooltipVisible={tooltipVisible}
            setTooltipVisible={setTooltipVisible}
            {...props}
          />
        )}
        screenOptions={{
          tabBarStyle: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 24,
            height: 60 + getBottomSpace(), // Add safe area padding
            position: 'absolute',
            bottom: 0,
            backgroundColor: '#fff',
          },
        }}
      >
        {/* VISITOR */}
        {(session === null ||
          (session?.user?.role !== 1 && session?.user?.role !== 2 && session?.user?.role !== 3 && session?.user?.role != 5) || comeFromAdminPanel) && (
            <BottomTabs.Screen
              name="Home"
              component={Home}
              options={{
                title: `${t("common.navbar.home")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {(session === null ||
          (session?.user?.role !== 1 && session?.user?.role !== 2 && session?.user?.role !== 3 && session?.user?.role != 5) || comeFromAdminPanel) && (
            <BottomTabs.Screen
              name="ShoppingWithFilterDrawer"
              component={ShoppingWithFilterDrawer}
              options={{
                title: `${t("common.navbar.shop")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {(session === null ||
          (session?.user?.role !== 1 && session?.user?.role !== 2 && session?.user?.role !== 3 && session?.user?.role != 5) || comeFromAdminPanel) && (
            <BottomTabs.Screen
              name="Contact"
              component={Contact}
              options={{
                title: `${t("common.navbar.contact")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#000",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {((session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role !== 1 && session?.user?.role != 2 && session?.user?.role != 3 && session?.user?.role != 5) || comeFromAdminPanel) && (
            <BottomTabs.Screen
              name="Profile"
              component={Profile}
              options={{
                title: `${t("common.navbar.profile")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {/* ADMIN */}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role != 0 && session?.user?.role != 4 && !comeFromAdminPanel &&
          hasPermission("view-user", session?.user?.alias) && (
            <BottomTabs.Screen
              name="UserAdmin"
              component={UserAdmin}
              options={{
                title: `${t("common.navbar.userAdmin")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role != 0 && session?.user?.role != 4 && !comeFromAdminPanel &&
          hasPermission("view-order", session?.user?.alias) && (
            <BottomTabs.Screen
              name="OrderAdmin"
              component={OrderAdmin}
              options={{
                title: `${t("common.navbar.orderAdmin")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role != 0 && session?.user?.role != 4 && !comeFromAdminPanel &&
          hasPermission("view-product", session?.user?.alias) && (
            <BottomTabs.Screen
              name="ProductAdmin"
              component={ProductAdmin}
              options={{
                title: `${t("common.navbar.productAdmin")}`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}
          {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role != 0 && session?.user?.role != 4 && !comeFromAdminPanel &&
          hasPermission("view-expiry-rules", session?.user?.alias) && (
            <BottomTabs.Screen
              name="ExpiryRulesAdmin"
              component={ExpiryRulesAdmin}
              options={{
                title: `ExpiryRulesAdmin`,
                headerShown: false,
                headerStyle: {
                  backgroundColor: "#ffffff",
                },
                headerTintColor: "#fff",
                headerTitleStyle: {
                  fontWeight: "bold",
                },
              }}
            />
          )}

        <BottomTabs.Screen
          name="LanguageSelectionScreen"
          component={LanguageSelectionScreen}
          options={{
            title: "LanguageSelectionScreen",
            tabBarButton: () => null,
            header: () => null,
            headerShown: true,
            headerStyle: {
              backgroundColor: "#838385",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
          }}
        />
        <BottomTabs.Screen
          name="notification"
          component={Notification}
          options={{
            title: "notification",
            tabBarButton: () => null,
            header: () => null,
            headerShown: true,
            headerStyle: {
              backgroundColor: "#838385",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
          }}
        />
      </BottomTabs.Navigator>
    </View>
  );
};

export default BottomTabsNavigator;
