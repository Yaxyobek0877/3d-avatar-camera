/* =========================================================================
 * i18n.js — lightweight locale helper for classic <script> tags (no bundler)
 * Locales register on window.VK_LOCALES; fallback is Uzbek (original UI).
 * ========================================================================= */
(function (global) {
  const STORAGE_KEY = "vkamera-lang";
  const FALLBACK = "uz";
  const SUPPORTED = ["uz", "en", "pt-BR"];

  function normalize(code) {
    if (!code) return FALLBACK;
    const raw = String(code).trim();
    if (SUPPORTED.includes(raw)) return raw;
    const lower = raw.toLowerCase();
    if (lower.startsWith("pt")) return "pt-BR";
    if (lower.startsWith("en")) return "en";
    if (lower.startsWith("uz")) return "uz";
    return FALLBACK;
  }

  function detect() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalize(saved);
    } catch (_) {}
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || FALLBACK;
    return normalize(nav);
  }

  let locale = detect();

  function catalog(code) {
    const all = global.VK_LOCALES || {};
    return all[code] || all[FALLBACK] || {};
  }

  function t(key, vars) {
    const primary = catalog(locale);
    const fallback = catalog(FALLBACK);
    let str = primary[key] ?? fallback[key] ?? key;
    if (vars && typeof vars === "object") {
      for (const k of Object.keys(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
      }
    }
    return str;
  }

  function apply(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      el.textContent = t(key);
    });
    scope.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (!key) return;
      el.innerHTML = t(key);
    });
    scope.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (!key) return;
      el.setAttribute("title", t(key));
    });
    document.title = t("doc.title");
    document.documentElement.lang = locale === "pt-BR" ? "pt-BR" : locale;
  }

  function setLocale(code, opts) {
    locale = normalize(code);
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch (_) {}
    apply();
    const silent = opts && opts.silent;
    if (!silent) {
      global.dispatchEvent(new CustomEvent("vkamera:locale", { detail: { locale } }));
    }
    return locale;
  }

  global.I18n = {
    t,
    apply,
    setLocale,
    getLocale: () => locale,
    supported: SUPPORTED.slice(),
    FALLBACK,
  };
})(window);
