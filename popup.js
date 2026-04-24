// popup.js

const saveBtn = document.getElementById("saveBtn");
const envSelect = document.getElementById("envSelect");
const profileSelect = document.getElementById("profileSelect");

const emptySTG = document.getElementById("emptySTG");
const emptyPROD = document.getElementById("emptyPROD");

const catsSTG = document.getElementById("catsSTG");
const catsPROD = document.getElementById("catsPROD");

const clearENV = document.getElementById("clearAll");
const batchOpenSTGBtn = document.getElementById("batchOpenSTG");
const batchOpenPRODBtn = document.getElementById("batchOpenPROD");
const batchClearSTGBtn = document.getElementById("batchClearSTG");
const batchClearPRODBtn = document.getElementById("batchClearPROD");
const batchOpenWrapSTG = document.getElementById("batchOpenWrapSTG");
const batchOpenWrapPROD = document.getElementById("batchOpenWrapPROD");
const batchOpenCountSTG = document.getElementById("batchOpenCountSTG");
const batchOpenCountPROD = document.getElementById("batchOpenCountPROD");
const heroTime = document.getElementById("heroTime");
const heroWeekday = document.getElementById("heroWeekday");
const heroDate = document.getElementById("heroDate");
const heroProfile = document.getElementById("heroProfile");
const popupShell = document.querySelector(".popup-shell");
const themeDarkBtn = document.getElementById("themeDarkBtn");
const themeLightBtn = document.getElementById("themeLightBtn");
const openSidePanelBtn = document.getElementById("openSidePanelBtn");

const ACTIVE_PROFILE_KEY = "activeProfileId";
const LEGACY_SAVED_URLS_KEY = "savedUrls";
const THEME_MODE_KEY = "popupThemeMode";

const PIXEL_GLYPHS = {
  "0": [
    "01110",
    "10001",
    "10011",
    "10101",
    "11001",
    "10001",
    "01110"
  ],
  "1": [
    "00100",
    "01100",
    "00100",
    "00100",
    "00100",
    "00100",
    "01110"
  ],
  "2": [
    "01110",
    "10001",
    "00001",
    "00010",
    "00100",
    "01000",
    "11111"
  ],
  "3": [
    "11110",
    "00001",
    "00001",
    "01110",
    "00001",
    "00001",
    "11110"
  ],
  "4": [
    "00010",
    "00110",
    "01010",
    "10010",
    "11111",
    "00010",
    "00010"
  ],
  "5": [
    "11111",
    "10000",
    "10000",
    "11110",
    "00001",
    "00001",
    "11110"
  ],
  "6": [
    "01110",
    "10000",
    "10000",
    "11110",
    "10001",
    "10001",
    "01110"
  ],
  "7": [
    "11111",
    "00001",
    "00010",
    "00100",
    "01000",
    "01000",
    "01000"
  ],
  "8": [
    "01110",
    "10001",
    "10001",
    "01110",
    "10001",
    "10001",
    "01110"
  ],
  "9": [
    "01110",
    "10001",
    "10001",
    "01111",
    "00001",
    "00001",
    "01110"
  ],
  ":": [
    "0",
    "1",
    "0",
    "0",
    "1",
    "0",
    "0"
  ]
};

let activeProfileId = window.URL_SAVER_DEFAULT_PROFILE_ID || "default";
const selectedEntryKeys = new Set();

function normalizeEntries(rawValue) {
  if (Array.isArray(rawValue)) {
    return rawValue;
  }

  if (typeof rawValue === "string") {
    try {
      const parsed = JSON.parse(rawValue);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      console.warn("savedUrls parse failed:", error);
    }
  }

  return [];
}

function getProfilesMap() {
  return window.URL_SAVER_PROFILES || {};
}

function resolveProfileId(profileId) {
  const profiles = getProfilesMap();
  if (profileId && profiles[profileId]) {
    return profileId;
  }

  const defaultId = window.URL_SAVER_DEFAULT_PROFILE_ID;
  if (defaultId && profiles[defaultId]) {
    return defaultId;
  }

  const firstId = Object.keys(profiles)[0];
  return firstId || "default";
}

function getCurrentProfile() {
  const profile = window.getUrlSaverProfile && window.getUrlSaverProfile(activeProfileId);
  if (profile) {
    return profile;
  }

  return {
    id: "default",
    name: "Default",
    spaWebRoot: {},
    spaWebPath: {},
    regionLanguageMapper: {},
    defaultEntryBlueprints: []
  };
}

