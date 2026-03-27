(function (window) {
  const spaWebRoot = {
    STG: {
      UQ: "https://prodtest.uniqlo.com",
      GU: "https://prodtest.gu-global.com",
      PLST: "https://prodtest.plst.com"
    },
    PROD: {
      UQ: "https://www.uniqlo.com",
      GU: "https://www.gu-global.com",
      PLST: "https://www.plst.com"
    }
  };

  const spaWebPath = {
    JP: "/jp/",
    US: "/us/",
    KR: "/kr/",
    AT: "/eu-at/",
    FI: "/eu-fi/",
    GR: "/eu-gr/",
    LU: "/eu-lu/",
    IE: "/eu-ie/",
    PL: "/eu-pl/",
    PT: "/eu-pt/",
    SI: "/eu-si/",
    SK: "/eu-sk/",
    LT: "/eu-lt/",
    LV: "/eu-lv/",
    EE: "/eu-ee/",
    CZ: "/eu-cz/",
    HU: "/eu-hu/",
    RO: "/eu-ro/",
    BG: "/eu-bg/",
    HR: "/eu-hr/",
    UK: "/uk/",
    FR: "/fr/",
    IT: "/it/",
    BE: "/be/",
    NL: "/nl/",
    DE: "/de/",
    ES: "/es/",
    DK: "/dk/",
    SE: "/se/",
    CA: "/ca/",
    AU: "/au/",
    TH: "/th/",
    SG: "/sg/",
    IN: "/in/",
    ID: "/id/",
    VN: "/vn/",
    PH: "/ph/",
    MY: "/my/"
  };

  const regionLanguageMapper = {
    us: "en",
    jp: "ja",
    kr: "ko",
    pl: "en",
    at: "en",
    fi: "en",
    gr: "en",
    ie: "en",
    lu: "en",
    pt: "en",
    si: "en",
    sk: "en",
    lt: "en",
    lv: "en",
    ee: "en",
    cz: "en",
    hu: "en",
    ro: "en",
    bg: "en",
    hr: "en",
    it: "it,en",
    be: "nl,fr,en",
    nl: "nl,en",
    de: "de,en",
    es: "es,en",
    dk: "en",
    se: "en",
    uk: "en",
    fr: "fr,en",
    ca: "fr,en",
    th: "th,en",
    sg: "en",
    ph: "en",
    au: "en",
    in: "en",
    id: "id,en",
    vn: "vi,en",
    my: "en"
  };

  const defaultEntrySeeds = [
    {
      env: "STG",
      category: "common",
      items: [["UQ", "JP"], ["GU", "JP"], ["PLST", "JP"], ["UQ", "US"], ["GU", "US"], ["UQ", "KR"]]
    },
    {
      env: "STG",
      category: "major",
      items: [["UQ", "UK"], ["UQ", "FR"], ["UQ", "DE"], ["UQ", "ES"], ["UQ", "IT"], ["UQ", "DK"], ["UQ", "SE"], ["UQ", "BE"], ["UQ", "NL"]]
    },
    {
      env: "STG",
      category: "minor",
      items: [["UQ", "AT"], ["UQ", "FI"], ["UQ", "GR"], ["UQ", "LU"], ["UQ", "IE"], ["UQ", "PL"], ["UQ", "PT"], ["UQ", "SI"], ["UQ", "SK"], ["UQ", "LT"], ["UQ", "LV"], ["UQ", "EE"], ["UQ", "CZ"], ["UQ", "HU"], ["UQ", "RO"], ["UQ", "BG"], ["UQ", "HR"]]
    },
    {
      env: "STG",
      category: "CA - AU",
      items: [["UQ", "CA"], ["UQ", "AU"]]
    },
    {
      env: "STG",
      category: "asean - wave2.0",
      items: [["UQ", "IN"], ["UQ", "ID"], ["UQ", "VN"], ["UQ", "MY"]]
    },
    {
      env: "STG",
      category: "wave1.5",
      items: [["UQ", "TH"], ["UQ", "SG"], ["UQ", "PH"]]
    },
    {
      env: "PROD",
      category: "common",
      items: [["UQ", "JP"], ["PLST", "JP"], ["GU", "JP"], ["UQ", "US"], ["GU", "US"], ["UQ", "KR"]]
    },
    {
      env: "PROD",
      category: "major",
      items: [["UQ", "UK"], ["UQ", "FR"], ["UQ", "DE"], ["UQ", "ES"], ["UQ", "IT"], ["UQ", "DK"], ["UQ", "SE"], ["UQ", "BE"], ["UQ", "NL"]]
    },
    {
      env: "PROD",
      category: "minor",
      items: [["UQ", "AT"], ["UQ", "FI"], ["UQ", "GR"], ["UQ", "LU"], ["UQ", "IE"], ["UQ", "PL"], ["UQ", "PT"], ["UQ", "SI"], ["UQ", "SK"], ["UQ", "LT"], ["UQ", "LV"], ["UQ", "EE"], ["UQ", "CZ"], ["UQ", "HU"], ["UQ", "RO"], ["UQ", "BG"], ["UQ", "HR"]]
    },
        {
      env: "PROD",
      category: "CA - AU",
      items: [["UQ", "CA"], ["UQ", "AU"]]
    },
    {
      env: "PROD",
      category: "asean - wave2.0",
      items: [["UQ", "IN"], ["UQ", "ID"], ["UQ", "VN"], ["UQ", "MY"]]
    },
    {
      env: "PROD",
      category: "wave1.5",
      items: [["UQ", "TH"], ["UQ", "SG"], ["UQ", "PH"]]
    }
  ];

  const defaultEntryBlueprints = defaultEntrySeeds.flatMap((seed) =>
    seed.items.map(([brand, region]) => ({
      env: seed.env,
      category: seed.category,
      brand,
      region,
      title: `${brand}_${region}`
    }))
  );

  window.URL_SAVER_DEFAULT_PROFILE = {
    id: "default",
    name: "Default",
    spaWebRoot,
    spaWebPath,
    regionLanguageMapper,
    defaultEntryBlueprints
  };
})(window);

