import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { SafeAreaView, TouchableOpacity, View } from "react-native";
import FastImage from "react-native-fast-image";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import styles from ".";
import { logout } from "../../redux/slices/authSlice";
import { resetProduct } from "../../redux/slices/productSlice/productSlice";
import { RootState } from "../../redux/store";

export const MainHeader = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const session = useSelector((state: RootState) => state?.auth.session);

  const handleLogout = () => {
    //@ts-ignore
    dispatch(resetProduct())
    dispatch(logout());
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.headerContainer}>
        {session &&
          session?.user?.status === "authenticated" &&
          session?.user?.accessToken ? (
          <>
            <FastImage
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.logo}
            // resizeMode="contain"
            />
            <View style={styles.iconContainer}>
              <TouchableOpacity onPress={() => handleLogout()}>
                <Icon
                  name="logout"
                  size={24}
                  color="black"
                  style={styles.icon}
                />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <FastImage
              source={require("../../assets/images/BazaarAppLogo.png")}
              style={styles.logo}
            // resizeMode="contain"
            />
            <View style={styles.iconContainer}>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Icon
                  name="login"
                  size={24}
                  color="black"
                  style={styles.icon}
                />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};
