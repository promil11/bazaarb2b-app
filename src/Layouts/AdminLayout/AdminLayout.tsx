import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import StackNavigationComponentAdmin from ".";
import AdminDrawer from "../../components/AdminDrawer/AdminDrawer";
import AdminLoading from "../../components/AdminLoading/AdminLoading";
import { windowHeight, windowWidth } from "../../constants/common.constants";
import { RootState } from "../../redux/store";

const Drawer = createDrawerNavigator();

const AdminLayout = () => {
  const { t } = useTranslation()
  const isTablet = windowWidth >= 600
  const { loading }: any = useSelector((state: RootState) => state.auth);
  return (
    <View style={stylesAppStack.container}>
      {loading ? (
        <AdminLoading title={`${t("loading.UserLogging")}...`} />
      ) : (
        <Drawer.Navigator
          useLegacyImplementation={false}
          drawerContent={(props) => <AdminDrawer {...props} />}
          screenOptions={{
            swipeEnabled: false,
            headerShown: false,
            drawerStyle: {
              width: isTablet ? windowWidth * 0.5 : windowWidth * 0.74,
              marginTop: windowHeight * 0.05,
              borderTopRightRadius: 25,
              // height: windowHeight,
              borderBottomRightRadius: 25,
            },
          }}
          screenListeners={{
            state: (e) => {
              const drawerState = e.data.state;
              if (drawerState?.history?.[1]?.type === "drawer") {
                // Dismiss keyboard when drawer opens
                Keyboard.dismiss();
              }
            },
          }}
        >
          <Drawer.Screen
            name="MainStack"
            component={StackNavigationComponentAdmin}
          />
        </Drawer.Navigator>
      )}
    </View>
  );
};

export default AdminLayout;

const stylesAppStack = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
});
