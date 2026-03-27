/**
 * Example config template for adding a new system/profile.
 * This file is a reference only and is NOT loaded by popup.html.
 */
(function (window) {
  const defaultConfigExample = {
    id: "example",
    name: "Example System",
    spaWebRoot: {
      STG: {
        UQ: "https://stg.example.com",
        GU: "https://stg-gu.example.com",
        PLST: "https://stg-plst.example.com"
      },
      PROD: {
        UQ: "https://www.example.com",
        GU: "https://www-gu.example.com",
        PLST: "https://www-plst.example.com"
      }
    },
    spaWebPath: {
      JP: "/jp/",
      US: "/us/",
      KR: "/kr/"
    },
    regionLanguageMapper: {
      jp: "ja",
      us: "en",
      kr: "ko"
    },
    // Seed format used to generate default entries.
    defaultEntrySeeds: [
      {
        env: "STG",
        category: "common",
        items: [["UQ", "JP"], ["GU", "JP"], ["PLST", "JP"]]
      },
      {
        env: "PROD",
        category: "common",
        items: [["UQ", "JP"], ["GU", "JP"], ["PLST", "JP"]]
      }
    ]
  };

  // Expose for quick copy/paste in DevTools if needed.
  window.URL_SAVER_DEFAULT_CONFIG_EXAMPLE = defaultConfigExample;
})(window);
