import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Platform, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import StackNavigationComponent from ".";
import HomeDrawer from "../../components/HomeDrawer/HomeDrawer";
import Loading from "../../components/Loading/Loading";
import { windowHeight, windowWidth } from "../../constants/common.constants";
import { RootState } from "../../redux/store";

//comment: initialise drawer for drawer navigation
const Drawer = createDrawerNavigator();
const isTablet = windowWidth >= 600

const FrontLayout = () => {
  const { t } = useTranslation()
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
            width: isTablet ? windowWidth * 0.50 : windowWidth * 0.74,
            marginTop: windowHeight * 0.05,
            borderTopRightRadius: 25,
            maxHeight: windowHeight,
            borderBottomRightRadius: 25,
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
