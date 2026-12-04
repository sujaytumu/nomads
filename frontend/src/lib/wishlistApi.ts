import { api, getCached } from "./api";

export async function fetchWishlistIds(): Promise<number[]> {
  return getCached<number[]>("/api/wishlist/ids", { ttl: 15000 });
}

export async function fetchWishlist() {
  const { data } = await api.get("/api/wishlist");
  return data as any[];
}

export async function addToWishlist(packageId: number) {
  await api.post(`/api/wishlist/${packageId}`);
}

export async function removeFromWishlist(packageId: number) {
  await api.delete(`/api/wishlist/${packageId}`);
}
