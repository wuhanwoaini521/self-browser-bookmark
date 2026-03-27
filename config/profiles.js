(function (window) {
  const defaultProfile = window.URL_SAVER_DEFAULT_PROFILE;
  const profiles = {};

  if (defaultProfile && defaultProfile.id) {
    profiles[defaultProfile.id] = defaultProfile;
  }

  window.URL_SAVER_PROFILES = profiles;
  window.URL_SAVER_DEFAULT_PROFILE_ID = (defaultProfile && defaultProfile.id) || "default";

  window.getUrlSaverProfile = function getUrlSaverProfile(profileId) {
    if (profileId && profiles[profileId]) {
      return profiles[profileId];
    }
    return profiles[window.URL_SAVER_DEFAULT_PROFILE_ID] || null;
  };

  window.getSavedUrlsStorageKey = function getSavedUrlsStorageKey(profileId) {
    return `savedUrls::${profileId}`;
  };

  window.shouldMigrateLegacySavedUrls = function shouldMigrateLegacySavedUrls(legacyEntries, scopedEntries) {
    return Array.isArray(legacyEntries) &&
      legacyEntries.length > 0 &&
      (!Array.isArray(scopedEntries) || scopedEntries.length === 0);
  };
})(window);
