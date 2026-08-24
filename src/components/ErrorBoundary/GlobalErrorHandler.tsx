import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import reportError from "../../services/errorReporter";
import { navigationRef } from "../../../NavigationRef";
import { RootState } from "../../redux/store";
import { View } from "react-native";

const GlobalErrorHandler = () => {
  const session = useSelector((state: RootState) => state?.auth?.session);

  useEffect(() => {
    const accessToken = session?.user?.accessToken;
    if (!accessToken) return;

    // React Native global error handler
    // @ts-ignore
    const ErrorUtils = global.ErrorUtils;
    if (!ErrorUtils) return;

    const previousHandler = ErrorUtils.getGlobalHandler();

    ErrorUtils.setGlobalHandler((error: any, isFatal?: boolean) => {
      let endpoint = "Unknown";
      try {
        const currentRoute = navigationRef.current?.getCurrentRoute();
        if (currentRoute) {
          endpoint = currentRoute.name;
          if (currentRoute.params) {
            endpoint += `?${JSON.stringify(currentRoute.params)}`;
          }
        }
      } catch (_) { }

      reportError({
        errorMessage: error?.message || String(error) || "Unhandled error",
        errorStack: error?.stack || null,
        errorSource: "mobile-app",
        endpoint: endpoint,
        componentName: error?.filename || null,
        accessToken,
      });

      if (previousHandler) {
        previousHandler(error, isFatal);
      }
    });

    // React Native promise rejection handler
    // @ts-ignore
    const previousPromiseRejectionHandler = global.__promiseHandledRejectionHandler;

    // @ts-ignore
    global.__promiseHandledRejectionHandler = (id: any, rejection: any) => {
      let endpoint = "Unknown";
      try {
        const currentRoute = navigationRef.current?.getCurrentRoute();
        if (currentRoute) {
          endpoint = currentRoute.name;
          if (currentRoute.params) {
            endpoint += `?${JSON.stringify(currentRoute.params)}`;
          }
        }
      } catch (_) { }

      reportError({
        errorMessage: rejection?.message || String(rejection) || "Unhandled promise rejection",
        errorStack: rejection?.stack || null,
        errorSource: "mobile-app",
        endpoint: endpoint,
        accessToken,
      });

      if (previousPromiseRejectionHandler) {
        previousPromiseRejectionHandler(id, rejection);
      }
    };

    return () => {
      ErrorUtils.setGlobalHandler(previousHandler);
      // @ts-ignore
      global.__promiseHandledRejectionHandler = previousPromiseRejectionHandler;
    };
  }, [session?.user?.accessToken]);

  return null;
};

export default GlobalErrorHandler;
