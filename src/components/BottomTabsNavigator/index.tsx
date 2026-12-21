import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";
import { Keyboard, useWindowDimensions } from "react-native";
import Shop from "../../screens/Shop/Shop.tsx";
import FilterDrawer from "../FilterDrawer/FilterDrawer.tsx";

const Drawer = createDrawerNavigator();

const ShoppingWithFilterDrawer = () => {
  const { width } = useWindowDimensions();

  return (
    <Drawer.Navigator
      useLegacyImplementation={false}
      drawerContent={(props: any) => <FilterDrawer {...props} />}
      screenOptions={{
        swipeEnabled: false,
        headerShown: false,
        drawerStyle: {
          width: Math.min(width * 0.9, 430),
          backgroundColor: "#FFFFFF",
          borderTopRightRadius: 24,
          borderBottomRightRadius: 24,
          overflow: "hidden",
          shadowColor: "#0F172A",
          shadowOffset: { width: 6, height: 0 },
          shadowOpacity: 0.14,
          shadowRadius: 18,
          elevation: 16,
        },
        overlayColor: "rgba(15, 23, 42, 0.45)",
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
