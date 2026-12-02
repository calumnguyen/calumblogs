/** Cookie (readable by the server, so `/` can redirect before any paint). */
export const AUDIENCE_COOKIE = 'calum-audience';
/** Legacy localStorage key, migrated to the cookie on first load. */
export const AUDIENCE_STORAGE_KEY = 'calum-audience';
/** Shareable links: `/?for=recruiter` lands on /work and remembers it. */
export const AUDIENCE_QUERY_KEY = 'for';
export const AUDIENCE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Each path has its own address. `/` is the welcome (and the full house). */
export const AUDIENCE_HOME = {
  recruiter: '/work',
  reader: '/blogs',
  contact: '/contact',
  activism: '/activism',
  hobbies: '/hobbies',
  all: '/',
} as const;

export type Audience = keyof typeof AUDIENCE_HOME;

export interface AudienceOption {
  id: Audience;
  /** First-person answer shown on the welcome screen. */
  answer: string;
  /** Short hint under the answer. */
  hint: string;
  /** Compact label for the header switcher. */
  short: string;
  /** What this path shows, previewed on the welcome cards. */
  peek: string[];
}

export const AUDIENCE_OPTIONS: AudienceOption[] = [
  {
    id: 'recruiter',
    answer: "I'm hiring, or curious about Calum's work",
    hint: 'For recruiters & professionals',
    short: 'Recruiter',
    peek: ['Experience', 'Skills', 'Projects'],
  },
  {
    id: 'reader',
    answer: "I'm here to read Calum's writing",
    hint: 'Late-night notes, unsent letters & poems',
    short: 'Reader',
    peek: ['Notes', 'Letters', 'Poems'],
  },
  {
    id: 'contact',
    answer: "I'm trying to reach Calum",
    hint: 'Send a private message in his website inbox',
    short: 'Contact',
    peek: ['Message', 'Magic key', 'Replies'],
  },
  {
    id: 'activism',
    answer: 'I’m here for Calum’s activism',
    hint: 'Student organizing and March for Our Lives Portland',
    short: 'Activism',
    peek: ['The march', 'Calum’s role', 'Coverage'],
  },
  {
    id: 'hobbies',
    answer: 'I’m curious what Calum does off the clock',
    hint: 'Music, games, and events',
    short: 'Hobbies',
    peek: [],
  },
  {
    id: 'all',
    answer: 'Show me everything',
    hint: 'The whole house, every room open',
    short: 'Everything',
    peek: ['Writing', 'Work', 'All of it'],
  },
];

export function isAudience(value: unknown): value is Audience {
  return typeof value === 'string' && Object.hasOwn(AUDIENCE_HOME, value);
}

export function audienceOption(id: Audience): AudienceOption {
  const found = AUDIENCE_OPTIONS.find((o) => o.id === id);
  if (!found) throw new Error(`Unknown audience: ${id}`);
  return found;
}

/**
 * Inline <head> script: marks <html data-audience> before paint (so the
 * welcome screen never flashes for returning visitors) and moves a choice
 * saved by an older version from localStorage into the cookie.
 */
export const AUDIENCE_BOOT_SCRIPT = `(function(){try{var roles=${JSON.stringify(Object.keys(AUDIENCE_HOME))};var m=document.cookie.match(/(?:^|; )${AUDIENCE_COOKIE}=([^;]+)/);var a=m?m[1]:null;if(!roles.includes(a)){var l=window.localStorage.getItem('${AUDIENCE_STORAGE_KEY}');if(roles.includes(l)){a=l;document.cookie='${AUDIENCE_COOKIE}='+a+';path=/;max-age=${String(AUDIENCE_COOKIE_MAX_AGE)};samesite=lax';}}if(roles.includes(a)){document.documentElement.dataset.audience=a;}}catch(e){}})();`;

/** Lines from Calum's own writing, rotated on the welcome screen. */
export interface QuoteLine {
  text: string;
  source: string;
  slug: string;
}

export const QUOTE_LINES: QuoteLine[] = [
  {
    text: 'I hear a train approaching…',
    source: 'A train of many thoughts',
    slug: 'a-train-of-many-thoughts',
  },
  {
    text: "It's the 3rd of December, and I want your sweater. Not a text.",
    source: 'Unrequited',
    slug: 'unrequited',
  },
  {
    text: 'If you are gonna regret it tomorrow, then let go of me now.',
    source: 'An unsent note (1)',
    slug: 'an-unsent-note-1',
  },
  {
    text: 'I, too, am jealous of the wind… that ripples through your clothes.',
    source: 'Pathetic confession',
    slug: 'pathetic-confession',
  },
  {
    text: 'Cứ say nắng là lại bị đau.',
    source: 'Cửa gương',
    slug: 'cua-guong',
  },
  {
    text: 'Just him and her. Him and her. Him. And her.',
    source: 'Reality set in',
    slug: 'reality-set-in',
  },
  {
    text: 'Một sớm ban mai ta tỉnh giấc, chuông báo thức vẫn chưa kịp vang.',
    source: 'Một sớm ban mai ta tỉnh giấc',
    slug: 'mot-som-ban-mai-ta-tinh-giac',
  },
];
