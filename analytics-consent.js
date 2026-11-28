/* Dein.Yog.A – Google Analytics 4 mit vorgeschalteter Einwilligung
   GA4 wird erst geladen, wenn Besucher:innen ausdrücklich zustimmen. */
(() => {
  "use strict";
  const MEASUREMENT_ID = ""; // Erst nach Eintragung deiner echten GA4-Mess-ID aktivieren
  const STORAGE_KEY = "deinyoga_analytics_consent_v1";
  let currentChoice = null;
  let gaLoaded = false;

  const readChoice = () => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "accepted" || value === "rejected" ? value : null;
    } catch (_) {
      return null;
    }
  };

  const saveChoice = (value) => {
    currentChoice = value;
    try { localStorage.setItem(STORAGE_KEY, value); } catch (_) {}
  };

  const updateGoogleConsent = (granted) => {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: granted ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
    }
  };

  const loadAnalytics = () => {
    if (!MEASUREMENT_ID) return;
    if (gaLoaded) {
      updateGoogleConsent(true);
      return;
    }
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", MEASUREMENT_ID);
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
    script.onload = () => { document.documentElement.dataset.analytics = "enabled"; };
    document.head.appendChild(script);
  };

  const banner = document.createElement("section");
  banner.className = "cookie-consent";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", "Cookie- und Datenschutzeinstellungen");
  banner.setAttribute("aria-live", "polite");
  banner.innerHTML = `
    <div class="cookie-consent__copy">
      <strong>Deine Privatsphäre ist uns wichtig.</strong>
      <p>Google Analytics ist für die statistische Auswertung vorgesehen, aber noch nicht technisch aktiviert. Sobald die Einrichtung abgeschlossen ist, wird die Analyse nur mit deiner Zustimmung geladen. Du kannst deine Auswahl jederzeit ändern. Mehr dazu in unserer <a href="/datenschutz/">Datenschutzerklärung</a>.</p>
    </div>
    <div class="cookie-consent__actions">
      <button type="button" class="cookie-button cookie-button--secondary" data-consent="reject">Ablehnen</button>
      <button type="button" class="cookie-button cookie-button--primary" data-consent="accept">Einwilligung vormerken</button>
    </div>`;

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "cookie-settings";
  settings.textContent = "Cookie-Einstellungen";
  settings.setAttribute("aria-label", "Cookie-Einstellungen öffnen");

  const showBanner = () => {
    banner.classList.add("is-visible");
    banner.querySelector('[data-consent="accept"]').focus({ preventScroll: true });
  };
  const hideBanner = () => banner.classList.remove("is-visible");

  banner.addEventListener("click", (event) => {
    const button = event.target.closest("[data-consent]");
    if (!button) return;
    const accepted = button.dataset.consent === "accept";
    saveChoice(accepted ? "accepted" : "rejected");
    if (accepted) loadAnalytics();
    else updateGoogleConsent(false);
    hideBanner();
    settings.textContent = "Cookie-Einstellungen";
  });

  settings.addEventListener("click", showBanner);
  document.addEventListener("DOMContentLoaded", () => {
    document.body.appendChild(banner);
    document.body.appendChild(settings);
    currentChoice = readChoice();
    if (currentChoice === "accepted") loadAnalytics();
    if (!currentChoice) showBanner();
  });
})();
