import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { Platform } from 'react-native';
import ApiService from './ApiService';

/**
 * Requests push notification permission via Firebase.
 * On iOS this triggers the system permission dialog.
 * On Android 13+ (API 33) it triggers the POST_NOTIFICATIONS dialog.
 * Safe to call multiple times — returns current status if already decided.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const authStatus = await messaging().requestPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  } catch {
    // Firebase unavailable (e.g. placeholder google-services.json) —
    // fall back to notifee which requests the exact same OS permission directly.
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus >= 1;
    } catch {
      return false;
    }
  }
}

/**
 * Creates (or re-uses) the default notification channel.
 * Called once at app startup so the channel exists before any notification arrives.
 * Safe to call multiple times — notifee is idempotent for existing channel IDs.
 */
export async function createDefaultChannel(): Promise<void> {
  try {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      sound: 'default',
      importance: AndroidImportance.HIGH,
    });
  } catch {
    // Non-critical
  }
}

/**
 * Returns the FCM device token.
 * On iOS, registers the device for remote messages first (required before getToken).
 */
export async function getFCMToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'ios' && !messaging().isDeviceRegisteredForRemoteMessages) {
      await messaging().registerDeviceForRemoteMessages();
    }
    return await messaging().getToken();
  } catch {
    return null;
  }
}

/**
 * POSTs the FCM token to the backend so the server can send targeted pushes.
 * Backend endpoint: POST /device-token
 * Body: { userId, fcmToken, platform }
 *
 * This call is non-critical — a failure is silently swallowed and
 * the token will be re-registered on the next login / token refresh.
 */
export async function registerTokenWithServer(
  userId: string | number,
  fcmToken: string,
): Promise<void> {
  try {
    await ApiService.post('/device-token', {
      userId,
      fcmToken,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
    });
  } catch {
    // Non-critical
  }
}

/**
 * Displays an FCM remote message as a local notification via notifee.
 * Used for both foreground messages (onMessage) and background messages
 * (setBackgroundMessageHandler in index.js).
 *
 * The server should send data-only FCM messages (no notification key) so
 * that this function has full control over the displayed content.
 * Fallback to notification.title/body if present.
 */
export async function displayRemoteNotification(remoteMessage: any): Promise<void> {
  try {
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      sound: 'default',
      importance: AndroidImportance.HIGH,
    });

    const title: string | undefined =
      remoteMessage.notification?.title ?? remoteMessage.data?.title;
    const body: string | undefined =
      remoteMessage.notification?.body ?? remoteMessage.data?.body;

    if (!title && !body) return;

    await notifee.displayNotification({
      title,
      body,
      data: remoteMessage.data ?? {},
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        pressAction: { id: 'default' },
      },
    });
  } catch {
    // Non-critical
  }
}
