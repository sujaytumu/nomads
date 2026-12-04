import { getCached } from "./api";

export type SearchItem = {
  id: number;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  category: string;
  rating: number;
  imageUrl?: string | null;
  distanceKm?: number | null;
};

export type SearchResult = {
  items: SearchItem[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  facets: { categories: Record<string, number>; cities: Record<string, number> };
  /** Set when nothing matched what was typed and a nickname or typo fix found results instead. */
  correctedQuery?: string | null;
};

export type Suggestion = { type: "CITY" | "PLACE"; label: string; subLabel: string; placeId?: number | null; city: string };

export async function suggestPlaces(q: string): Promise<Suggestion[]> {
  const data = await getCached<Suggestion[]>(`/api/places/search/suggest?q=${encodeURIComponent(q)}`, { ttl: 60000 });
  return Array.isArray(data) ? data : [];
}

export type SearchParams = {
  q?: string;
  city?: string;
  category?: string;
  minRating?: number;
  sort?: "relevance" | "rating" | "name" | "distance";
  lat?: number;
  lon?: number;
  page?: number;
  size?: number;
};

export async function searchPlaces(p: SearchParams): Promise<SearchResult> {
  const params: Record<string, string | number> = {};
  (Object.keys(p) as (keyof SearchParams)[]).forEach((k) => {
    const v = p[k];
    if (v !== undefined && v !== "" && v !== null) params[k] = v as string | number;
  });
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  return getCached<SearchResult>(`/api/places/search?${qs}`, { ttl: 30000 });
}
