function webUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const url = URL.parse(value);
  return url && (url.protocol === "https:" || url.protocol === "http:") ? url.href : null;
}

export async function getLegalLinks() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return null;

  try {
    const url = new URL("/rest/v1/restaurants", supabaseUrl);
    url.searchParams.set("id", "eq.luckyfoodjss");
    url.searchParams.set("select", "privacy_policy_url,terms_and_conditions_url");

    const response = await fetch(url, {
      headers: { apikey: publishableKey },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.warn("Could not load Lucky Food legal links", response.status);
      return null;
    }

    const [restaurant] = await response.json();
    return {
      privacy: webUrl(restaurant?.privacy_policy_url),
      terms: webUrl(restaurant?.terms_and_conditions_url),
    };
  } catch {
    console.warn("Could not load Lucky Food legal links from Supabase");
    return null;
  }
}
