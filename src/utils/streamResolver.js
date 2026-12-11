const SERVER_7_ENDPOINT = "/api/davidcyril/watch";

export const STREAM_SERVERS = [
  { id: "1", name: "Vidlink", movie: id => `https://vidlink.pro/movie/${id}`, tv: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}` },
  { id: "2", name: "Vidzee", movie: id => `https://player.vidzee.wtf/embed/movie/${id}`, tv: (id, s, e) => `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}` },
  { id: "3", name: "Vidrock", movie: id => `https://vidrock.net/embed/movie/${id}`, tv: (id, s, e) => `https://vidrock.net/embed/tv/${id}/${s}/${e}` },
  { id: "4", name: "Vidnest", movie: id => `https://vidnest.fun/movie/${id}`, tv: (id, s, e) => `https://vidnest.fun/tv/${id}/${s}/${e}` },
  { id: "5", name: "CineSRC", movie: id => `https://cinesrc.st/embed/movie/${id}`, tv: (id, s, e) => `https://cinesrc.st/embed/tv/${id}?s=${s}&e=${e}` },
  { id: "6", name: "AnyPlay", movie: id => `https://anyplay.stream/embed/movie/68ca4cf7203ee8afe6ee44cf/${id}`, tv: (id, s, e) => `https://anyplay.stream/embed/movie/68ca4cf7203ee8afe6ee44cf/${id}/${s}/${e}` },
  { id: "7", name: "Dynamic Resolver", dynamic: true },
  { id: "8", name: "MultiEmbed", movie: id => `https://multiembed.mov/?video_id=${id}&tmdb=1`, tv: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
  { id: "9", name: "VidSrcMe", movie: id => `https://vidsrcme.su/embed/movie/${id}`, tv: (id, s, e) => `https://vidsrcme.su/embed/tv/${id}/${s}/${e}` },
  { id: "10", name: "AutoEmbed", movie: (id, imdb) => imdb ? `https://autoembed.co/movie/imdb/${imdb}` : "", tv: (id, imdb, s, e) => imdb ? `https://autoembed.co/tv/imdb/${imdb}-${s}-${e}` : "" },
  { id: "11", name: "2Embed", movie: (id, imdb) => imdb ? `https://www.2embed.cc/embed/${imdb}` : "", tv: (id, imdb, s, e) => imdb ? `https://www.2embed.cc/embedtv/${imdb}&s=${s}&e=${e}` : "" }
];

export function getStreamUrl(serverId, { tmdbId, imdbId = "", type = "movie", season = 1, episode = 1 } = {}) {
  const server = STREAM_SERVERS.find(item => item.id === String(serverId));
  if (!server || !tmdbId || server.dynamic) return "";
  return type === "tv" ? server.tv(tmdbId, season, episode, imdbId) : server.movie(tmdbId, imdbId);
}

export async function resolveDynamicServer({ title, tmdbId, type = "movie", season = 1, episode = 1, signal } = {}) {
  if (!title || !tmdbId) throw new Error("title and tmdbId are required");
  const params = new URLSearchParams({ q: title, tmdb: String(tmdbId), type, season: String(season), episode: String(episode) });
  const response = await fetch(`${SERVER_7_ENDPOINT}?${params}`, { signal });
  if (!response.ok) throw new Error(`Dynamic server failed: HTTP ${response.status}`);
  const payload = await response.json();
  if (!payload?.success || !payload?.result) throw new Error("No dynamic streams found");
  return Object.entries(payload.result.streams || {}).map(([name, url]) => ({ name, url }));
}
