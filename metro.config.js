const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const { transformer, resolver } = config;

config.transformer = {
  ...transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};
config.resolver = {
  ...resolver,
  assetExts: resolver.assetExts.filter((ext) => ext !== 'svg'),
  sourceExts: [...resolver.sourceExts, 'svg'],
  resolveRequest: (context, moduleName, platform) => {
    if (platform === 'web') {
      const mocks = [
        '@react-native-firebase/messaging',
        '@react-native-firebase/app',
        '@notifee/react-native',
        'react-native-device-info',
        'react-native-quick-base64',
        'scandit-react-native-datacapture-core',
        'scandit-react-native-datacapture-barcode',
        'react-native-vision-camera',
        'react-native-worklets-core'
      ];
      if (mocks.includes(moduleName)) {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/webMocks.js'),
        };
      }
      if (moduleName === 'react-native-fast-image') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/fastImageMock.js'),
        };
      }
      if (moduleName === 'react-native-linear-gradient') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/linearGradientMock.js'),
        };
      }
      if (moduleName === 'react-native-webview') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/webViewMock.js'),
        };
      }
      if (moduleName === '@react-native-community/checkbox') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/checkBoxMock.js'),
        };
      }
      if (moduleName === 'react-native-document-picker') {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/mocks/documentPickerMock.js'),
        };
      }
    }
    return context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;