function getCurrentProfileName() {
  const profile = getCurrentProfile();
  return profile.name || profile.id || "Default";
}

function setThemeMode(mode) {
  const nextMode = mode === "light" ? "light" : "dark";
  document.body.dataset.theme = nextMode;

  if (themeDarkBtn) {
    themeDarkBtn.classList.toggle("active", nextMode === "dark");
  }
  if (themeLightBtn) {
    themeLightBtn.classList.toggle("active", nextMode === "light");
  }
}

function renderPixelTime(timeLabel) {
  if (!heroTime) {
    return;
  }

  heroTime.innerHTML = "";
  Array.from(timeLabel).forEach((char) => {
    const pattern = PIXEL_GLYPHS[char];
    if (!pattern) {
      return;
    }

    const digit = document.createElement("div");
    digit.className = `pixel-digit${char === ":" ? " is-colon" : ""}`;
    pattern.forEach((row) => {
      Array.from(row).forEach((cell) => {
        const dot = document.createElement("span");
        dot.className = `pixel-dot${cell === "1" ? " on" : ""}`;
        digit.appendChild(dot);
      });
    });
    heroTime.appendChild(digit);
  });
}

function getSavedUrlsKey(profileId) {
  if (window.getSavedUrlsStorageKey) {
    return window.getSavedUrlsStorageKey(profileId);
  }
  return `savedUrls::${profileId}`;
}

function constructUrl(env, brand, region, profile) {
  const currentProfile = profile || getCurrentProfile();
  const baseUrl = currentProfile.spaWebRoot?.[env]?.[brand];
  const path = currentProfile.spaWebPath?.[region.toUpperCase()];
  const languages = currentProfile.regionLanguageMapper?.[region.toLowerCase()] || "en";
  const firstLanguage = (languages.split(",")[0] || "en").trim();

  if (!baseUrl || !path) {
    return "";
  }

  return `${baseUrl}${path}${firstLanguage}`;
}

function buildDefaultEntries(profileId) {
  const profile = window.getUrlSaverProfile && window.getUrlSaverProfile(profileId);
  if (!profile || !Array.isArray(profile.defaultEntryBlueprints)) {
    return [];
  }

  return profile.defaultEntryBlueprints
    .map((item) => ({
      env: item.env,
      category: item.category,
      url: constructUrl(item.env, item.brand, item.region, profile),
      title: item.title
    }))
    .filter((item) => !!item.url);
}

function renderHeroClock() {
  if (!heroTime && !heroWeekday && !heroDate) {
    return;
  }

  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const dateLabel = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const timeLabel = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  renderPixelTime(timeLabel);
  if (heroWeekday) {
    heroWeekday.textContent = weekday;
  }
  if (heroDate) {
    heroDate.textContent = dateLabel;
  }
}

function updateHeroProfile() {
  if (!heroProfile) {
    return;
  }

  heroProfile.textContent = `profile ${getCurrentProfileName()}`;
}

function startHeroDisplay() {
  renderHeroClock();
  updateHeroProfile();
  window.setInterval(renderHeroClock, 30 * 1000);
}

function populateProfileSelect() {
  if (!profileSelect) {
    return;
  }

  const profiles = getProfilesMap();
  const profileIds = Object.keys(profiles);

  profileSelect.innerHTML = "";
  profileIds.forEach((profileId) => {
    const option = document.createElement("option");
    option.value = profileId;
    option.textContent = profiles[profileId].name || profileId;
    profileSelect.appendChild(option);
  });

  const resolved = resolveProfileId(activeProfileId);
  activeProfileId = resolved;
  profileSelect.value = resolved;
  updateHeroProfile();
}

function shouldMigrateLegacySavedUrlsCompat(legacyEntries, scopedEntries) {
  if (window.shouldMigrateLegacySavedUrls) {
    return window.shouldMigrateLegacySavedUrls(legacyEntries, scopedEntries);
  }

  return Array.isArray(legacyEntries) &&
    legacyEntries.length > 0 &&
    (!Array.isArray(scopedEntries) || scopedEntries.length === 0);
}

