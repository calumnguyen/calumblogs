'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { MailPetalIcon } from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { ContactForm } from './contact-form';
import { CONTACT_LINKS } from '@/lib/contact-links';

interface ContactPanelProps {
  /** Heading level-1 copy. */
  title?: string;
}

/** Message form + direct links. Used on the homepage (contact path) and /contact. */
export function ContactPanel({
  title = 'Write to Calum',
}: ContactPanelProps): React.JSX.Element {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 sm:px-10 pt-12 sm:pt-16 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-x-14 gap-y-10 items-start"
      >
        <header className="lg:col-span-5 space-y-5">
          <EditorialReveal delay={0.04} y={10}>
            <span
              className="inline-flex items-center gap-2 text-[13px] font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
            >
              <MailPetalIcon className="size-4.5" />
              <span>Contact</span>
            </span>
          </EditorialReveal>
          <EditorialReveal delay={0.14}>
            <h1
              className="text-4xl sm:text-5xl font-normal tracking-tight leading-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              {title}
            </h1>
          </EditorialReveal>
          <EditorialReveal
            as="p"
            delay={0.26}
            className="text-base sm:text-lg leading-relaxed"
          >
            <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              Leave a note right here and it lands in his inbox. Or use whichever
              door you prefer below.
            </span>
          </EditorialReveal>

        </header>

        <div className="lg:col-span-7 lg:row-span-2">
          <ContactForm />
        </div>

        <div className="lg:col-span-5 space-y-5">
            <div className="divide-y border-y pt-0" style={{ borderColor: 'var(--border)' }}>
              {CONTACT_LINKS.map((item) => {
                const isMail = item.href.startsWith('mailto:');
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    target={isMail ? undefined : '_blank'}
                    rel={isMail ? undefined : 'noopener noreferrer'}
                    className="group flex items-center justify-between gap-4 py-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span>
                      <span
                        className="block text-[12px] font-medium"
                        style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
                      >
                        {item.label}
                      </span>
                      <span
                        className="block text-lg group-hover:text-[var(--accent-rose)] transition-colors"
                        style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                      >
                        {item.handle}
                      </span>
                    </span>
                    {isMail ? (
                      <MailPetalIcon className="size-5 opacity-90" />
                    ) : (
                      <ArrowUpRight className="size-4" style={{ color: 'var(--muted)' }} />
                    )}
                  </Link>
                );
              })}
            </div>

            <p
              className="inline-flex items-center gap-1.5 text-[13px]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              <MapPin className="size-3.5" />
              <span>Pasadena, CA · Ho Chi Minh City</span>
            </p>
        </div>
      </motion.div>
    </main>
  );
}
