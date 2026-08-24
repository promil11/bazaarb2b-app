module.exports = {
  presets: ["babel-preset-expo"],
  plugins: [
    ["@babel/plugin-transform-private-methods", { loose: true }],
    [
      "module:react-native-dotenv",
      {
        moduleName: "@envModule",
        envName: "APP_ENV",
        path: ".env",
        blocklist: null,
        allowlist: null,
        safe: false,
        allowUndefined: true,
        verbose: false,
      },
    ],
    ["react-native-worklets-core/plugin"],
    ["nativewind/babel"],
    ["react-native-reanimated/plugin"],
  ],
};

