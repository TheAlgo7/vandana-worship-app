import { getAllSongMetas } from "@/lib/getSongs";

// The song list without lyrics, shared by Setlist and Favourites. One cached
// copy replaces the full list that used to be embedded in both pages.
export const revalidate = 3600;

export async function GET() {
  return Response.json(await getAllSongMetas(), {
    headers: {
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
