import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import notifee from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import DeviceInfo from "react-native-device-info";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider, useToast } from 'react-native-toast-notifications';
import { useDispatch, useSelector } from "react-redux";
import { CustomToast } from "./src/components/CustomToast/CustomToast";
import { TourGuideProvider } from 'rn-tourguide';
import { navigationRef } from "./NavigationRef.ts";
import {
  createDefaultChannel,
  displayRemoteNotification,
  getFCMToken,
  registerTokenWithServer,
  requestNotificationPermission,
} from "./src/services/FCMService";
import "./i18n";
import Main from "./src/Layouts/MainLayout/index.tsx";
import VersionControlPopup from "./src/components/VersionControlPopup/VersionControlPopup.tsx";
import { VersionUpdateProvider } from "./src/redux/VersionUpdateContextType";
import ReduxProvider from "./src/redux/reduxProvider";
import { setIsLanguageSelected } from "./src/redux/slices/translate/translate.tsx";
import { getVersionList, setNeedUpdateVersion } from "./src/redux/slices/versions/versionSlice.tsx";
import { AppDispatch, RootState } from "./src/redux/store";
import LanguageSelectionScreen from "./src/screens/LanguageSelection/LanguageSelection.tsx";
import SplashScreen from "./src/screens/Splash/SplashScreen.tsx";
import { prePreviousRouteRef, previousRouteRef } from "./src/services/NavigationService.tsx";
import GlobalErrorHandler from "./src/components/ErrorBoundary/GlobalErrorHandler";