function migrateLegacySavedUrlsIfNeeded(profileId, done) {
  const scopedKey = getSavedUrlsKey(profileId);
  const defaults = {};
  defaults[LEGACY_SAVED_URLS_KEY] = null;
  defaults[scopedKey] = [];

  chrome.storage.local.get(defaults, (data) => {
    const legacyRaw = data[LEGACY_SAVED_URLS_KEY];
    const scopedRaw = data[scopedKey];
    const legacyEntries = normalizeEntries(legacyRaw);
    const scopedEntries = normalizeEntries(scopedRaw);

    if (!shouldMigrateLegacySavedUrlsCompat(legacyEntries, scopedEntries)) {
      if (legacyRaw !== null && legacyEntries.length === 0) {
        chrome.storage.local.remove(LEGACY_SAVED_URLS_KEY, done);
        return;
      }
      done();
      return;
    }

    const updateData = {};
    updateData[scopedKey] = legacyEntries;

    chrome.storage.local.set(updateData, () => {
      chrome.storage.local.remove(LEGACY_SAVED_URLS_KEY, done);
    });
  });
}

function getEntryKey(entry) {
  return `${entry.env}::${entry.category}::${entry.url}`;
}

function cleanupSelectedEntryKeys(allEntries) {
  const allKeys = new Set(allEntries.map(getEntryKey));
  Array.from(selectedEntryKeys).forEach((key) => {
    if (!allKeys.has(key)) {
      selectedEntryKeys.delete(key);
    }
  });
}

function getSelectedEntriesByEnv(env, entries) {
  return entries.filter((entry) => entry.env === env && selectedEntryKeys.has(getEntryKey(entry)));
}

function refreshBatchOpenUI(env, entries) {
  const wrap = env === "STG" ? batchOpenWrapSTG : batchOpenWrapPROD;
  const countEl = env === "STG" ? batchOpenCountSTG : batchOpenCountPROD;
  if (!wrap || !countEl) {
    return;
  }

  const selectedCount = getSelectedEntriesByEnv(env, entries).length;
  if (selectedCount > 0) {
    wrap.style.display = "block";
    countEl.textContent = `已勾选 ${selectedCount} 条`;
    return;
  }

  wrap.style.display = "none";
  countEl.textContent = "";
}

function closeModal(overlay) {
  if (overlay && overlay.parentNode) {
    overlay.parentNode.removeChild(overlay);
  }
}

function flashButtonState(button, text, className, duration) {
  if (!button) {
    return;
  }

  const originalText = button.dataset.originalText || button.textContent;
  button.dataset.originalText = originalText;
  button.textContent = text;
  button.disabled = true;
  button.classList.remove("is-success", "is-error");
  if (className) {
    button.classList.add(className);
  }

  window.setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
    button.classList.remove("is-success", "is-error");
  }, duration);
}

function setupPointerGlow() {
  if (!popupShell) {
    return;
  }

  let lastX = null;
  let lastY = null;

  const updateGlow = (event) => {
    const rect = popupShell.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const deltaX = lastX === null ? 0 : event.clientX - lastX;
    const deltaY = lastY === null ? 0 : event.clientY - lastY;
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
    const speed = Math.min(Math.hypot(deltaX, deltaY), 26);
    const trailOpacity = Math.min(0.82, 0.18 + speed / 34);
    const trailScale = Math.min(1.22, 0.72 + speed / 52);

    popupShell.style.setProperty("--glow-x", `${Math.max(0, Math.min(100, x))}%`);
    popupShell.style.setProperty("--glow-y", `${Math.max(0, Math.min(100, y))}%`);
    popupShell.style.setProperty("--glow-angle", `${Number.isFinite(angle) ? angle : 0}deg`);
    popupShell.style.setProperty("--trail-opacity", trailOpacity.toFixed(2));
    popupShell.style.setProperty("--trail-scale", trailScale.toFixed(2));
    popupShell.style.setProperty("--glow-opacity", `${Math.min(0.96, 0.7 + speed / 90)}`);
    lastX = event.clientX;
    lastY = event.clientY;
  };

  popupShell.addEventListener("mousemove", updateGlow);
  popupShell.addEventListener("mouseenter", updateGlow);
  popupShell.addEventListener("mouseleave", () => {
    popupShell.style.setProperty("--trail-opacity", "0");
    popupShell.style.setProperty("--trail-scale", "0.7");
    popupShell.style.setProperty("--glow-opacity", "0.72");
    lastX = null;
    lastY = null;
  });
}

function setupFrameActions() {
  if (themeDarkBtn) {
    themeDarkBtn.addEventListener("click", () => {
      chrome.storage.local.set({ [THEME_MODE_KEY]: "dark" }, () => {
        setThemeMode("dark");
      });
    });
  }

  if (themeLightBtn) {
    themeLightBtn.addEventListener("click", () => {
      chrome.storage.local.set({ [THEME_MODE_KEY]: "light" }, () => {
        setThemeMode("light");
      });
    });
  }
}

