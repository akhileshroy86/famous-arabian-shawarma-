import type { GoogleReview, GoogleReviewsResponse } from "@/lib/types";

const PLACE_DATA_ID = "0x3bcb911fd9ea1ddf:0x52061bbdbe27fa62";
const REVIEW_LIMIT = 10;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRating(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 5 ? value : null;
}

function readImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && (url.hostname === "googleusercontent.com" || url.hostname.endsWith(".googleusercontent.com"))
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function readReview(value: unknown, index: number): GoogleReview | null {
  if (!isRecord(value)) return null;

  const user: Record<string, unknown> = isRecord(value.user) ? value.user : {};
  const extractedSnippet = isRecord(value.extracted_snippet) ? value.extracted_snippet.original : null;
  const rawImages = Array.isArray(value.images) ? value.images : [];

  return {
    id: typeof value.review_id === "string" ? value.review_id : `review-${index}`,
    author: typeof user.name === "string" ? user.name : "Google reviewer",
    rating: readRating(value.rating),
    date: typeof value.date === "string" ? value.date : null,
    text: typeof value.snippet === "string" ? value.snippet : typeof extractedSnippet === "string" ? extractedSnippet : "",
    images: rawImages.map(readImageUrl).filter((image): image is string => image !== null),
  };
}

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Google reviews are not configured. Set SERPAPI_API_KEY on the server." }, { status: 503 });
  }

  const url = new URL("https://serpapi.com/search.json");
  url.search = new URLSearchParams({
    api_key: apiKey,
    data_id: PLACE_DATA_ID,
    engine: "google_maps_reviews",
    hl: "en",
    num: String(REVIEW_LIMIT),
    sort_by: "newestFirst",
  }).toString();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
    const payload: unknown = await response.json();

    if (!isRecord(payload) || !response.ok || typeof payload.error === "string") {
      console.error("SerpApi Google reviews request failed.", response.status, isRecord(payload) ? payload.error : "Invalid response");
      return Response.json({ error: "Google reviews are temporarily unavailable. Please try again later." }, { status: 502 });
    }

    if (!Array.isArray(payload.reviews)) {
      console.error("SerpApi Google reviews response did not include a reviews list.");
      return Response.json({ error: "Google reviews returned an unexpected response." }, { status: 502 });
    }

    const placeInfo: Record<string, unknown> = isRecord(payload.place_info) ? payload.place_info : {};
    const reviews = payload.reviews
      .slice(0, REVIEW_LIMIT)
      .map(readReview)
      .filter((review): review is GoogleReview => review !== null);
    const result: GoogleReviewsResponse = {
      rating: readRating(placeInfo.rating),
      reviewCount: typeof placeInfo.reviews === "number" && Number.isFinite(placeInfo.reviews) && placeInfo.reviews >= 0
        ? placeInfo.reviews
        : null,
      reviews,
    };

    return Response.json(result);
  } catch (error) {
    console.error("Unable to fetch Google reviews from SerpApi.", error);
    return Response.json({ error: "Google reviews are temporarily unavailable. Please try again later." }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
