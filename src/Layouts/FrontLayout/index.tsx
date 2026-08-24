import AsyncStorage from "@react-native-async-storage/async-storage";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import { View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import BottomTabsNavigator from "../../components/BottomTabsNavigator/BottomTabsNavigator.tsx";
import { setNeedUpdateVersion } from "../../redux/slices/versions/versionSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import AccountDelete from "../../screens/AccountDelete/AccountDelete.tsx";
import AccountDetails from "../../screens/AccountsDetails/AccountDetails.tsx";
import AddressScreen from "../../screens/Addresses/AdressesScreen.tsx";
import ForgotPasswordScreen from "../../screens/Auth/ForgotPasswordScreen/ForgotPasswordScreen.tsx";
import Login from "../../screens/Auth/LoginScreen/LoginScreen.tsx";
import RegisterScreen from "../../screens/Auth/RegisterScreen/RegisterScreen.tsx";
import CartScreen from "../../screens/Cart/CartScreen.tsx";
import Dashboard from "../../screens/Dashboard/Dashboard.tsx";
import Impressum from "../../screens/Impressum/Impressum.tsx";
import OrderDetail from "../../screens/OrderDetail/OrderDetail.tsx";
import Orders from "../../screens/Orders/Orders.tsx";
import OrderView from "../../screens/OrderView/OrderView.tsx";
import ProductDetails from "../../screens/ProductDetails/ProductDetails.tsx";
import ResetPassword from "../../screens/ResetPassword/ResetPassword.tsx";
import WishListScreen from "../../screens/WishList/WishListScreen.tsx";
import RequestProductScreen from "../../screens/RequestProduct/RequestProductScreen.tsx";

const Stack = createNativeStackNavigator();

const StackNavigationComponent = () => {
  const dispatch: AppDispatch = useDispatch();
  const session = useSelector((state: RootState) => state?.auth?.session);
  const comeFromAdminPanel = useSelector((state: RootState) => state.user.comeFromAdminPanel)

  // comment: useEffect is using for fetch appVersion value from AsyncStorage 
  //once setup code in updateVersion.js file we need to comment this useEffect
  useEffect(() => {
    const fetchVersion = async () => {
      const displayVersionWarn = await AsyncStorage.getItem("needVersionUpdate");
      //@ts-ignore
      const parsedDisplayVersionWarn = JSON.parse(displayVersionWarn);

      dispatch(setNeedUpdateVersion(parsedDisplayVersionWarn));
    };
    fetchVersion();
  }, [dispatch]);


  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      {/* comment: This are the screens which is wrapped in stack navigation  */}
      <Stack.Navigator
        screenOptions={{
          contentStyle: { backgroundColor: '#FFFFFF' },
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="BottomTabsNavigator"
          component={BottomTabsNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgetPassword"
          component={ForgotPasswordScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CartScreen"
          component={CartScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Orders"
          component={Orders}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="OrderView"
          component={OrderView}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="OrderDetail"
          component={OrderDetail}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Addresses"
          component={AddressScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AccountDetails"
          component={AccountDetails}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Impressum"
          component={Impressum}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Dashboard"
          component={Dashboard}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ResetPassword"
          component={ResetPassword}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RequestProduct"
          component={RequestProductScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetails}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AccountDelete"
          component={AccountDelete}
          options={{ headerShown: false }}
        />

        {((session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken && session?.user?.role !== 1 && session?.user?.role != 2 && session?.user?.role != 3 && session?.user?.role != 5) || comeFromAdminPanel) && (
            <Stack.Screen
              name="WishListScreen"
              component={WishListScreen}
              options={{ headerShown: false }}
            />)}
      </Stack.Navigator>
    </View>
  );
};

export default StackNavigationComponent;
