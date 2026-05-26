// SDK 54 IMPORTANT
// Ne PAS ajouter react-native-reanimated/plugin ici.
// babel-preset-expo le configure automatiquement depuis SDK 54.
// L'ajouter manuellement provoque l'erreur red-screen [runtime not ready].

module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
