import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";
import { Keyboard } from "react-native";
import { windowWidth } from "../../constants/common.constants.ts";
import Shop from "../../screens/Shop/Shop.tsx";
import FilterDrawer from "../FilterDrawer/FilterDrawer.tsx";

const Drawer = createDrawerNavigator();

const ShoppingWithFilterDrawer = () => {
  return (
    <Drawer.Navigator
      useLegacyImplementation={false}
      drawerContent={(props: any) => <FilterDrawer {...props} />}
      screenOptions={{
        swipeEnabled: false,
        headerShown: false,
        drawerStyle: {
          width: windowWidth,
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
      <Drawer.Screen name="Shop" component={Shop} />
    </Drawer.Navigator>
  );
};

export default ShoppingWithFilterDrawer;
