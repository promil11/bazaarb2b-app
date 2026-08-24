import './src/mocks/silence';

/**
 * @format
 */

// Polyfill atob/btoa — required by jwt-decode and base64 utilities.
// react-native-quick-base64 provides a native-backed implementation.
import { btoa, atob } from 'react-native-quick-base64';
if (typeof global.atob === 'undefined') global.atob = atob;
if (typeof global.btoa === 'undefined') global.btoa = btoa;

import { registerRootComponent } from 'expo';
import App from './App';
import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { navigate } from './NavigationRef';
import { displayRemoteNotification } from './src/services/FCMService';

// Handles notifee-originated notifications (created from socket events)
// when the app is in the background or killed.
notifee.onBackgroundEvent(async ({ type, detail }) => {
    const { notification, pressAction } = detail;
    if (type === EventType.PRESS) {
      const screen = notification?.data?.screen;
      if (screen) {
        navigate(screen);
      }
    }
    if (type === EventType.ACTION_PRESS && pressAction?.id === 'mark-as-read') {
      await notifee.cancelNotification(notification.id);
    }
  });

// Handles FCM messages when the app is in the background or killed.
// The socket is not running in this state, so FCM is the only delivery path.
// We display the message via notifee so tap-handling goes through
// notifee.onBackgroundEvent (consistent with socket-originated notifications).
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  await displayRemoteNotification(remoteMessage);
});

registerRootComponent(App);


