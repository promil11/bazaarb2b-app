import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from '@react-native-community/netinfo'; // For network monitoring
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useToast } from "react-native-toast-notifications";
import { useDispatch } from "react-redux";
import { windowWidth } from "../../constants/common.constants";
import { setNetConnection, setSession } from "../../redux/slices/authSlice";
import { AppDispatch } from "../../redux/store";
import { COLOURS } from "../../Util/Color";
import MainLayout from "./MainLayout";

const Main = () => {
  const toast = useToast();
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const [isConnected, setIsConnected] = useState(true); // Track network status
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const [hasInitializedOnline, setHasInitializedOnline] = useState(false); // Prevent back online on app start
  const backOnlineOpacity = useRef(new Animated.Value(0)).current; // Animated value for opacity
  
  // comment: useEffect is using for fetch session value from AsyncStorage
  useEffect(() => {
    const fetchUserToken = async () => {
      try {
        const session = await AsyncStorage.getItem("session");
        if (session !== null && session !== "undefined") {
          const parsedSession = JSON.parse(session);
          if (parsedSession) {
            dispatch(setSession(parsedSession));
          }
        }
      } catch (error) {
        toast.show(`${t("toast.FailedToFetchUserToken")}`, {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
    };

    fetchUserToken();
  }, []);

  // Function to animate "Back Online" message
  const showBackOnlineMessage = () => {
    Animated.sequence([
      Animated.timing(backOnlineOpacity, {
        toValue: 1, // Fully visible
        duration: 500, // Animation duration
        useNativeDriver: true,
      }),
      Animated.delay(500), // Show message for 2.5 seconds
      Animated.timing(backOnlineOpacity, {
        toValue: 0, // Fade out
        duration: 500, // Animation duration
        useNativeDriver: true,
      }),
    ]).start();
  };


  //  comment: Function to show "No Internet" toast
  const showNoInternetToast = () => {
      dispatch(setNetConnection(false))
  };

  //  comment: Function to hide "No Internet" toast
  const hideNoInternetToast = () => {
    dispatch(setNetConnection(true))
  };

  //  comment: Check network connectivity on app start and monitor changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      setIsConnected(state?.isConnected);
      if (state?.isConnected && state.details && state.details.strength) {
        const strength = state.details.strength; // Speed in Mbps
        if (strength < 50) {
          setIsSlowConnection(true);
        } else {
          setIsSlowConnection(false);
        }
      } else {
        setIsSlowConnection(false); // Offline or no speed info
      }

      if(state?.isConnected) {
        hideNoInternetToast();
      }
      
      if (hasInitializedOnline && state?.isConnected) {
        hideNoInternetToast();
        showBackOnlineMessage(); // Show "Back Online" message
      } else {
        showNoInternetToast();
      }
    });

    //  comment: Initial check on app load
    NetInfo.fetch().then((state: any) => {
      setIsConnected(state?.isConnected);
      setHasInitializedOnline(true); // Mark initialization complete
      if (!state.isConnected) {
        showNoInternetToast();
      }
    });

    //  comment: Cleanup subscription on component unmount
    return () => unsubscribe();
  }, [hasInitializedOnline, isConnected]);

  return (
    <>
      <MainLayout isConnected={isConnected}/>
      <Modal visible={isSlowConnection} transparent animationType="fade">
      <View style={styles.popupContainer}>
        <View style={styles.popup}>
          <Text style={[styles.message, {fontSize: 20}]}>Oh shucks!</Text>
          <Text style={[styles.message, {fontSize: 13}]}>{t("popupmessage.slowConnectionTitle")}</Text>
          <Text style={[styles.message, {fontSize: 13}]}>{t("popupmessage.slowConnectionBody")}</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsSlowConnection(false)}
          >
            <Text style={styles.closeButtonText}>{t("popupmessage.close")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    </>
  );
};

export default Main;

const styles = StyleSheet.create({
  customToast: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerText: {
    color: "#fff",
    marginLeft: 10,
  },
  popupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  popup: {
    width: '80%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: COLOURS.blue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    marginTop: 10
  },
  closeButtonText: {
    color: 'white',
    fontSize: 13,
  },
  noInternetBanner: {
    borderColor: "black", 
    borderWidth: 1,
    height: 50,
    width: windowWidth,
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  backOnlineBanner: {
    height: 50,
    width: windowWidth,
    backgroundColor: "#0b9c03",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    position: "absolute",
    top: 0,
    zIndex: 1,
  },
});
