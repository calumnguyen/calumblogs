/**
 * Content for /hobbies. Fill these in; anything left empty stays hidden.
 */

export interface GameStat {
  label: string;
  value: string;
}

export interface Game {
  name: string;
  /** In-game name / platform handle. */
  handle?: string;
  platform?: string;
  stats: GameStat[];
  /** Public profile page (op.gg, Steam, tracker.gg…). */
  url?: string;
}

export interface EventInterest {
  name: string;
  /** e.g. "Mar 14, 2027" */
  date: string;
  place: string;
  url?: string;
}

export const HOBBIES = {
  /** Spotify playlist link, e.g. https://open.spotify.com/playlist/37i9dQZF1DX… */
  spotifyPlaylistUrl: '',
  games: [] as Game[],
  events: [] as EventInterest[],
};

/** "https://open.spotify.com/playlist/ID?si=…" → embed URL, or null. */
export function spotifyEmbed(url: string): string | null {
  const m = /open\.spotify\.com\/(playlist|album|track)\/([A-Za-z0-9]+)/.exec(url);
  return m ? `https://open.spotify.com/embed/${m[1] ?? 'playlist'}/${m[2] ?? ''}?theme=0` : null;
}

export type HobbyEntry = {
  id: string;
  name: string;
  cover: string;
  createdAt: number;
} & (
  | { kind: 'song' | 'album'; artists: string }
  | { kind: 'eyeing' | 'attended'; location: string; dates: string }
);
