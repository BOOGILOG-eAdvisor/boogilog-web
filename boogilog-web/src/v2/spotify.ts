/** Spotify 링크(곡·앨범·플레이리스트·아티스트·팟캐스트)를 공식 임베드 플레이어로 보여 준다. 키 없이 동작 (로그인 안 하면 30초 미리듣기) */
export function spotifyEmbed(url?: string | null) {
  if (!url) return null;
  const m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/.exec(url)
    ?? /^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)$/.exec(url.trim());
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : null;
}

