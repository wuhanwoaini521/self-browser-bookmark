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

const ACTIVE_PROFILE_KEY = "activeProfileId";
const LEGACY_SAVED_URLS_KEY = "savedUrls";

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

        const modal = document.createElement("div");
        modal.style.position = "fixed";
        modal.style.top = "50%";
        modal.style.left = "50%";
        modal.style.width = "80%";
        modal.style.transform = "translate(-50%, -50%)";
        modal.style.backgroundColor = "white";
        modal.style.padding = "20px";
        modal.style.borderRadius = "5px";
        modal.style.boxShadow = "0 0 10px rgba(0,0,0,0.5)";
        modal.style.zIndex = "1000";

        const titleLabel = document.createElement("label");
        titleLabel.textContent = "标题:";
        titleLabel.style.display = "block";
        modal.appendChild(titleLabel);

        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.value = item.title;
        titleInput.style.width = "100%";
        titleInput.style.marginBottom = "10px";
        modal.appendChild(titleInput);

        const urlLabel = document.createElement("label");
        urlLabel.textContent = "链接:";
        urlLabel.style.display = "block";
        modal.appendChild(urlLabel);

        const urlInput = document.createElement("input");
        urlInput.type = "text";
        urlInput.value = item.url;
        urlInput.style.width = "100%";
        urlInput.style.marginBottom = "10px";
        modal.appendChild(urlInput);

        const buttons = document.createElement("div");
        buttons.style.textAlign = "right";

        const confirmBtn = document.createElement("button");
        confirmBtn.textContent = "确认";
        confirmBtn.style.marginRight = "10px";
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
          document.body.removeChild(modal);
        };
        buttons.appendChild(confirmBtn);

        const cancelBtn = document.createElement("button");
        cancelBtn.textContent = "取消";
        cancelBtn.onclick = () => {
          document.body.removeChild(modal);
        };
        buttons.appendChild(cancelBtn);

        modal.appendChild(buttons);
        document.body.appendChild(modal);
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
          setCookieBtn.textContent = "发送消息失败 ?";
          setCookieBtn.disabled = true;
          setTimeout(() => {
            setCookieBtn.textContent = "Inject Cookie";
            setCookieBtn.disabled = false;
          }, 2000);
          return;
        }

        if (response && response.success) {
          setCookieBtn.textContent = "设置成功 ?";
          setCookieBtn.disabled = true;
          setTimeout(() => {
            setCookieBtn.textContent = "Inject Cookie";
            setCookieBtn.disabled = false;
          }, 3000);
        } else {
          console.error("Background 设置 Cookie 失败:", response && response.error);
          setCookieBtn.textContent = "设置失败 ?";
          setTimeout(() => {
            setCookieBtn.textContent = "Inject Cookie";
          }, 3000);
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
  initializeActiveProfile(loadAllEntries);
  setupCookieInjection();
  setupTabs();
});
