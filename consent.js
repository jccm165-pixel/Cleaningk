/* D2Y DETAILING — BASIC COOKIE CONSENT V2 */

(function () {
  "use strict";

  const KEY = "d2y_cookie_consent_v1";
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;

  const GA_ID = "G-P9PRKTDWB5";
  const ADS_ID = "AW-18642876617";

  window.dataLayer = window.dataLayer || [];

  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));

      if (
        saved &&
        typeof saved.analytics === "boolean" &&
        typeof saved.marketing === "boolean" &&
        typeof saved.timestamp === "number" &&
        saved.timestamp <= Date.now() &&
        Date.now() - saved.timestamp < MAX_AGE
      ) {
        return saved;
      }
    } catch (error) {}

    return null;
  }

  function consentState(analytics, marketing) {
    return {
      analytics_storage: analytics ? "granted" : "denied",
      ad_storage: marketing ? "granted" : "denied",
      ad_user_data: marketing ? "granted" : "denied",
      ad_personalization: marketing ? "granted" : "denied"
    };
  }

  const saved = readConsent();

  let currentConsent = saved || {
    analytics: false,
    marketing: false
  };

  let googleStarted = false;

  window.d2yHasConsent = function (category) {
    return currentConsent[category] === true;
  };

  gtag("consent", "default", {
    ...consentState(
      currentConsent.analytics,
      currentConsent.marketing
    ),
    wait_for_update: 500
  });

  gtag("set", "ads_data_redaction", true);

  function startGoogle() {

    if (googleStarted) return;

    if (
      !currentConsent.analytics &&
      !currentConsent.marketing
    ) {
      return;
    }

    googleStarted = true;

    gtag("js", new Date());

    if (currentConsent.analytics) {

      gtag("config", GA_ID, {
        allow_google_signals: currentConsent.marketing,
        allow_ad_personalization_signals:
          currentConsent.marketing
      });

    }

    if (currentConsent.marketing) {

      gtag("config", ADS_ID);

    }

    const script = document.createElement("script");

    script.async = true;

    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      (currentConsent.analytics ? GA_ID : ADS_ID);

    document.head.appendChild(script);
  }

  /* ANALYTICS EVENTS */

  window.d2yTrackAnalytics = function (eventName, parameters) {

    if (!currentConsent.analytics || !googleStarted) {
      return;
    }

    gtag("event", eventName, {
      ...(parameters || {}),
      send_to: GA_ID
    });

  };

  /* GOOGLE ADS CONVERSIONS */

  window.d2yTrackConversion = function (label, parameters) {

    if (!currentConsent.marketing || !googleStarted) {
      return;
    }

    gtag("event", "conversion", {
      ...(parameters || {}),
      send_to: ADS_ID + "/" + label
    });

  };

  /* REMOVE OPTIONAL COOKIES */

  function removeCookies(analytics, marketing) {

    const cookies = document.cookie.split(";");

    cookies.forEach(function (cookie) {

      const name = cookie.split("=")[0].trim();

      const analyticsCookie =
        /^(_ga($|_)|_gid$|_gat($|_))/.test(name);

      const marketingCookie =
        /^(_gcl_|_gac_|_gads$|_gpi$)/.test(name);

      if (
        (!analytics && analyticsCookie) ||
        (!marketing && marketingCookie)
      ) {

        ["", location.hostname, ".d2y.ie", "d2y.ie"]
          .forEach(function (domain) {

            document.cookie =
              name +
              "=; Max-Age=0; Path=/" +
              (domain ? "; Domain=" + domain : "");

          });

      }

    });

  }

  removeCookies(
    currentConsent.analytics,
    currentConsent.marketing
  );

  startGoogle();

  /* SAVE COOKIE PREFERENCES */

  function saveConsent(analytics, marketing) {

    const previousConsent = currentConsent;

    const requiresReload =
      googleStarted &&
      (
        previousConsent.analytics !== analytics ||
        previousConsent.marketing !== marketing
      );

    currentConsent = {
      analytics: analytics,
      marketing: marketing,
      timestamp: Date.now()
    };

    let persisted = false;

    try {

      localStorage.setItem(
        KEY,
        JSON.stringify(currentConsent)
      );

      persisted = true;

    } catch (error) {}

    gtag(
      "consent",
      "update",
      consentState(analytics, marketing)
    );

    removeCookies(analytics, marketing);

    const banner = document.getElementById(
      "d2y-cookie-banner"
    );

    const settings = document.getElementById(
      "d2y-cookie-settings"
    );

    banner.hidden = true;
    settings.hidden = false;

    if (requiresReload && persisted) {

      window.location.reload();

      return;

    }

    startGoogle();

    settings.focus();

  }

  /* COOKIE BANNER DESIGN */

  function initialiseBanner() {

    if (document.getElementById("d2y-cookie-banner")) {
      return;
    }

    const style = document.createElement("style");

    style.textContent = `

      #d2y-cookie-banner[hidden],
      #d2y-cookie-settings[hidden],
      #d2y-cookie-preferences[hidden] {
        display: none !important;
      }

      #d2y-cookie-banner,
      #d2y-cookie-banner * {
        box-sizing: border-box;
      }

      #d2y-cookie-banner {
        position: fixed;
        bottom: calc(20px + env(safe-area-inset-bottom, 0px));
        left: 20px;
        width: min(460px, calc(100% - 40px));
        background: #10171d;
        color: #ffffff;
        border: 1px solid rgba(166,230,63,.45);
        border-radius: 16px;
        padding: 24px;
        z-index: 99999;
        box-shadow: 0 8px 40px rgba(0,0,0,.45);
        font-family: Arial, sans-serif;
        text-align: left;
      }

      #d2y-cookie-banner h2 {
        color: #ffffff;
        font-size: 20px;
        font-weight: 800;
        margin: 0 0 12px;
      }

      #d2y-cookie-banner p {
        color: #d7dce1;
        font-size: 13px;
        line-height: 1.65;
        margin: 0 0 18px;
      }

      .d2y-cookie-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      #d2y-cookie-banner button {
        cursor: pointer;
        font-family: Arial, sans-serif;
        font-size: 13px;
        font-weight: 800;
        padding: 12px 10px;
        min-height: 44px;
        border-radius: 8px;
        text-transform: none;
      }

      #d2y-cookie-accept,
      #d2y-cookie-reject,
      #d2y-cookie-save {
        background: #a6e63f;
        color: #080c0f;
        border: 1px solid #a6e63f;
      }

      #d2y-cookie-manage {
        grid-column: 1 / -1;
        background: transparent;
        color: #ffffff;
        border: 1px solid #68737c;
      }

      #d2y-cookie-banner button:hover {
        filter: brightness(1.1);
      }

      #d2y-cookie-banner button:focus-visible,
      #d2y-cookie-settings:focus-visible,
      #d2y-cookie-banner a:focus-visible {
        outline: 2px solid #ffffff;
        outline-offset: 3px;
      }

      #d2y-cookie-preferences {
        border-top: 1px solid #36414a;
        margin-top: 18px;
        padding-top: 15px;
      }

      .d2y-cookie-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        margin-bottom: 15px;
        color: #ffffff;
        font-size: 13px;
      }

      .d2y-cookie-option small {
        display: block;
        color: #bfc7ce;
        margin-top: 5px;
        line-height: 1.4;
      }

      .d2y-cookie-option input {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        accent-color: #a6e63f;
        cursor: pointer;
      }

      #d2y-cookie-save {
        width: 100%;
      }

      /* PRIVACY POLICY LINK */

      .d2y-cookie-policy {
        margin-top: 15px;
        text-align: center;
      }

      .d2y-cookie-policy a {
        display: inline-block;
        color: #a6e63f;
        font-size: 12px;
        font-weight: 600;
        text-decoration: underline;
        text-underline-offset: 3px;
        padding: 5px;
      }

      .d2y-cookie-policy a:hover {
        color: #ffffff;
      }

      #d2y-cookie-settings {
        position: fixed;
        bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        left: 12px;
        z-index: 99998;
        background: #10171d;
        color: #a6e63f;
        border: 1px solid #526b30;
        border-radius: 20px;
        padding: 9px 13px;
        font-family: Arial, sans-serif;
        font-size: 11px;
        cursor: pointer;
      }

      @media (max-width: 600px) {

        #d2y-cookie-banner {
          left: 12px;
          bottom: calc(12px + env(safe-area-inset-bottom, 0px));
          width: calc(100% - 24px);
          padding: 20px;
          max-height: 85vh;
          overflow-y: auto;
        }

        #d2y-cookie-banner h2 {
          font-size: 18px;
        }

      }

    `;

    document.head.appendChild(style);

    const banner = document.createElement("section");

    banner.id = "d2y-cookie-banner";

    banner.setAttribute("role", "region");

    banner.setAttribute(
      "aria-labelledby",
      "d2y-cookie-title"
    );

    banner.innerHTML = `

      <h2 id="d2y-cookie-title">
        🍪 We value your privacy
      </h2>

      <p>
        We use optional cookies to understand how our
        website is used and improve our advertising<br><br>
        You can accept, reject or manage your preferences
        at any time
      </p>

      <div class="d2y-cookie-actions">

        <button type="button" id="d2y-cookie-accept">
          Accept All
        </button>

        <button type="button" id="d2y-cookie-reject">
          Reject All
        </button>

        <button type="button"
                id="d2y-cookie-manage"
                aria-expanded="false"
                aria-controls="d2y-cookie-preferences">
          Manage Preferences
        </button>

      </div>

      <div id="d2y-cookie-preferences" hidden>

        <div class="d2y-cookie-option">

          <div>

            <strong>Essential storage</strong>

            <small>
              Remembers your privacy preferences
            </small>

          </div>

          <span>Always active</span>

        </div>

        <label class="d2y-cookie-option">

          <span>

            <strong>Analytics</strong>

            <small>
              Helps us understand website usage
            </small>

          </span>

          <input type="checkbox"
                 id="d2y-analytics-consent">

        </label>

        <label class="d2y-cookie-option">

          <span>

            <strong>Marketing</strong>

            <small>
              Helps measure and personalise advertising
            </small>

          </span>

          <input type="checkbox"
                 id="d2y-marketing-consent">

        </label>

        <button type="button" id="d2y-cookie-save">
          Save Preferences
        </button>

      </div>

      <div class="d2y-cookie-policy">

        <a href="/privacy.html">
          Privacy &amp; Cookie Policy
        </a>

      </div>

    `;

    document.body.appendChild(banner);

    const settings = document.createElement("button");

    settings.id = "d2y-cookie-settings";

    settings.type = "button";

    settings.textContent = "Cookie Settings";

    document.body.appendChild(settings);

    const preferences = document.getElementById(
      "d2y-cookie-preferences"
    );

    const analytics = document.getElementById(
      "d2y-analytics-consent"
    );

    const marketing = document.getElementById(
      "d2y-marketing-consent"
    );

    const manage = document.getElementById(
      "d2y-cookie-manage"
    );

    function loadPreferences() {

      analytics.checked = currentConsent.analytics;

      marketing.checked = currentConsent.marketing;

    }

    function showPreferences(show) {

      preferences.hidden = !show;

      manage.setAttribute(
        "aria-expanded",
        String(show)
      );

    }

    document.getElementById("d2y-cookie-accept")
      .addEventListener("click", function () {

        saveConsent(true, true);

      });

    document.getElementById("d2y-cookie-reject")
      .addEventListener("click", function () {

        saveConsent(false, false);

      });

    manage.addEventListener("click", function () {

      if (preferences.hidden) {

        loadPreferences();

        showPreferences(true);

      } else {

        showPreferences(false);

      }

    });

    document.getElementById("d2y-cookie-save")
      .addEventListener("click", function () {

        saveConsent(
          analytics.checked,
          marketing.checked
        );

      });

    settings.addEventListener("click", function () {

      loadPreferences();

      banner.hidden = false;

      settings.hidden = true;

      showPreferences(true);

      manage.focus();

    });

    banner.hidden = Boolean(saved);

    settings.hidden = !saved;

  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initialiseBanner
    );

  } else {

    initialiseBanner();

  }

})();