function initializeTheme() {
  chrome.storage.local.get({ [THEME_MODE_KEY]: "dark" }, (data) => {
    setThemeMode(data[THEME_MODE_KEY]);
  });
}

function openSelectedEntries(env, entries) {
  const selectedEntries = getSelectedEntriesByEnv(env, entries);
  selectedEntries.forEach((entry) => {
    chrome.tabs.create({ url: entry.url, active: false });
  });
}

function clearSelectedEntriesByEnv(env) {
  Array.from(selectedEntryKeys).forEach((key) => {
    if (key.startsWith(`${env}::`)) {
      selectedEntryKeys.delete(key);
    }
  });
}

function renderSection(env, entries) {
  const container = env === "STG" ? catsSTG : catsPROD;
  const emptyEl = env === "STG" ? emptySTG : emptyPROD;

  container.innerHTML = "";

  if (!entries || entries.length === 0) {
    emptyEl.style.display = "block";
    return;
  }
  emptyEl.style.display = "none";

  const categories = Array.from(new Set(entries.map((item) => item.category)));

  categories.forEach((category) => {
    const catHeader = document.createElement("div");
    catHeader.textContent = category;
    catHeader.className = "cat-header";
    container.appendChild(catHeader);

    const ul = document.createElement("ul");
    const itemsOfCat = entries.filter((item) => item.category === category);

    itemsOfCat.forEach((item) => {
      const li = document.createElement("li");
      const entryKey = getEntryKey(item);

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = selectedEntryKeys.has(entryKey);
      checkbox.addEventListener("click", (e) => {
        e.stopPropagation();
      });
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          selectedEntryKeys.add(entryKey);
        } else {
          selectedEntryKeys.delete(entryKey);
        }
        refreshBatchOpenUI(env, entries);
      });
      li.appendChild(checkbox);

      const mainArea = document.createElement("div");
      mainArea.className = "entry-main";
      mainArea.addEventListener("click", () => {
        chrome.tabs.create({ url: item.url });
      });
      li.appendChild(mainArea);

      const envSpan = document.createElement("span");
      envSpan.textContent = item.env;
      envSpan.className = "env-label";
      mainArea.appendChild(envSpan);

      const link = document.createElement("a");
      link.className = "entry-link";
      link.textContent = item.title || item.url;
      link.title = item.title || item.url;
      link.href = "#";
      link.addEventListener("click", (e) => {
        e.preventDefault();
      });
      mainArea.appendChild(link);

      const editBtn = document.createElement("span");
      editBtn.textContent = "Edit";
      editBtn.className = "edit-btn";
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        const overlay = document.createElement("div");
        overlay.className = "edit-modal-overlay";
        overlay.addEventListener("click", (event) => {
          if (event.target === overlay) {
            closeModal(overlay);
          }
        });

        const modal = document.createElement("div");
        modal.className = "edit-modal";
        overlay.appendChild(modal);

        const title = document.createElement("h3");
        title.className = "edit-modal-title";
        title.textContent = "Edit Entry";
        modal.appendChild(title);

        const titleLabel = document.createElement("label");
        titleLabel.textContent = "标题:";
        titleLabel.className = "edit-modal-label";
        modal.appendChild(titleLabel);

        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.value = item.title;
        titleInput.className = "edit-modal-input";
        modal.appendChild(titleInput);

        const urlLabel = document.createElement("label");
        urlLabel.textContent = "链接:";
        urlLabel.className = "edit-modal-label";
        modal.appendChild(urlLabel);

        const urlInput = document.createElement("input");
        urlInput.type = "text";
        urlInput.value = item.url;
        urlInput.className = "edit-modal-input";
        modal.appendChild(urlInput);

        const buttons = document.createElement("div");
        buttons.className = "edit-modal-buttons";

        const confirmBtn = document.createElement("button");
        confirmBtn.textContent = "确认";
        confirmBtn.className = "modal-btn confirm";
        confirmBtn.onclick = () => {
          const newTitle = titleInput.value.trim();
          const newUrl = urlInput.value.trim();
          if (newTitle || newUrl) {
            const updatedEntry = {
              ...item,
              title: newTitle || item.title,
              url: newUrl || item.url
            };

            const storageKey = getSavedUrlsKey(activeProfileId);
            const defaults = {};
            defaults[storageKey] = [];
            chrome.storage.local.get(defaults, (data) => {
              let entries = data[storageKey];
              entries = entries.map((entry) =>
                entry.env === item.env && entry.category === item.category && entry.url === item.url
                  ? updatedEntry
                  : entry
              );
              const updateData = {};
              updateData[storageKey] = entries;
              chrome.storage.local.set(updateData, () => {
                updateAndRender(entries);
              });
            });
          }
          closeModal(overlay);
        };
        buttons.appendChild(confirmBtn);

        const cancelBtn = document.createElement("button");
        cancelBtn.textContent = "取消";
        cancelBtn.className = "modal-btn";
        cancelBtn.onclick = () => {
          closeModal(overlay);
        };
        buttons.appendChild(cancelBtn);

        modal.appendChild(buttons);
        document.body.appendChild(overlay);
        titleInput.focus();
      });
      li.appendChild(editBtn);

      const delBtn = document.createElement("span");
      delBtn.textContent = "Del";
      delBtn.className = "del-btn";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeEntry(env, item);
      });
      li.appendChild(delBtn);

      ul.appendChild(li);
    });

    container.appendChild(ul);
  });
}

