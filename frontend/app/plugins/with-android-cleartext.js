const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Config plugin to enable cleartext HTTP traffic on Android by setting
 * android:usesCleartextTraffic="true" on the <application> tag.
 */
module.exports = function withAndroidCleartext(config) {
  return withAndroidManifest(config, (cfg) => {
    try {
      const app = cfg.modResults?.manifest?.application?.[0];
      if (app && app.$) {
        app.$['android:usesCleartextTraffic'] = 'true';
      }
    } catch (e) {
      // no-op; leave manifest as-is if structure differs
    }
    return cfg;
  });
};
