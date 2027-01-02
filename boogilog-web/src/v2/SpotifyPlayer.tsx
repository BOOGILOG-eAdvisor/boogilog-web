import { spotifyEmbed } from "./spotify";

export default function SpotifyPlayer({ url, title }: { url?: string | null; title?: string | null }) {
  const src = spotifyEmbed(url);
  if (!src) return null;
  return (
    <iframe title={title ? `${title} · Spotify` : "Spotify 플레이어"} src={src} width="100%" height="80" style={{ border: 0, borderRadius: "12px", display: "block" }}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
  );
}
