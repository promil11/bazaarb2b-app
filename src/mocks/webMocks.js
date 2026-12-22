// Unified Web Mock for React Native mobile-only libraries

import { Platform } from 'react-native';

// --- Named exports for react-native-quick-base64 ---
export function btoa(data) {
  return typeof window !== 'undefined' ? window.btoa(data) : '';
}
export function atob(b64) {
  return typeof window !== 'undefined' ? window.atob(b64) : '';
}
export function shim() {
  if (typeof global !== 'undefined') {
    global.btoa = btoa;
    global.atob = atob;
  }
}

// --- Named exports for other packages ---
export const AndroidImportance = {
  NONE: 0,
  MIN: 1,
  LOW: 2,
  DEFAULT: 3,
  HIGH: 4,
};

export const EventType = {
  DISMISSED: 0,
  PRESS: 1,
  ACTION_PRESS: 2,
  DELIVERED: 3,
  APP_BLOCKED: 4,
  CHANNEL_BLOCKED: 5,
  CHANNEL_GROUP_BLOCKED: 6,
};

// --- react-native-vision-camera mock ---
export function Camera() { return null; }
export const useCameraDevices = () => ({});
export const useCameraDevice = () => null;
export const useCameraFormat = () => null;
export const useCodeScanner = () => ({});
export const useCameraPermission = () => ({ hasPermission: true, requestPermission: async () => true });

// --- react-native-worklets-core mock ---
export const Worklets = {
  createRunOnJS: (fn) => fn,
  createRunOnUI: (fn) => fn,
};

// --- scandit mocks ---
export class DataCaptureContext {
  static forLicenseKey() { return new DataCaptureContext(); }
}
export class CameraSettings {}
export class BarcodeCapture {
  static forDataCaptureContext() { return new BarcodeCapture(); }
  applySettings() {}
  addListener() {}
  removeListener() {}
}
export class BarcodeCaptureSettings {
  enableSymbology() {}
}
export class BarcodeCaptureOverlay {
  static withBarcodeCapture() { return new BarcodeCaptureOverlay(); }
}
export class Symbology {
  static get EAN13() { return 'ean13'; }
  static get EAN8() { return 'ean8'; }
  static get Code128() { return 'code128'; }
}
export class Feedback {
  static defaultFeedback() { return { play: () => {} }; }
}

// --- Combined Mock Object ---
const mockObject = {
  // DeviceInfo
  getVersion: () => '1.3.3',
  getApplicationName: () => 'BazaarB2B',
  getDeviceId: () => 'web-device',
  getUniqueId: async () => 'web-unique-id',
  getUniqueIdSync: () => 'web-unique-id',
  getBrand: () => 'Generic',
  getBuildNumber: () => '1',
  getBundleId: () => 'com.BazaarB2B',
  getDeviceName: async () => 'Web Browser',
  getDeviceNameSync: () => 'Web Browser',
  getManufacturer: async () => 'Browser',
  getManufacturerSync: () => 'Browser',
  getModel: () => 'Web',
  getSystemName: () => 'Web',
  getSystemVersion: () => '1.0',

  // Notifee
  onBackgroundEvent: () => {},
  onForegroundEvent: () => () => {},
  cancelNotification: async () => {},
  requestPermission: async () => ({ authorizationStatus: 1 }),
  createChannel: async () => 'default',
  displayNotification: async () => {},
  getInitialNotification: async () => null,

  // Firebase Messaging
  setBackgroundMessageHandler: () => {},
  isDeviceRegisteredForRemoteMessages: true,
  registerDeviceForRemoteMessages: async () => {},
  getToken: async () => 'web-mock-fcm-token',
  onMessage: () => () => {},
  onNotificationOpenedApp: () => () => {},
  onTokenRefresh: () => () => {},
};

// Create a callable mock function that also acts as the mock object itself
const unifiedMock = function() {
  return unifiedMock;
};

// Copy all mock fields to the function itself
Object.assign(unifiedMock, mockObject);

// Assign sub-properties
unifiedMock.AuthorizationStatus = {
  DENIED: 0,
  AUTHORIZED: 1,
  PROVISIONAL: 2,
};
unifiedMock.AndroidImportance = AndroidImportance;
unifiedMock.EventType = EventType;

// Named export for messaging
export const messaging = unifiedMock;

// Default export serves as the catch-all mock (notifee, DeviceInfo, messaging, etc.)
export default unifiedMock;
