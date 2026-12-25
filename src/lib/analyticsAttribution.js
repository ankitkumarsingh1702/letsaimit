// Only public platform origins and predefined campaign labels may leave the app.
// Never echo a visitor-controlled hostname, query value, click ID or URL path.
const REFERRERS = new Map([
  ...["google.com", "www.google.com", "google.co.in", "www.google.co.in", "google.co.uk", "www.google.co.uk"].map(host => [host, "https://www.google.com"]),
  ...["bing.com", "www.bing.com"].map(host => [host, "https://www.bing.com"]),
  ...["duckduckgo.com", "www.duckduckgo.com"].map(host => [host, "https://duckduckgo.com"]),
  ["search.yahoo.com", "https://search.yahoo.com"],
  ["search.brave.com", "https://search.brave.com"],
  ...["facebook.com", "www.facebook.com", "m.facebook.com", "l.facebook.com", "lm.facebook.com"].map(host => [host, "https://www.facebook.com"]),
  ...["instagram.com", "www.instagram.com", "l.instagram.com"].map(host => [host, "https://www.instagram.com"]),
  ...["youtube.com", "www.youtube.com", "m.youtube.com"].map(host => [host, "https://www.youtube.com"]),
  ...["linkedin.com", "www.linkedin.com"].map(host => [host, "https://www.linkedin.com"]),
  ...["reddit.com", "www.reddit.com"].map(host => [host, "https://www.reddit.com"]),
  ...["chatgpt.com", "www.chatgpt.com", "chat.openai.com"].map(host => [host, "https://chatgpt.com"]),
  ...["perplexity.ai", "www.perplexity.ai"].map(host => [host, "https://www.perplexity.ai"]),
  ["claude.ai", "https://claude.ai"],
  ["gemini.google.com", "https://gemini.google.com"],
  ["copilot.microsoft.com", "https://copilot.microsoft.com"],
]);

const SOURCE_MEDIA = new Map([
  ["google", new Set(["organic", "cpc"])],
  ["bing", new Set(["organic", "cpc"])],
  ["facebook", new Set(["social", "paid_social"])],
  ["instagram", new Set(["social", "paid_social"])],
  ["youtube", new Set(["social", "referral"])],
  ["whatsapp", new Set(["social", "referral"])],
  ["reddit", new Set(["social", "referral"])],
  ["newsletter", new Set(["email"])],
  ["letsaimit", new Set(["referral"])],
]);

export const ANALYTICS_CAMPAIGNS = Object.freeze([
  "basketball-free-trial", "football-free-trial", "parent-onboarding",
  "society-coaching", "school-coaching", "seo-attribution-check",
]);
const CAMPAIGNS = new Set(ANALYTICS_CAMPAIGNS);

export function approvedCampaign(source, medium, campaign) {
  return SOURCE_MEDIA.get(source)?.has(medium) === true && CAMPAIGNS.has(campaign);
}

/** Call only after consent. The result contains constants, never raw inputs. */
export function approvedAttribution(href, referrer = "") {
  const result = { page_referrer: "" };
  let landing;
  try { landing = new URL(href); } catch { return result; }
  if (!["http:", "https:"].includes(landing.protocol)) return result;

  try {
    const ref = new URL(referrer);
    if (ref.protocol === "https:" && !ref.username && !ref.password && !ref.port
      && ref.origin !== landing.origin) {
      result.page_referrer = REFERRERS.get(ref.hostname) || "";
    }
  } catch { /* Missing/malformed referrers carry no attribution. */ }

  const keys = ["utm_source", "utm_medium", "utm_campaign"];
  const values = keys.map(key => landing.searchParams.getAll(key));
  if (!values.every(items => items.length === 1)) return result;
  const [source, medium, campaign] = values.map(items => items[0]);
  if (approvedCampaign(source, medium, campaign)) {
    result.campaign_source = source;
    result.campaign_medium = medium;
    result.campaign_name = campaign;
  }
  return result;
}
