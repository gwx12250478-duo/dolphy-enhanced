const translations = {
  zh: {
    eyebrow: "iPhone 参考工具", title: "Dolphy，装进口袋。", lead: "查询 NFC/RFID 卡片标准，并生成安全密码。添加到主屏幕后，首次访问后也可离线使用。",
    limitsTitle: "网页版本的限制", limitsBody: "这是资料查询伴侣，不是 Android 应用。iPhone Safari 无法通过本页面读取 NFC 卡、控制蓝牙/红外/USB 硬件或运行 Android 插件。",
    catalogTab: "卡片资料", passwordTab: "密码生成", installTab: "添加到主屏幕", reference: "参考数据库", catalogTitle: "NFC / RFID 卡片目录",
    searchPlaceholder: "搜索名称、标准、ATQA、SAK、AID…", allCategories: "全部", loading: "正在载入卡片目录…",
    resultCount: "{count} 条", noResults: "没有找到匹配的卡片。", offlineError: "卡片数据暂不可用，请联网重新载入一次。",
    offlineTool: "离线工具", passwordTitle: "安全密码生成器", passwordDescription: "在本设备上生成随机密码。本页面不会上传或保存密码。",
    lengthLabel: "密码长度", generate: "生成密码", passwordPlaceholder: "点击“生成密码”", copy: "复制", copied: "已复制到剪贴板。", copyError: "无法复制，请长按选择密码。", cryptoUnavailable: "安全随机数不可用，请通过 HTTPS 打开页面。",
    offlineReady: "可安装网页应用", installTitle: "将 Dolphy Web 添加到 iPhone", stepOneTitle: "使用 Safari 打开本页", stepOneBody: "请在 iPhone 上使用 Safari；其他浏览器可能不显示添加到主屏幕选项。",
    stepTwoTitle: "点击“分享”", stepTwoBody: "点击屏幕底部的分享按钮。", stepThreeTitle: "选择“添加到主屏幕”", stepThreeBody: "确认名称后点击“添加”。首次访问后，目录和密码生成器也可离线使用。",
    sourceLabel: "数据来源：", footerNote: "仅供资料查询及获授权的研究使用。不访问硬件。",
    categories: { storage: "存储卡", transit: "交通卡", payment: "支付", access: "门禁", identity: "身份识别", secure: "安全型卡片", tag: "标签", other: "其他" },
    fields: { standard: "标准", frequency: "频率", memory: "容量", security: "安全性", atqa: "ATQA", sak: "SAK", aid: "AID" }
  },
  en: {
    eyebrow: "iPhone-friendly reference tools", title: "Dolphy, in your pocket.", lead: "Look up NFC/RFID card standards and generate a strong password. Add this page to your Home Screen and keep it available offline.",
    limitsTitle: "Web edition limits", limitsBody: "This is a reference companion, not the Android app. iPhone Safari cannot use this page to scan NFC cards, control Bluetooth/IR/USB hardware, or run Android plugins.",
    catalogTab: "Card catalog", passwordTab: "Password", installTab: "Add to Home Screen", reference: "Reference database", catalogTitle: "NFC / RFID card catalog",
    searchPlaceholder: "Search name, standard, ATQA, SAK, AID…", allCategories: "All", loading: "Loading card catalog…",
    resultCount: "{count} cards", noResults: "No matching cards found.", offlineError: "Card data is unavailable. Reconnect and reload the page once.",
    offlineTool: "Offline tool", passwordTitle: "Secure password generator", passwordDescription: "Generate a random password on this device. It is not uploaded or saved by this page.",
    lengthLabel: "Password length", generate: "Generate password", passwordPlaceholder: "Tap “Generate password”", copy: "Copy", copied: "Copied to clipboard.", copyError: "Could not copy. Press and hold to select the password.", cryptoUnavailable: "Secure random numbers are unavailable. Open this page over HTTPS.",
    offlineReady: "Installable web app", installTitle: "Add Dolphy Web to your iPhone", stepOneTitle: "Open this page in Safari", stepOneBody: "Use Safari on your iPhone; other browsers may not offer the Home Screen option.",
    stepTwoTitle: "Tap Share", stepTwoBody: "Tap the Share button at the bottom of the screen.", stepThreeTitle: "Choose “Add to Home Screen”", stepThreeBody: "Confirm the name, then tap Add. The catalog and generator will also work offline after the first visit.",
    sourceLabel: "Data source:", footerNote: "For reference and authorized research only. No hardware access.",
    categories: { storage: "Storage", transit: "Transit", payment: "Payment", access: "Access", identity: "Identity", secure: "Secure", tag: "Tag", other: "Other" },
    fields: { standard: "Standard", frequency: "Frequency", memory: "Memory", security: "Security", atqa: "ATQA", sak: "SAK", aid: "AID" }
  }
};

