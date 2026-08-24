import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect } from "react";
import { View, } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import AddressBoxs from "../../components/AddressBox/AddressBoxs.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import { getAddressListing, } from "../../redux/slices/address/addressSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";

const AddressScreen = ({ route }: any) => {
  const { screen } = route?.params || {};
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const {netConnection, session} = useSelector((state: RootState) => state?.auth);

  const reStartAddress = () => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getAddressListing({ config }));
    }
  }

  useEffect(() => {
    netConnection && reStartAddress();
  }, [netConnection]);
  //comment: useEffect is using for dispatch api calling, fetch address listing
  useEffect(() => {
    if (
      session &&
      session?.user?.status === "authenticated" &&
      session?.user?.accessToken
    ) {
      const config = {
        accessToken: session?.user?.accessToken,
      };
      dispatch(getAddressListing({ config }));
    }
  }, [session?.user?.status]);

  //comment: handle function to go back from address screen
  const handleGoBack = () => {
    if (screen) {
      navigation.navigate(screen);
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={{ height: "100%", backgroundColor: '#F8F9FA'}}>
      <Header title="Address Details" onScreenChange={handleGoBack}/>
        <AddressBoxs />
    </View>
  );
};

export default AddressScreen;