const RootLayout = () => {

  const toast = useToast();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [splashScreen, setSplashScreen] = useState(true);
  const [forcedUpdate, setForcedUpdate] = useState(false);
  const [latestVersion, setLatestVersion] = useState(null);

  const dispatch: AppDispatch = useDispatch();

  const session = useSelector((state: RootState) => state?.auth?.session);
  const { isLanguageSelected } = useSelector((state: RootState) => state?.translate);

  // Kept in a ref so that token-refresh and foreground handlers always see the
  // current userId without needing to be torn down and re-created on every login.
  const userIdRef = useRef<string | number | undefined>(undefined);
  useEffect(() => {
    userIdRef.current = session?.userDetails?.userId;
  }, [session?.userDetails?.userId]);

  // comment: useEffect is using for fetch language value from AsyncStorage
  useEffect(() => {
    const fetchLanguage = async () => {
      const setLocalLang = await AsyncStorage.getItem("language");
      dispatch(setIsLanguageSelected(setLocalLang ? true : false));
      setLoading(false);
    };
    fetchLanguage();
  }, []);

  // comment: useEffect is using for fetch appVersion value from AsyncStorage and after 6 sec splash screen should be close and if app version are not updated according 
  // to latest release then show banner version popup is shown above on application
  useEffect(() => {
    setTimeout(() => {
      setSplashScreen(false)
    }, 6000);
  }, []);


  useEffect(() => {
    try {
      const getVersions = async () => {
        try {
          dispatch(getVersionList()).unwrap().then((res) => {
            const [uploadedLatestVersion] = res?.data.filter((version: any) => version?.settingSlug === "latest-version");
            setLatestVersion(uploadedLatestVersion?.values)
          }).catch((error: any) => console.error(error));
        } catch (error) {
          toast?.show?.(`${t("toast.ErrorFetchingVersions")}:`, {
            type: 'danger',
            placement: "bottom",
            duration: 2000,
            animationType: "zoom-in",
          });
        }
      };
      getVersions();
    } catch {
      toast?.show?.(`${t("toast.ErrorFetchingVersions")}:`, {
        type: 'danger',
        placement: "bottom",
        duration: 2000,
        animationType: "zoom-in",
      });
    }
  }, [dispatch, session]);

  useEffect(() => {
    if (DeviceInfo.getVersion() === latestVersion) {
      AsyncStorage.setItem("needVersionUpdate", JSON.stringify(false));
      dispatch(setNeedUpdateVersion(false));
    } else {
      AsyncStorage.setItem("needVersionUpdate", JSON.stringify(true));
      dispatch(setNeedUpdateVersion(true));
    }
  }, [latestVersion])

  // ── FCM: one-time setup ────────────────────────────────────────────────────
  // Runs once on mount:
  //   • requests notification permission
  //   • displays FCM messages that arrive while app is in foreground
  //     (background / killed state is handled by setBackgroundMessageHandler in index.js)
  //   • navigates when user opens the app by tapping a notification from
  //     background state (onNotificationOpenedApp)
  //   • re-registers the FCM token whenever Firebase rotates it
  useEffect(() => {
    // Request OS notification permission. Falls back to notifee if Firebase
    // is not yet configured with a real google-services.json.
    requestNotificationPermission();

    // Ensure the channel exists before any notification arrives.
    createDefaultChannel();

    // Firebase listener handles are undefined until the try-block succeeds.
    // Using optional-chaining in the cleanup prevents a crash when Firebase
    // fails to initialize (e.g. placeholder google-services.json).
    let unsubForeground: (() => void) | undefined;
    let unsubBackground: (() => void) | undefined;
    let unsubTokenRefresh: (() => void) | undefined;

    try {
      // Foreground FCM messages — display via notifee so tap handling is
      // consistent with socket-originated notifications.
      unsubForeground = messaging().onMessage(async (remoteMessage) => {
        await displayRemoteNotification(remoteMessage);
      });

      // App was in background and user tapped an FCM notification.
      unsubBackground = messaging().onNotificationOpenedApp((remoteMessage) => {
        const screen = remoteMessage.data?.screen as string | undefined;
        if (screen) {
          navigationRef.current?.navigate(screen as never);
        }
      });

      // FCM token refreshed by Firebase — re-register with our server.
      unsubTokenRefresh = messaging().onTokenRefresh(async (newToken) => {
        const uid = userIdRef.current;
        if (uid) {
          await registerTokenWithServer(uid, newToken);
        }
      });

      // App was killed and user tapped an FCM notification to open it.
      messaging().getInitialNotification().then((remoteMessage) => {
        if (remoteMessage) {
          const screen = remoteMessage.data?.screen as string | undefined;
          if (screen) {
            setTimeout(() => {
              navigationRef.current?.navigate(screen as never);
            }, 500);
          }
        }
      });
    } catch {
      // Firebase not yet configured with a real google-services.json.
      // Socket handles foreground delivery; background/killed push requires
      // replacing android/app/google-services.json with the real file.
    }

    // App was killed and user tapped a notifee notification (socket-originated).
    notifee.getInitialNotification().then((initialNotification) => {
      if (initialNotification) {
        const screen = initialNotification.notification?.data?.screen as string | undefined;
        if (screen) {
          setTimeout(() => {
            navigationRef.current?.navigate(screen as never);
          }, 500);
        }
      }
    });

    return () => {
      unsubForeground?.();
      unsubBackground?.();
      unsubTokenRefresh?.();
    };
  }, []);

  // ── FCM: register device token with backend after login ───────────────────
  // Re-runs every time userId changes (i.e., after login or logout).
  // On logout userId becomes undefined — we skip the call in that case.
  useEffect(() => {
    const userId = session?.userDetails?.userId;
    if (!userId) return;

    (async () => {
      const token = await getFCMToken();
      if (token) {
        await registerTokenWithServer(userId, token);
      }
    })();
  }, [session?.userDetails?.userId]);

  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <ToastProvider
        offsetBottom={60}
        renderToast={(toast) => <CustomToast toast={toast} />}
      >

        {!forcedUpdate ? (splashScreen || loading) ? <SplashScreen /> :
          <NavigationContainer ref={navigationRef} onReady={() => {
            previousRouteRef.current = navigationRef.current?.getCurrentRoute();
            prePreviousRouteRef.current = null
          }}
            onStateChange={() => {
              const currentRoute = navigationRef.current?.getCurrentRoute();
              prePreviousRouteRef.current = previousRouteRef.current;
              previousRouteRef.current = currentRoute;
            }}>
            {isLanguageSelected ? <Main /> : <LanguageSelectionScreen />}
          </NavigationContainer> : <></>
        }

        {/*comment: version control popup modal will show when forced update is true, once forced update condition occur the screen will block and we need to have update the application from playstore/appstore*/}
        <VersionControlPopup
          session={session}
          setForcedUpdate={setForcedUpdate}
          forcedUpdate={forcedUpdate}
        />
        <GlobalErrorHandler />
      </ToastProvider>
    </SafeAreaProvider>
  );
};



const App = () => {
  return (
    <ReduxProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <VersionUpdateProvider>
          <TourGuideProvider {...{
            labels: {
              previous: 'Vorheriger',
              next: 'Nächster',
              skip: 'Überspringen',
              finish: 'Beenden',
            }
          }} preventOutsideInteraction>
            <RootLayout />
          </TourGuideProvider>
        </VersionUpdateProvider>
      </GestureHandlerRootView>
    </ReduxProvider>
  );
};

export default App;