const state = { language: "zh", cards: [], cardTranslations: null, category: "" };
const byId = (id) => document.getElementById(id);
const text = (key) => translations[state.language][key] ?? translations.zh[key] ?? key;

function setLanguage(language) {
  state.language = language;
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = text(element.dataset.i18n);
    if (value) element.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = text(element.dataset.i18nPlaceholder);
  });
  byId("language-toggle").textContent = language === "zh" ? "中文" : "EN";
  byId("language-toggle").setAttribute("aria-label", language === "zh" ? "切换到英文" : "Switch to Chinese");
  byId("clear-search").setAttribute("aria-label", language === "zh" ? "清除搜索" : "Clear search");
  byId("category-filters").setAttribute("aria-label", language === "zh" ? "按类别筛选" : "Filter by category");
  document.querySelector(".view-tabs").setAttribute("aria-label", language === "zh" ? "工具" : "Tools");
  renderCategories();
  renderCards();
  updateCount();
}

function translatedCategory(category) {
  return translations[state.language].categories[category] ?? category;
}

function localizedCard(card) {
  if (state.language !== "zh" || !state.cardTranslations) return card;
  const translated = state.cardTranslations.cards[card.id] ?? [];
  const fields = state.cardTranslations.fields;
  return {
    ...card,
    name: translated[0] ?? card.name,
    notes: translated[1] ?? card.notes,
    standard: fields.standard[card.standard] ?? card.standard,
    freq: fields.freq[card.freq] ?? card.freq,
    memory: fields.memory[card.memory] ?? card.memory,
    security: fields.security[card.security] ?? card.security
  };
}

function searchableValues(card) {
  const localized = localizedCard(card);
  return [
    card.name, card.category, card.standard, card.freq, card.memory, card.security, card.atqa, card.sak, card.aid, card.notes,
    localized.name, translatedCategory(card.category), localized.standard, localized.freq, localized.memory, localized.security, localized.notes
  ]
    .filter(Boolean).join(" ").toLocaleLowerCase();
}

function renderCategories() {
  const container = byId("category-filters");
  container.replaceChildren();
  const categories = [...new Set(state.cards.map((card) => card.category))].sort();
  const options = [["", text("allCategories")], ...categories.map((category) => [category, translatedCategory(category)])];
  options.forEach(([value, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `category-chip${state.category === value ? " is-active" : ""}`;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(state.category === value));
    button.addEventListener("click", () => {
      state.category = value;
      renderCategories();
      renderCards();
      updateCount();
    });
    container.append(button);
  });
}

function makeTechnicalField(label, value) {
  const wrapper = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  if (["ATQA", "SAK", "AID"].includes(label)) description.className = "code";
  wrapper.append(term, description);
  return wrapper;
}

function makeCard(card) {
  card = localizedCard(card);
  const details = document.createElement("details");
  details.className = "card-item";
  const summary = document.createElement("summary");
  const symbol = document.createElement("span");
  symbol.className = "card-symbol";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = "▣";
  const title = document.createElement("span");
  title.className = "card-title";
  const name = document.createElement("strong");
  name.textContent = card.name;
  const standard = document.createElement("small");
  standard.textContent = card.standard || translatedCategory(card.category);
  const chevron = document.createElement("span");
  chevron.className = "card-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.textContent = "⌄";
  title.append(name, standard);
  summary.append(symbol, title, chevron);

  const content = document.createElement("div");
  content.className = "card-details";
  const fields = [
    ["standard", card.standard], ["frequency", card.freq], ["memory", card.memory],
    ["security", card.security], ["atqa", card.atqa], ["sak", card.sak], ["aid", card.aid]
  ].filter(([, value]) => value);
  if (fields.length) {
    const list = document.createElement("dl");
    list.className = "technical-list";
    fields.forEach(([key, value]) => list.append(makeTechnicalField(translations[state.language].fields[key], value)));
    content.append(list);
  }
  if (card.notes) {
    const note = document.createElement("p");
    note.className = "card-notes";
    note.textContent = card.notes;
    content.append(note);
  }
  details.append(summary, content);
  return details;
}

