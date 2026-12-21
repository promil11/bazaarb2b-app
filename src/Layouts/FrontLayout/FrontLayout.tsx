import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSelector } from "react-redux";
import StackNavigationComponent from ".";
import HomeDrawer from "../../components/HomeDrawer/HomeDrawer";
import Loading from "../../components/Loading/Loading";
import { RootState } from "../../redux/store";

//comment: initialise drawer for drawer navigation
const Drawer = createDrawerNavigator();

const FrontLayout = () => {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { loading }: any = useSelector((state: RootState) => state.auth);
  return (
    <View style={stylesAppStack.container}>
      {loading ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#fff", zIndex: 999 }}>
          <Loading title={`${t("loading.UserLogging")}...`} />
        </View>
      ) : <Drawer.Navigator
        useLegacyImplementation={false}
        drawerContent={(props) => <HomeDrawer {...props} />}
        detachInactiveScreens={false}
        screenOptions={{
          swipeEnabled: false,
          headerShown: false,
          drawerStyle: {
            width: Math.min(width * 0.84, 340),
            marginTop: 0,
            backgroundColor: "#F8FAFC",
            borderTopRightRadius: 24,
            borderBottomRightRadius: 24,
            maxHeight: height,
            overflow: "hidden",
          },
        }}
        screenListeners={{
          state: (e) => {
            const drawerState = e.data.state;
            if (drawerState?.history?.[1]?.type === "drawer") {
              Keyboard.dismiss();
            }
          },
        }}
      >
        <Drawer.Screen
          name="MainStack"
          component={StackNavigationComponent}
        />
      </Drawer.Navigator>}
    </View>
  );
};

export default FrontLayout;

const stylesAppStack = StyleSheet.create({
  container: {
    flex: 1,
    ...Platform.select({
      ios: { backgroundColor: "#00000087" }
    })
  },
});
