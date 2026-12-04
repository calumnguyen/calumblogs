'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Heart, HeartCrack, Loader2, MapPin } from 'lucide-react';
import { useAccount } from '@/components/account/account-provider';
import { MONTHS, nextRejection, type CrushStep } from '@/lib/crush-shared';

const ui: React.CSSProperties = { fontFamily: 'var(--font-ui)' };
const display: React.CSSProperties = { fontFamily: 'var(--font-display)' };
const ROSE = '#e0274a';

type Step = 'month' | 'city' | 'email' | 'code';
const STEPS: Step[] = ['month', 'city', 'email', 'code'];

/** City search with a short debounce; only a city from the list can be picked. */
export function CitySearch({
  value,
  onPick,
  autoFocus = false,
}: {
  value: string;
  onPick: (city: string) => void;
  autoFocus?: boolean;
}): React.JSX.Element {
  const [query, setQuery] = useState(value);
  const [found, setFound] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [fetching, setFetching] = useState(false);
  const listId = useId();
  // Too short, or already the picked city: nothing to look up or show.
  const searching = query.trim().length >= 2 && query.trim() !== value;
  const results = searching ? found : [];
  const loading = searching && fetching;

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || q === value) return;
    const controller = new AbortController();
    const t = window.setTimeout(() => {
      void fetch(`/api/cities?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((res) => res.json() as Promise<{ cities?: string[] }>)
        .then((data) => {
          setFound(data.cities ?? []);
          setActive(0);
          setOpen(true);
        })
        .catch(() => undefined)
        .finally(() => {
          setFetching(false);
        });
    }, 220);
    return () => {
      window.clearTimeout(t);
      controller.abort();
    };
  }, [query, value]);

  const pick = (city: string): void => {
    setQuery(city);
    setFound([]);
    setOpen(false);
    onPick(city);
  };

  return (
    <div className="relative">
      <div
        className="field-box flex items-center gap-2 rounded-2xl border px-4"
        style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--surface)' }}
      >
        <MapPin className="size-4 shrink-0" style={{ color: 'var(--muted)' }} aria-hidden="true" />
        <input
          type="text"
          role="combobox"
          aria-expanded={open ? results.length > 0 : false}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${listId}-${String(active)}` : undefined}
          aria-label="City"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Start typing a city"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setFetching(e.target.value.trim().length >= 2);
            if (value) onPick('');
          }}
          onKeyDown={(e) => {
            if (!open || results.length === 0) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const city = results[active];
              if (city) pick(city);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          className="field-bare h-14 min-w-0 flex-1 bg-transparent text-base outline-none"
          style={{ ...ui, color: 'var(--ink)' }}
        />
        {loading ? (
          <Loader2 className="size-4 animate-spin" style={{ color: 'var(--muted)' }} aria-hidden="true" />
        ) : null}
      </div>
      {open && results.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-10 mt-2 max-h-72 overflow-y-auto rounded-2xl border p-1.5 shadow-xl"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
        >
          {results.map((city, i) => (
            <li
              key={city}
              id={`${listId}-${String(i)}`}
              role="option"
              aria-selected={i === active}
              // Keep focus in the input on press, but pick on click: picking on press closed
              // the list mid-tap, and the tap's click landed on the Back button underneath.
              onMouseDown={(e) => {
                e.preventDefault();
              }}
              onClick={() => {
                pick(city);
              }}
              onPointerEnter={() => {
                setActive(i);
              }}
              className="flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-[15px]"
              style={{
                ...ui,
                color: 'var(--ink)',
                backgroundColor: i === active ? 'var(--surface-elevated)' : undefined,
              }}
            >
              {city}
            </li>
          ))}
        </ul>
      ) : null}
      {open && !loading && query.trim().length >= 2 && results.length === 0 && query !== value ? (
        <p className="mt-2 px-1 text-[13px]" style={{ ...ui, color: 'var(--muted)' }}>
          No US city by that name. Try another spelling.
        </p>
      ) : null}
    </div>
  );
}

