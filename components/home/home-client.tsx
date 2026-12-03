'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAudience } from '@/components/audience/audience-provider';
import { WelcomeGate } from '@/components/audience/welcome-gate';
import { AUDIENCE_HOME, type Audience, type QuoteLine } from '@/lib/audience';

interface HomeClientProps {
  /** From the cookie, so the server renders the right thing first. */
  initialAudience: Audience | null;
  /** The rotating lines for the welcome screen. */
  quotes: QuoteLine[];
}

/**
 * `/` asks first-time visitors what brings them here, then sends them to
 * that path's own page.
 */
export function HomeClient({ initialAudience, quotes }: HomeClientProps): React.JSX.Element {
  const router = useRouter();
  const { audience: live, setAudience } = useAudience();
  const audience = live === undefined ? initialAudience : live;

  // Chosen a path → go there (replace, so Back doesn't bounce through the
  // welcome again).
  useEffect(() => {
    if (audience) router.replace(AUDIENCE_HOME[audience]);
  }, [audience, router]);

  if (!audience) {
    return (
      <WelcomeGate
        quotes={quotes}
        onChoose={(choice) => {
          setAudience(choice);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  // Redirecting; keep the page height steady meanwhile.
  return <div className="min-h-[60svh]" aria-busy="true" />;
}