function loadAllEntries() {
  const storageKey = getSavedUrlsKey(activeProfileId);

  migrateLegacySavedUrlsIfNeeded(activeProfileId, () => {
    const defaults = {};
    defaults[storageKey] = [];

    chrome.storage.local.get(defaults, (data) => {
      let entries = normalizeEntries(data[storageKey]);

      if (!entries || entries.length === 0) {
        entries = buildDefaultEntries(activeProfileId);
        const updateData = {};
        updateData[storageKey] = entries;
        chrome.storage.local.set(updateData, () => {
          updateAndRender(entries);
        });
      } else {
        updateAndRender(entries);
      }
    });
  });
}

function updateAndRender(allEntries) {
  cleanupSelectedEntryKeys(allEntries);
  const stgEntries = allEntries.filter((item) => item.env === "STG");
  const prodEntries = allEntries.filter((item) => item.env === "PROD");

  renderSection("STG", stgEntries);
  renderSection("PROD", prodEntries);
  refreshBatchOpenUI("STG", stgEntries);
  refreshBatchOpenUI("PROD", prodEntries);
}

function saveCurrentUrl() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    const url = tab.url;
    const title = tab.title;
    const env = envSelect.value;
    const category = "other";

    const newEntry = { env, category, url, title };
    const storageKey = getSavedUrlsKey(activeProfileId);
    const defaults = {};
    defaults[storageKey] = [];

    chrome.storage.local.get(defaults, (data) => {
      const entries = normalizeEntries(data[storageKey]);
      const duplicate = entries.some((item) =>
        item.env === newEntry.env &&
        item.category === newEntry.category &&
        item.url === newEntry.url
      );

      if (!duplicate) {
        entries.push(newEntry);
        const updateData = {};
        updateData[storageKey] = entries;
        chrome.storage.local.set(updateData, () => {
          updateAndRender(entries);
        });
      }
    });
  });
}

async function openSidePanel() {
  if (!chrome.sidePanel || typeof chrome.sidePanel.open !== "function") {
    flashButtonState(openSidePanelBtn, "当前浏览器不支持", "is-error", 2000);
    return;
  }

  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    await chrome.sidePanel.open({ windowId: tab.windowId });
    window.close();
  } catch (error) {
    console.error("打开侧边栏失败:", error);
    flashButtonState(openSidePanelBtn, "打开失败", "is-error", 2000);
  }
}

function removeEntry(env, entry) {
  const storageKey = getSavedUrlsKey(activeProfileId);
  const defaults = {};
  defaults[storageKey] = [];

  chrome.storage.local.get(defaults, (data) => {
    let entries = normalizeEntries(data[storageKey]);
    entries = entries.filter((item) =>
      !(item.env === entry.env && item.category === entry.category && item.url === entry.url)
    );

    const updateData = {};
    updateData[storageKey] = entries;
    chrome.storage.local.set(updateData, () => {
      updateAndRender(entries);
    });
  });
}

function clearAllEnv() {
  const storageKey = getSavedUrlsKey(activeProfileId);
  chrome.storage.local.remove(storageKey, () => {
    updateAndRender([]);
  });
}

