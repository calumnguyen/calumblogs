import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';
import { CookieSettingsButton } from '@/components/consent/cookie-settings-button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy & cookies',
  description: 'What memento-mori stores, and why.',
  alternates: { canonical: '/privacy' },
};

const COOKIES: [string, string][] = [
  ['Sign-in', 'Keeps you signed in after you use a magic key (30 days).'],
  ['What brings you here', 'Remembers the path you picked so the site opens on it.'],
];

const ON_DEVICE: [string, string][] = [
  ['Saved pieces & your name', 'Kept in this browser only.'],
  [
    'Guest reading progress',
    'Saved in this browser when you accept optional cookies. You can clear it in Cookie settings.',
  ],
  ['Theme, cookie choice, first-visit tips', 'So we don’t ask twice.'],
];

const ON_SERVER: [string, string][] = [
  ['Your email', 'Used to sign you in and to reply to you. Never sold or shared.'],
  ['Messages to Calum', 'Kept so you can both see the conversation. Deleting your account erases them.'],
  [
    'Account reading progress',
    'Saved when you’re signed in so you can pick up on another device. Deleting your account erases it.',
  ],
];

function Rows({ rows }: { rows: [string, string][] }): React.JSX.Element {
  return (
    <dl className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
      {rows.map(([k, v]) => (
        <div key={k} className="py-3.5" style={{ borderColor: 'var(--border)' }}>
          <dt className="text-[15px]" style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}>
            {k}
          </dt>
          <dd
            className="mt-0.5 text-[14px] leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
          >
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Heading({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <h2
      className="mb-2 mt-10 text-[13px] font-medium"
      style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
    >
      {children}
    </h2>
  );
}

export default function PrivacyPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 sm:px-10 pt-10 sm:pt-16 pb-10">
        <h1
          className="text-[2rem] sm:text-5xl font-normal leading-[1.1] tracking-[-0.02em]"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
        >
          Privacy &amp; cookies
        </h1>
        <p
          className="mt-4 text-base leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
        >
          No ads or analytics. Here’s what the site stores and why.
        </p>

        <Heading>Cookies</Heading>
        <Rows rows={COOKIES} />
        <Heading>Stored in your browser</Heading>
        <Rows rows={ON_DEVICE} />
        <Heading>Stored with us</Heading>
        <Rows rows={ON_SERVER} />

        <CookieSettingsButton
          className="mt-8 inline-flex h-10 items-center rounded-full border px-4 text-[13px] cursor-pointer"
          style={{ fontFamily: 'var(--font-ui)', borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
