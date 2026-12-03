'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Inbox, MapPin } from 'lucide-react';
import { MailPetalIcon } from '@/components/botanical/botanical-icons';
import { EditorialReveal } from '@/components/botanical/editorial-reveal';
import { ContactForm } from './contact-form';
import { CONTACT_LINKS } from '@/lib/contact-links';
import type { SharedPiece } from '@/lib/shared-piece';

export function ContactPanel({ piece }: { piece?: SharedPiece }): React.JSX.Element {
  return (
    <main className="editorial-folio mx-auto my-3 sm:my-6 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-5xl rounded-2xl px-5 sm:px-10 pt-8 sm:pt-12 pb-12">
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
              <MailPetalIcon className="size-4.5" aria-hidden="true" />
              <span>Contact</span>
            </span>
          </EditorialReveal>
          <EditorialReveal delay={0.14}>
            <h1
              className="text-4xl sm:text-5xl font-normal tracking-tight leading-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              Calum’s live inbox
            </h1>
          </EditorialReveal>
          <EditorialReveal
            as="p"
            delay={0.26}
            className="text-base sm:text-lg leading-relaxed"
          >
            <span style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}>
              Send Calum a private message on this website. Come back to My messages
              to read his replies and keep the conversation going.
            </span>
          </EditorialReveal>
        </header>

        <section
          aria-labelledby="new-message-heading"
          className="min-w-0 overflow-hidden rounded-xl border lg:col-span-7 lg:row-span-2"
          style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--surface)' }}
        >
          <header
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-3 sm:px-5"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-elevated)', fontFamily: 'var(--font-ui)' }}
          >
            <h2 id="new-message-heading" className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--ink)' }}>
              <Inbox className="size-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
              New message
            </h2>
            <Link href="/messages" className="inline-flex min-h-8 items-center gap-1.5 text-sm underline underline-offset-4" style={{ color: 'var(--ink-soft)' }}>
              My messages <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </header>
          <div className="p-4 sm:p-5">
            <ContactForm piece={piece} />
          </div>
        </section>

        <section aria-labelledby="other-contact-heading" className="lg:col-span-5 space-y-5">
          <h2 id="other-contact-heading" className="text-sm font-medium" style={{ fontFamily: 'var(--font-ui)', color: 'var(--ink)' }}>
            Other ways to reach Calum
          </h2>
          <div className="divide-y border-y" style={{ borderColor: 'var(--border)' }}>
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
                    <MailPetalIcon className="size-5 opacity-90" aria-hidden="true" />
                  ) : (
                    <ArrowUpRight className="size-4" style={{ color: 'var(--muted)' }} aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </div>

          <p
            className="inline-flex items-center gap-1.5 text-[13px]"
            style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
          >
            <MapPin className="size-3.5" aria-hidden="true" />
            <span>Pasadena, CA · Ho Chi Minh City</span>
          </p>
        </section>
      </motion.div>
    </main>
  );
}
