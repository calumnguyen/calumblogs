'use client';

import React from 'react';
import { useAccount } from '@/components/account/account-provider';

/** /write for someone not signed in: the same sign-in everyone uses. */
export function SignInPrompt(): React.JSX.Element {
  const { openSignIn } = useAccount();
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-20 text-center">
      <h1
        className="text-3xl tracking-tight"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
      >
        Sign in to continue
      </h1>
      <button
        type="button"
        onClick={() => {
          openSignIn();
        }}
        className="mx-auto mt-6 inline-flex h-11 items-center rounded-full px-6 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer"
        style={{ fontFamily: 'var(--font-ui)', backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
      >
        Sign in
      </button>
    </main>
  );
}
