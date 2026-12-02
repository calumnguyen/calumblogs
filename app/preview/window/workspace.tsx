'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  House,
  Maximize2,
  Minimize2,
  Minus,
  RotateCcw,
  UserRound,
  X,
} from 'lucide-react';
import styles from './window.module.css';

const windows = [
  { id: 'home', title: 'Home', Icon: House },
  { id: 'writings', title: 'Writings', Icon: BookOpen },
  { id: 'work', title: 'Work', Icon: BriefcaseBusiness },
  { id: 'about', title: 'About', Icon: UserRound },
] as const;

type WindowId = (typeof windows)[number]['id'];
type Visibility = 'minimized' | 'closed';

export function Workspace({ content }: { content: Record<WindowId, ReactNode> }): React.JSX.Element {
  const [visibility, setVisibility] = useState<Partial<Record<WindowId, Visibility>>>({});
  const [active, setActive] = useState<WindowId>('home');
  const [expanded, setExpanded] = useState<WindowId | null>(null);
  const openWindows = windows.filter(({ id }) => !visibility[id]);
  const focused = visibility[active] ? openWindows[0]?.id : active;
  const isDefaultLayout = openWindows.length === windows.length && expanded === null;

  function openWindow(id: WindowId): void {
    setVisibility((current) => ({ ...current, [id]: undefined }));
    setActive(id);
    if (expanded) setExpanded(id);
    window.requestAnimationFrame(() => {
      const frame = document.getElementById(`frame-${id}`);
      frame?.focus({ preventScroll: true });
      frame?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }

  function hideWindow(id: WindowId, next: Visibility): void {
    setVisibility((current) => ({ ...current, [id]: next }));
    if (expanded === id) setExpanded(null);
    document.getElementById(`dock-${id}`)?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a className={styles.brand} href="#main">
            <Image src="/botanical/logo-poppy.png" alt="" width={36} height={36} />
            <span>memento-mori</span>
          </a>
          <Link href="/" className={styles.back}>
            Back to site <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main" className={styles.main}>
        <div className={styles.deskHeading}>
          <h1>Calum’s desk</h1>
          <button
            className={styles.reset}
            type="button"
            aria-disabled={isDefaultLayout}
            onClick={() => {
              if (isDefaultLayout) return;
              setVisibility({});
              setExpanded(null);
              setActive('home');
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset layout
          </button>
        </div>
        <div className={styles.grid} data-expanded={Boolean(expanded)}>
          {windows.map(({ id, title, Icon }) => {
            const isExpanded = expanded === id;
            return (
              <section
                key={id}
                id={`frame-${id}`}
                tabIndex={-1}
                className={styles.frame}
                aria-labelledby={`title-${id}`}
                data-window={id}
                data-active={focused === id}
                hidden={visibility[id] !== undefined || (expanded !== null && !isExpanded)}
                onFocusCapture={() => { setActive(id); }}
                onPointerDown={() => { setActive(id); }}
              >
                <header className={styles.titleBar}>
                  <h2 id={`title-${id}`}><Icon size={16} aria-hidden="true" />{title}</h2>
                  <div className={styles.controls}>
                    <button
                      type="button"
                      aria-label={`Minimize ${title}`}
                      title={`Minimize ${title}`}
                      onClick={() => { hideWindow(id, 'minimized'); }}
                    >
                      <Minus size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={isExpanded ? `Restore ${title}` : `Maximize ${title}`}
                      title={isExpanded ? `Restore ${title}` : `Maximize ${title}`}
                      onClick={(event) => {
                        const button = event.currentTarget;
                        setExpanded(isExpanded ? null : id);
                        window.requestAnimationFrame(() => {
                          button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
                        });
                      }}
                    >
                      {isExpanded ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      className={styles.close}
                      aria-label={`Close ${title}`}
                      title={`Close ${title}`}
                      onClick={() => { hideWindow(id, 'closed'); }}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                </header>
                {content[id]}
              </section>
            );
          })}
          {openWindows.length === 0 ? (
            <p className={styles.empty}>Choose a window from the dock to open it.</p>
          ) : null}
        </div>
      </main>

      <nav className={styles.dock} aria-label="Window dock">
        {windows.map(({ id, title, Icon }) => (
          <button
            key={id}
            id={`dock-${id}`}
            type="button"
            data-state={visibility[id] ?? 'open'}
            aria-controls={`frame-${id}`}
            aria-current={focused === id ? 'true' : undefined}
            aria-label={`${title}, ${visibility[id] ?? 'open'}`}
            onClick={() => { openWindow(id); }}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{title}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