function matchingCards() {
  const query = byId("card-search").value.trim().toLocaleLowerCase();
  return state.cards.filter((card) => {
    return (!state.category || card.category === state.category) && (!query || searchableValues(card).includes(query));
  });
}

function updateCount(count = matchingCards().length) {
  byId("result-count").textContent = text("resultCount").replace("{count}", String(count));
}

function renderCards() {
  const list = byId("card-list");
  if (!state.cards.length) return;
  const results = matchingCards();
  list.replaceChildren();
  if (results.length) {
    results.forEach((card) => list.append(makeCard(card)));
  } else {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = text("noResults");
    list.append(empty);
  }
}

function randomBelow(max) {
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const bytes = new Uint32Array(1);
  do {
    crypto.getRandomValues(bytes);
  } while (bytes[0] >= limit);
  return bytes[0] % max;
}

function generatePassword(length) {
  const groups = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!#$%&()*+,-./:;=?@[]^_{|}~"];
  const alphabet = groups.join("");
  let result;
  do {
    result = Array.from({ length }, () => alphabet[randomBelow(alphabet.length)]).join("");
  } while (!groups.every((group) => [...result].some((character) => group.includes(character))));
  return result;
}

function initNavigation() {
  document.querySelectorAll(".view-tab").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".view-tab").forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle("is-active", active);
        if (active) tab.setAttribute("aria-current", "page");
        else tab.removeAttribute("aria-current");
      });
      document.querySelectorAll("[data-panel]").forEach((panel) => {
        const active = panel.dataset.panel === button.dataset.view;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });
}

async function loadCards() {
  try {
    const [response, translationResponse] = await Promise.all([
      fetch("./data/cards.json"),
      fetch("./cards.zh.json")
    ]);
    if (!response.ok) throw new Error(`Card data request failed: ${response.status}`);
    if (!translationResponse.ok) throw new Error(`Chinese translations request failed: ${translationResponse.status}`);
    const [file, translations] = await Promise.all([response.json(), translationResponse.json()]);
    if (!Array.isArray(file.cards)) throw new Error("Card data is missing its cards list");
    if (!translations.cards || !translations.fields) throw new Error("Chinese card translations are incomplete");
    state.cards = file.cards;
    state.cardTranslations = translations;
    renderCategories();
    renderCards();
    updateCount();
  } catch (error) {
    console.error(error);
    byId("card-list").textContent = text("offlineError");
    byId("result-count").textContent = "—";
  }
}

function initPasswordGenerator() {
  byId("generate-password").addEventListener("click", () => {
    try {
      const password = generatePassword(Number(byId("password-length").value));
      byId("password-result").textContent = password;
      byId("password-result").removeAttribute("data-i18n");
      byId("copy-password").disabled = false;
      byId("password-status").textContent = "";
    } catch (error) {
      console.error(error);
      byId("password-status").textContent = text("cryptoUnavailable");
    }
  });
  byId("copy-password").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(byId("password-result").textContent);
      byId("password-status").textContent = text("copied");
    } catch (error) {
      console.error(error);
      byId("password-status").textContent = text("copyError");
    }
  });
}

function init() {
  setLanguage(state.language);
  initNavigation();
  initPasswordGenerator();
  loadCards();
  byId("card-search").addEventListener("input", () => {
    byId("clear-search").hidden = !byId("card-search").value;
    renderCards();
    updateCount();
  });
  byId("clear-search").addEventListener("click", () => {
    byId("card-search").value = "";
    byId("clear-search").hidden = true;
    renderCards();
    updateCount();
    byId("card-search").focus();
  });
  byId("language-toggle").addEventListener("click", () => {
    state.language = state.language === "zh" ? "en" : "zh";
    setLanguage(state.language);
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch((error) => console.error("Service worker registration failed:", error));
  }
}

document.addEventListener("DOMContentLoaded", init);
