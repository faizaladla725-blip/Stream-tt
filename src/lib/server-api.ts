import "server-only";

const apiKey = process.env.JKT48CONNECT_API_KEY;
const theaterBase = process.env.JKT48CONNECT_BASE_URL || "https://v2.jkt48connect.com";

export async function theaterGet(path: string) {
  if (!apiKey) throw new Error("JKT48CONNECT_API_KEY belum diatur.");
  const url = new URL(path, theaterBase);
  url.searchParams.set("apikey", apiKey);
  const response = await fetch(url, { next: { revalidate: 60 } });
  if (!response.ok) throw new Error(`JKT48Connect theater error: ${response.status}`);
  return response.json();
}

export async function playbackGet() {
  const endpoint = process.env.JKT48_PLAYBACK_API_URL || "https://st.jkt48connect.com/api/v2/stream/playback";
  const host = process.env.PLAYBACK_HOST || "https://xvistream.biz.id";
  const response = await fetch(endpoint, {
    method: "GET",
    headers: { "Accept": "application/json", "X-Playback-Host": host },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Playback API error: ${response.status}`);
  return response.json();
}
export async function jkt48Get(path: string) {
  if (!apiKey) throw new Error("JKT48CONNECT_API_KEY belum diatur.");
  const url = new URL(path, theaterBase);
  url.searchParams.set("apikey", apiKey);
  const response = await fetch(url, { next: { revalidate: 60 } });
  if (!response.ok) throw new Error(`JKT48Connect API error: ${response.status}`);
  return response.json();
}
