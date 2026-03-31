/* =========================
   ANALYTICS MODULE
   Shared between landing + invite pages
   ========================= */

(function () {
  const config = window.SITE_CONFIG?.site?.analytics || {};
  if (!config.enabled) return;

  /* ---------- Google Analytics 4 ---------- */

  if (config.measurementId) {
    const gtagScript = document.createElement("script");
    gtagScript.async = true;
    gtagScript.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      encodeURIComponent(config.measurementId);
    document.head.appendChild(gtagScript);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", config.measurementId, {
      send_page_view: true
    });
  }

  /* ---------- Microsoft Clarity ---------- */

  if (config.clarityId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", config.clarityId);
  }

  /* ---------- Track Event Helper ---------- */

  window.trackEvent = function (action, label, value) {
    // GA4
    if (typeof window.gtag === "function") {
      const params = {
        event_category: "invite",
        event_label: label || ""
      };
      if (value !== undefined) params.value = value;
      window.gtag("event", action, params);
    }

    // Clarity custom tags
    if (typeof window.clarity === "function") {
      window.clarity("set", action, label || "");
    }
  };

  /* ---------- Engagement Time Milestones ---------- */

  const pageName = document.title;
  const milestones = [10, 30, 60, 120, 300]; // seconds
  let nextMilestone = 0;
  let elapsed = 0;
  let active = true;

  document.addEventListener("visibilitychange", () => {
    active = !document.hidden;
  });

  setInterval(() => {
    if (!active || nextMilestone >= milestones.length) return;
    elapsed++;
    if (elapsed >= milestones[nextMilestone]) {
      window.trackEvent("time_on_page", pageName, milestones[nextMilestone]);
      nextMilestone++;
    }
  }, 1000);

  /* ---------- Scroll Depth (for invite video pages) ---------- */

  let maxScroll = 0;
  const scrollThresholds = [25, 50, 75, 100];
  const firedScrollEvents = new Set();

  window.addEventListener("scroll", () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;

    const percent = Math.round((window.scrollY / scrollHeight) * 100);
    if (percent > maxScroll) {
      maxScroll = percent;
      scrollThresholds.forEach((t) => {
        if (percent >= t && !firedScrollEvents.has(t)) {
          firedScrollEvents.add(t);
          window.trackEvent("scroll_depth", pageName, t);
        }
      });
    }
  }, { passive: true });

  /* ---------- Page exit / session end ---------- */

  window.addEventListener("beforeunload", () => {
    window.trackEvent("page_exit", pageName, elapsed);
  });

})();
