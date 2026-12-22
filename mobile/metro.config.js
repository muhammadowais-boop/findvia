// The app reads the shared Findvia dataset straight from the website project (web/src/data),
// so listings, agencies and branches stay identical across dashboard, website and mobile.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../web/src/data")];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];
module.exports = config;
