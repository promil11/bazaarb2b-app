import AsyncStorage from "@react-native-async-storage/async-storage";
import { createStackNavigator } from "@react-navigation/stack";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import BottomTabsNavigator from "../../components/BottomTabsNavigator/BottomTabsNavigator.tsx";
import { setNeedUpdateVersion } from "../../redux/slices/versions/versionSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import BasketPendingAdmin from "../../screens/AdminScreen/BasketAdmin/BasketPendingAdmin.tsx";
import CreateExpiryRulesAdmin from "../../screens/AdminScreen/ExpiryRulesAdmin/CreateExpiryRulesAdmin/CreateExpiryRulesAdmin.tsx";
import OrderCreate from "../../screens/AdminScreen/OrderAdmin/CreateOrderAdmin/CreateOrderAdmin.tsx";
import OrderAdmin from "../../screens/AdminScreen/OrderAdmin/OrderAdmin.tsx";
import ProductCreate from "../../screens/AdminScreen/ProductAdmin/NewProduct/CreateProductAdmin.tsx";
import ProductAdmin from "../../screens/AdminScreen/ProductAdmin/ProductAdmin.tsx";
import UserCreate from "../../screens/AdminScreen/UserAdmin/createUserAdmin.tsx";
import UserAdmin from "../../screens/AdminScreen/UserAdmin/UserAdmin.tsx";
import WishlistPendingAdmin from "../../screens/AdminScreen/WishlistAdmin/WishlistPendingAdmin.tsx";
import ForgotPasswordScreen from "../../screens/Auth/ForgotPasswordScreen/ForgotPasswordScreen.tsx";
import Login from "../../screens/Auth/LoginScreen/LoginScreen.tsx";
import RegisterScreen from "../../screens/Auth/RegisterScreen/RegisterScreen.tsx";
import Impressum from "../../screens/Impressum/Impressum.tsx";
import OrderDetail from "../../screens/OrderDetail/OrderDetail.tsx";
import OrderDetailBarCode from "../../screens/OrderDetailBarCode/OrderDetailBarCode.tsx";
import OrderDetailLocalInvoice from "../../screens/OrderDetailLocalInvoice/OrderDetailLocalInvoice.tsx";
import RequestProductScreen from "../../screens/RequestProduct/RequestProductScreen.tsx";
import ProductDetails from "../../screens/ProductDetails/ProductDetails.tsx";
import CartScreen from "../../screens/Cart/CartScreen.tsx";
import WishListScreen from "../../screens/WishList/WishListScreen.tsx";
import AddressScreen from "../../screens/Addresses/AdressesScreen.tsx";
import AccountDetails from "../../screens/AccountsDetails/AccountDetails.tsx";
import AccountDelete from "../../screens/AccountDelete/AccountDelete.tsx";
import Orders from "../../screens/Orders/Orders.tsx";
import OrderView from "../../screens/OrderView/OrderView.tsx";
import Dashboard from "../../screens/Dashboard/Dashboard.tsx";
import ResetPassword from "../../screens/ResetPassword/ResetPassword.tsx";

//comment: initialise Stack for Stack navigation
const Stack = createStackNavigator();

const StackNavigationComponentAdmin = () => {
  const dispatch: AppDispatch = useDispatch();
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
    <>
      {/* comment: This are the screens which is wrapped in stack navigation  */}
      <Stack.Navigator
        screenOptions={{
          cardStyle: Platform.OS === "web"
            ? ({ flex: 1, height: "100%", overflow: "hidden" } as any)
            : { flex: 1 },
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
          name="OrderCreate"
          component={OrderCreate}
          options={{
            title: "OrderCreate",
            headerShown: false,  // Show the header
            headerStyle: {
              backgroundColor: "#838385",  // Background color for the header
            },
            headerTintColor: "#fff",  // Text color for the header elements
            headerTitleStyle: {
              fontWeight: "bold",  // Title styling
            },
          }}
        />
        <Stack.Screen
          name="UserCreate"
          component={UserCreate}
          options={{
            title: "UserCreate",
            headerShown: false,
            cardStyle: Platform.OS === "web"
              ? ({ flex: 1, height: "100%", overflow: "hidden" } as any)
              : { flex: 1 },
          }}
        />
        <Stack.Screen
          name="CreateExpiryRules"
          component={CreateExpiryRulesAdmin}
          options={{
            title: "CreateExpiryRules",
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
        
        {comeFromAdminPanel && <Stack.Screen
          name="UserAdmin"
          component={UserAdmin}
          options={{
            title: "UserAdmin",
            headerShown: false,
            headerStyle: {
              backgroundColor: "#ffffff",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
          }}
        />}
        <Stack.Screen
          name="ProductCreate"
          component={ProductCreate}
          options={{
            title: "ProductCreate",
            headerShown: false,
            cardStyle: Platform.OS === "web"
              ? ({ flex: 1, height: "100%", overflow: "hidden" } as any)
              : { flex: 1 },
          }}
        />
      
        
        {comeFromAdminPanel && <Stack.Screen
          name="ProductAdmin"
          component={ProductAdmin}
          options={{
            title: "ProductAdmin",
            headerShown: false,
            headerStyle: {
              backgroundColor: "#ffffff",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
          }}
        />}
        <Stack.Screen
          name="OrderDetail"
          component={OrderDetail}
          options={{
            title: "OrderDetail",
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
        <Stack.Screen
          name="OrderDetailBarCode"
          component={OrderDetailBarCode}
          options={{
            title: "OrderDetailBarCode",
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
        <Stack.Screen
          name="OrderDetailLocalInvoice"
          component={OrderDetailLocalInvoice}
          options={{
            title: "OrderDetailLocalInvoice",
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


        {comeFromAdminPanel && <Stack.Screen
          name="OrderAdmin"
          component={OrderAdmin}
          options={{
            title: "OrderAdmin",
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
        }
        <Stack.Screen
          name="BasketPendingAdmin"
          component={BasketPendingAdmin}
          options={{
            title: "BasketPendingAdmin",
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

        <Stack.Screen
          name="WishlistPendingAdmin"
          component={WishlistPendingAdmin}
          options={{
            title: "WishlistPendingAdmin",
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

        <Stack.Screen
          name="Impressum"
          component={Impressum}
          options={{
            title: "Impressum",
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
        <Stack.Screen
          name="WishListScreen"
          component={WishListScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>

    </>
  );
};

export default StackNavigationComponentAdmin;
