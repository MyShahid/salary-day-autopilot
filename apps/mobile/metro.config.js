// Metro setup for HeroUI Native (task 015). Uniwind turns Tailwind classes into styles.
// withUniwindConfig must stay the outermost wrapper (Uniwind quick start).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { wrapWithReanimatedMetroConfig } = require('react-native-reanimated/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// The money engine lives outside the app, in packages/engine (task 027). No npm workspaces, so
// Metro is told where @spendura/engine is and to watch that folder. tsconfig.json has the same path.
const engineRoot = path.resolve(__dirname, '../../packages/engine');
config.watchFolders = [...(config.watchFolders ?? []), engineRoot];
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  '@spendura/engine': engineRoot,
};

module.exports = withUniwindConfig(wrapWithReanimatedMetroConfig(config), {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});
