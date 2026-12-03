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

export type HobbyKind = 'song' | 'album' | 'eyeing' | 'attended';

export type HobbyEntry = {
  id: string;
  name: string;
  cover: string;
  createdAt: number;
  /** Position within its group; lower comes first. Missing = newest first. */
  order?: number;
} & (
  | { kind: 'song' | 'album'; artists: string }
  | { kind: 'eyeing' | 'attended'; location: string; dates: string }
);

/** The sections /hobbies shows; entries move up and down within these. */
export type HobbyGroup = 'music' | 'eyeing' | 'attended';

export const HOBBY_GROUPS: { id: HobbyGroup; label: string }[] = [
  { id: 'music', label: 'On repeat' },
  { id: 'eyeing', label: 'Events I’m eyeing' },
  { id: 'attended', label: 'Events I attended' },
];

export const HOBBY_KIND_LABEL: Record<HobbyKind, string> = {
  song: 'Song',
  album: 'Album',
  eyeing: 'Event I’m eyeing',
  attended: 'Event I attended',
};

export function hobbyGroup(kind: HobbyKind): HobbyGroup {
  return kind === 'song' || kind === 'album' ? 'music' : kind;
}

export function hobbySortKey(entry: HobbyEntry): number {
  return entry.order ?? -entry.createdAt;
}

/** "Artist · Song" or "Place · Dates". */
export function hobbySubtitle(entry: HobbyEntry): string {
  return 'artists' in entry
    ? `${entry.artists} · ${entry.kind === 'album' ? 'Album' : 'Song'}`
    : `${entry.location} · ${entry.dates}`;
}

/** An entry's editable fields (Omit that keeps the song/event union intact). */
export type HobbyFields = HobbyEntry extends infer T
  ? T extends HobbyEntry
    ? Omit<T, 'id' | 'createdAt' | 'order'>
    : never
  : never;
