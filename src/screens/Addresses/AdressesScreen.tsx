import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect } from "react";
import { View, } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import AddressBoxs from "../../components/AddressBox/AddressBoxs.tsx";
import CollapsibleHeaderOverlay from "../../components/AppHeader/CollapsibleHeaderOverlay.tsx";
import Header from "../../components/AppHeader/Header.tsx";
import { getAddressListing, } from "../../redux/slices/address/addressSlice.tsx";
import { AppDispatch, RootState } from "../../redux/store.ts";
import { useCollapsibleHeader } from "../../Util/useCollapsibleHeader";

const AddressScreen = ({ route }: any) => {
  const { screen } = route?.params || {};
  const dispatch: AppDispatch = useDispatch();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const {netConnection, session} = useSelector((state: RootState) => state?.auth);
  const {
    headerHeight,
    headerTranslateY,
    headerOpacity,
    onHeaderLayout,
    onScroll,
    resetHeader,
  } = useCollapsibleHeader(60);

  useFocusEffect(
    useCallback(() => {
      resetHeader();
    }, [resetHeader]),
  );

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
    <View style={{ flex: 1, backgroundColor: '#F8FAFC', overflow: 'hidden' }}>
      <CollapsibleHeaderOverlay
        headerTranslateY={headerTranslateY}
        headerOpacity={headerOpacity}
        onLayout={onHeaderLayout}
      >
        <Header title="Address Details" onScreenChange={handleGoBack} />
      </CollapsibleHeaderOverlay>
      <AddressBoxs onScroll={onScroll} extraTopPadding={headerHeight} />
    </View>
  );
};

export default AddressScreen;