/** The door: three questions only the crush can answer, then a key by email. */
export function CrushGate({ hint }: { hint: string | null }): React.JSX.Element {
  const router = useRouter();
  const { refresh, notify } = useAccount();
  const [step, setStep] = useState<Step>('month');
  const [month, setMonth] = useState<number | null>(null);
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // A wrong answer: a line picked at random, a count to replay its little shake, guesses left.
  const [nope, setNope] = useState<{ line: string; n: number; left: number } | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  // Remembered past a right answer too, so the same line never shows twice in a row.
  const lastLine = useRef<string | null>(null);

  const at = STEPS.indexOf(step);

  /** Asks the server about one step; a wrong answer stops right there. */
  const check = async (
    which: CrushStep,
    answers: { month: number | null; city: string; email: string },
  ): Promise<{ challenge?: string; preview?: { code: string } } | null> => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/crush/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step: which, ...answers }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        wrong?: boolean;
        left?: number;
        locked?: boolean;
        error?: string;
        challenge?: string;
        preview?: { code: string };
      };
      if (data.wrong) {
        const left = data.left ?? 0;
        const line = nextRejection(lastLine.current);
        lastLine.current = line;
        setNope((prev) => ({ line, n: (prev?.n ?? 0) + 1, left }));
        if (left === 0) setLocked('That was the last guess for today. Sleep on it and come back tomorrow.');
        return null;
      }
      if (data.locked && res.status === 429 && data.error) {
        if (which === 'email' && month !== null) setError(data.error);
        else setLocked(data.error);
        return null;
      }
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Try again.');
        return null;
      }
      setNope(null);
      return data;
    } catch {
      setError('Network hiccup. Try again.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const pickMonth = async (value: number): Promise<void> => {
    if (busy) return;
    setMonth(value);
    if (await check('month', { month: value, city: '', email: '' })) setStep('city');
  };

  const confirmCity = async (): Promise<void> => {
    if (busy || !city) return;
    if (await check('city', { month, city, email: '' })) setStep('email');
  };

  const ask = async (): Promise<void> => {
    if (busy || month === null || !city || !email.trim()) return;
    const data = await check('email', { month, city, email });
    if (!data?.challenge) return;
    setChallenge(data.challenge);
    setPreview(data.preview?.code ?? null);
    setStep('code');
    window.setTimeout(() => codeRef.current?.focus(), 50);
  };

  const enter = async (): Promise<void> => {
    if (busy || code.length !== 6) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challenge, code }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'That key didn’t work.');
        return;
      }
      await refresh();
      notify('Welcome in.');
      router.refresh();
    } catch {
      setError('Network hiccup. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <div className="text-center">
      <span
        className="crush-gate-heart inline-flex size-14 items-center justify-center rounded-full"
        style={{ backgroundColor: `color-mix(in srgb, ${ROSE} 14%, transparent)`, color: ROSE }}
      >
        <Heart className="size-6" fill="currentColor" aria-hidden="true" />
      </span>
      <h1
        className="mt-4 text-[2rem] sm:text-4xl leading-tight tracking-tight"
        style={{ ...display, color: 'var(--ink)' }}
      >
        {hint ? 'Is it really you?' : 'For you'}
      </h1>
      <p className="mt-2 text-[15px]" style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}>
        {hint ? 'Three little questions, then a key to your inbox.' : 'You know who you are.'}
      </p>
    </div>
  );

  if (!hint) {
    return (
      <div className="mx-auto w-full max-w-md">
        {header}
        <p
          className="mt-7 border-t pt-5 text-center text-[14px] leading-relaxed"
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          This little corner isn’t open yet. Come back soon.
        </p>
      </div>
    );
  }

  const next =
    'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition-opacity disabled:opacity-35 cursor-pointer';

  if (locked) {
    return (
      <div className="mx-auto w-full max-w-md text-center">
        <span
          className="inline-flex size-14 items-center justify-center rounded-full"
          style={{ backgroundColor: `color-mix(in srgb, ${ROSE} 14%, transparent)`, color: ROSE }}
        >
          <HeartCrack className="size-6" aria-hidden="true" />
        </span>
        <h1
          className="mt-4 text-[2rem] sm:text-4xl leading-tight tracking-tight"
          style={{ ...display, color: 'var(--ink)' }}
        >
          {nope ? 'Not today' : 'Come back tomorrow'}
        </h1>
        {nope ? (
          <p
            className="mt-3 text-[17px] italic leading-relaxed"
            style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
          >
            {nope.line}
          </p>
        ) : null}
        <p
          role="status"
          className="mt-5 border-t pt-5 text-[14px] leading-relaxed"
          style={{ ...ui, borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          {locked}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md" style={{ '--crush': ROSE } as React.CSSProperties}>
      {header}

      <ol className="mx-auto mt-6 flex w-40 justify-between" aria-label={`Step ${String(at + 1)} of 4`}>
        {STEPS.map((s, i) => (
          <li
            key={s}
            className="h-1.5 w-8 rounded-full transition-colors"
            style={{ backgroundColor: i <= at ? ROSE : 'var(--border-strong)' }}
          />
        ))}
      </ol>

      <div className="mt-7">
        {step === 'month' ? (
          <section aria-labelledby="q-month">
            <h2 id="q-month" className="text-xl" style={{ ...display, color: 'var(--ink)' }}>
              Which month were you born?
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {MONTHS.map((name, i) => {
                const chosen = month === i + 1;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={chosen}
                    aria-label={name}
                    disabled={busy}
                    onClick={() => {
                      void pickMonth(i + 1);
                    }}
                    className="h-12 rounded-xl border text-[14px] font-medium transition-colors cursor-pointer hover:border-[var(--crush)] disabled:cursor-wait"
                    style={{
                      ...ui,
                      borderColor: chosen ? ROSE : 'var(--border)',
                      backgroundColor: chosen ? `color-mix(in srgb, ${ROSE} 14%, transparent)` : 'var(--surface)',
                      color: chosen ? 'var(--ink)' : 'var(--ink-soft)',
                    }}
                  >
                    {name.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {step === 'city' ? (
          <section aria-labelledby="q-city">
            <h2 id="q-city" className="text-xl" style={{ ...display, color: 'var(--ink)' }}>
              What city are you based in, or from?
            </h2>
            <div className="mt-4">
              <CitySearch
                value={city}
                onPick={(picked) => {
                  setCity(picked);
                  if (picked) setNope(null);
                }}
                autoFocus
              />
            </div>
          </section>
        ) : null}

        {step === 'email' ? (
          <section aria-labelledby="q-email">
            <h2 id="q-email" className="text-xl" style={{ ...display, color: 'var(--ink)' }}>
              Your full email, to get the key
            </h2>
            <p className="mt-1 text-[14px]" style={{ ...ui, color: 'var(--muted)' }}>
              It looks like{' '}
              <span className="tracking-wide" style={{ color: 'var(--ink-soft)' }}>
                {hint}
              </span>
            </p>
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                void ask();
              }}
            >
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                aria-label="Email"
                placeholder="you@example.com"
                className="h-14 w-full rounded-2xl border px-4 text-base outline-none focus:border-[var(--crush)]"
                style={{
                  ...ui,
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                }}
              />
            </form>
          </section>
        ) : null}

        {step === 'code' ? (
          <section aria-labelledby="q-code">
            <h2 id="q-code" className="text-xl" style={{ ...display, color: 'var(--ink)' }}>
              Check your inbox
            </h2>
            <p className="mt-1 text-[14px]" style={{ ...ui, color: 'var(--muted)' }}>
              A 6-digit key is on its way to {hint}.
            </p>
            {preview ? (
              <p
                className="mt-2 rounded-xl px-3 py-2 text-[13px]"
                style={{ ...ui, backgroundColor: 'var(--surface-elevated)', color: 'var(--ink-soft)' }}
              >
                Demo mode (email isn’t connected): your key is <strong className="tracking-widest">{preview}</strong>
              </p>
            ) : null}
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                void enter();
              }}
            >
              <input
                ref={codeRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                }}
                aria-label="6-digit key"
                placeholder="••••••"
                className="h-16 w-full rounded-2xl border px-4 text-center text-3xl tracking-[0.5em] outline-none tabular-nums focus:border-[var(--crush)]"
                style={{
                  ...ui,
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                }}
              />
            </form>
          </section>
        ) : null}

        {nope ? (
          <div
            key={nope.n}
            role="alert"
            className="crush-nope mt-5 flex gap-3 rounded-2xl border px-4 py-3.5"
            style={{
              borderColor: `color-mix(in srgb, ${ROSE} 35%, transparent)`,
              backgroundColor: `color-mix(in srgb, ${ROSE} 9%, var(--surface))`,
            }}
          >
            <HeartCrack className="mt-0.5 size-5 shrink-0" style={{ color: ROSE }} aria-hidden="true" />
            <div>
              <p
                className="text-[16px] italic leading-snug"
                style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
              >
                {nope.line}
              </p>
              {nope.left > 0 ? (
                <p className="mt-1 text-[12.5px]" style={{ ...ui, color: 'var(--muted)' }}>
                  {nope.left === 1 ? 'One guess left today.' : `${String(nope.left)} guesses left today.`}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="mt-3 text-[14px]" style={{ ...ui, color: ROSE }} role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3">
          {at > 0 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setNope(null);
                setStep(STEPS[at - 1] ?? 'month');
              }}
              className="inline-flex h-12 items-center gap-1.5 rounded-full px-3 text-[14px] cursor-pointer"
              style={{ ...ui, color: 'var(--muted)' }}
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </button>
          ) : (
            <span />
          )}
          {step === 'month' ? null : step === 'city' ? (
            <button
              type="button"
              disabled={busy || !city}
              onClick={() => {
                void confirmCity();
              }}
              className={next}
              style={{ ...ui, backgroundColor: ROSE, color: '#fff' }}
            >
              {busy ? 'Checking…' : 'Next'} <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : step === 'email' ? (
            <button
              type="button"
              disabled={busy || !email.trim()}
              onClick={() => {
                void ask();
              }}
              className={next}
              style={{ ...ui, backgroundColor: ROSE, color: '#fff' }}
            >
              {busy ? 'Checking…' : 'Send my key'}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || code.length !== 6}
              onClick={() => {
                void enter();
              }}
              className={next}
              style={{ ...ui, backgroundColor: ROSE, color: '#fff' }}
            >
              {busy ? 'Opening…' : 'Come in'} <Heart className="size-4" fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