function setupCookieInjection() {
  const setCookieBtn = document.getElementById("injectCookie");
  if (!setCookieBtn) {
    return;
  }

  setCookieBtn.addEventListener("click", () => {
    const martyFlag = document.getElementById("cookieList").value.trim();

    if (!martyFlag) {
      alert("请先输入 marty_flag");
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs.length) {
        console.error("没有找到任何活动标签");
        return;
      }
      const tab = tabs[0];

      let urlObj;
      try {
        urlObj = new URL(tab.url);
      } catch (e) {
        console.error("无法解析 tab.url:", tab.url, e);
        return;
      }

      const domainWithProtocol = urlObj.origin;
      const pathValue = urlObj.pathname;

      const segments = pathValue.split("/");
      const result = segments.length > 1 && segments[1] ? `/${segments[1]}` : "/";

      const payload = {
        type: "setMartyFlag",
        url: domainWithProtocol,
        name: "marty_flag",
        value: martyFlag,
        path: result,
        secure: true
      };

      chrome.runtime.sendMessage(payload, (response) => {
        if (chrome.runtime.lastError) {
          console.error("消息发送失败:", chrome.runtime.lastError.message);
          flashButtonState(setCookieBtn, "发送消息失败", "is-error", 2000);
          return;
        }

        if (response && response.success) {
          flashButtonState(setCookieBtn, "设置成功", "is-success", 3000);
        } else {
          console.error("Background 设置 Cookie 失败:", response && response.error);
          flashButtonState(setCookieBtn, "设置失败", "is-error", 3000);
        }
      });
    });
  });
}

function setupTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedTab = tab.dataset.tab;
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".content").forEach((content) => content.classList.remove("active"));
      tab.classList.add("active");
      const selectedContent = document.querySelector(`.content.${selectedTab}`);
      if (selectedContent) {
        selectedContent.classList.add("active");
      }
    });
  });
}

function initializeActiveProfile(callback) {
  populateProfileSelect();

  const defaults = {};
  defaults[ACTIVE_PROFILE_KEY] = resolveProfileId(window.URL_SAVER_DEFAULT_PROFILE_ID);

  chrome.storage.local.get(defaults, (data) => {
    activeProfileId = resolveProfileId(data[ACTIVE_PROFILE_KEY]);

    if (profileSelect) {
      profileSelect.value = activeProfileId;
    }
    updateHeroProfile();

    if (data[ACTIVE_PROFILE_KEY] !== activeProfileId) {
      const updateData = {};
      updateData[ACTIVE_PROFILE_KEY] = activeProfileId;
      chrome.storage.local.set(updateData, callback);
      return;
    }

    callback();
  });
}

function handleProfileChange() {
  const nextProfileId = resolveProfileId(profileSelect.value);
  activeProfileId = nextProfileId;
  selectedEntryKeys.clear();
  updateHeroProfile();

  const updateData = {};
  updateData[ACTIVE_PROFILE_KEY] = nextProfileId;

  chrome.storage.local.set(updateData, () => {
    loadAllEntries();
  });
}

if (profileSelect) {
  profileSelect.addEventListener("change", handleProfileChange);
}

if (clearENV) {
  clearENV.addEventListener("click", clearAllEnv);
}

if (saveBtn) {
  saveBtn.addEventListener("click", saveCurrentUrl);
}

if (openSidePanelBtn) {
  openSidePanelBtn.addEventListener("click", openSidePanel);
}

if (batchOpenSTGBtn) {
  batchOpenSTGBtn.addEventListener("click", () => {
    const storageKey = getSavedUrlsKey(activeProfileId);
    const defaults = {};
    defaults[storageKey] = [];
    chrome.storage.local.get(defaults, (data) => {
      const entries = normalizeEntries(data[storageKey]).filter((item) => item.env === "STG");
      openSelectedEntries("STG", entries);
    });
  });
}

if (batchOpenPRODBtn) {
  batchOpenPRODBtn.addEventListener("click", () => {
    const storageKey = getSavedUrlsKey(activeProfileId);
    const defaults = {};
    defaults[storageKey] = [];
    chrome.storage.local.get(defaults, (data) => {
      const entries = normalizeEntries(data[storageKey]).filter((item) => item.env === "PROD");
      openSelectedEntries("PROD", entries);
    });
  });
}

if (batchClearSTGBtn) {
  batchClearSTGBtn.addEventListener("click", () => {
    clearSelectedEntriesByEnv("STG");
    loadAllEntries();
  });
}

if (batchClearPRODBtn) {
  batchClearPRODBtn.addEventListener("click", () => {
    clearSelectedEntriesByEnv("PROD");
    loadAllEntries();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeTheme();
  startHeroDisplay();
  initializeActiveProfile(loadAllEntries);
  setupCookieInjection();
  setupPointerGlow();
  setupFrameActions();
  setupTabs();
});
