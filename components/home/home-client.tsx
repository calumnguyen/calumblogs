'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAudience } from '@/components/audience/audience-provider';
import { WelcomeGate } from '@/components/audience/welcome-gate';
import { AUDIENCE_HOME, type Audience } from '@/lib/audience';
import type { WritingSummary } from '@/lib/writings';
import { FullHome } from './full-home';

interface HomeClientProps {
  writings: WritingSummary[];
  /** From the cookie, so the server renders the right thing first. */
  initialAudience: Audience | null;
}

/**
 * `/` asks first-time visitors what brings them here, then sends them to
 * that path's own page (/work, /blogs, /contact). "Show me everything"
 * keeps the full homepage here.
 */
export function HomeClient({
  writings,
  initialAudience,
}: HomeClientProps): React.JSX.Element | null {
  const router = useRouter();
  const { audience: live, setAudience } = useAudience();
  const audience = live === undefined ? initialAudience : live;
  const home = audience ? AUDIENCE_HOME[audience] : '/';

  // Chosen a path that lives elsewhere → go there (replace, so Back doesn't
  // bounce through the welcome again).
  useEffect(() => {
    if (home !== '/') router.replace(home);
  }, [home, router]);

  if (!audience) {
    return (
      <WelcomeGate
        onChoose={(choice) => {
          setAudience(choice);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (audience !== 'all') {
    // Redirecting; keep the page height steady meanwhile.
    return <div className="min-h-[60svh]" aria-busy="true" />;
  }

  return (
    <motion.div
      initial={initialAudience === 'all' ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <FullHome writings={writings} />
    </motion.div>
  );
}
