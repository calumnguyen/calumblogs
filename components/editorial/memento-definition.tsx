'use client';

import { useRef, useState } from 'react';

const translations = {
  en: 'Remember that you must die.',
  es: 'Recuerda que debes morir.',
  fr: 'Souviens-toi que tu dois mourir.',
  vi: 'Hãy nhớ rằng bạn phải chết.',
};

export function MementoDefinition(): React.JSX.Element {
  const dialog = useRef<HTMLDialogElement>(null);
  const [lang, setLang] = useState<keyof typeof translations>('en');

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => { setLang('en'); dialog.current?.showModal(); }}
        className="cursor-pointer whitespace-nowrap text-lg italic tracking-tight hover:underline min-[360px]:text-xl sm:text-2xl"
        style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
      >
        memento-mori
      </button>
      <dialog ref={dialog} aria-labelledby="definition-title" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-white/30 bg-black p-6 text-white backdrop:bg-black/60">
        <form method="dialog">
          <button type="submit" aria-label="Close definition" className="absolute right-3 top-3 size-9 cursor-pointer text-xl">×</button>
        </form>
        <h2 id="definition-title" className="text-xl font-bold">memento mori</h2>
        <p className="mt-2 text-base" lang={lang} aria-live="polite">{translations[lang]}</p>
        <div role="group" aria-label="Translation language" className="mt-5 flex gap-2">
          {(['en', 'es', 'fr', 'vi'] as const).map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => { setLang(code); }} className="min-h-9 rounded border border-white/35 px-3 text-xs aria-pressed:bg-white aria-pressed:text-black">
              {code === 'vi' ? 'VN' : code.toUpperCase()}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
