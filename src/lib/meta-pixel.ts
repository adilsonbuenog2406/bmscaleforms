const META_PIXEL_NAVIGATION_DELAY = 180;

export function trackMetaLead() {
  if (typeof window === "undefined" || typeof window.fbq !== "function") {
    return;
  }

  window.fbq("track", "Lead");
}

export function trackMetaLeadAndNavigate(url: string) {
  trackMetaLead();
  window.setTimeout(() => {
    window.location.assign(url);
  }, META_PIXEL_NAVIGATION_DELAY);
}
