'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowUpRight, MapPin } from 'lucide-react';
import { SiteHeader } from '@/components/editorial/site-header';
import { SiteFooter } from '@/components/editorial/site-footer';

const CONTACT_LINKS = [
  {
    label: 'Email',
    handle: 'calumengee@gmail.com',
    note: 'Direct inbox.',
    href: 'mailto:calumengee@gmail.com',
  },
  {
    label: 'LinkedIn',
    handle: '@calum-nguyen',
    note: 'Work & background.',
    href: 'https://linkedin.com/in/calum-nguyen',
  },
  {
    label: 'GitHub',
    handle: 'calumnguyen',
    note: 'Code & side projects.',
    href: 'https://github.com/calumnguyen',
  },
];

export default function ContactPage(): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12 pt-14 sm:pt-20 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          <header className="lg:col-span-5 space-y-5">
            <span
              className="inline-block text-[13px] font-medium"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent-rose)' }}
            >
              Contact
            </span>

            <h1
              className="text-4xl sm:text-5xl font-normal tracking-tight leading-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              Say hello
            </h1>

            <p
              className="text-base sm:text-lg leading-relaxed"
              style={{ fontFamily: 'var(--font-body)', color: 'var(--ink-soft)' }}
            >
              Email is best. LinkedIn and GitHub for work.
            </p>

            <p
              className="inline-flex items-center gap-1.5 pt-2 text-[13px]"
              style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
            >
              <MapPin className="size-3.5" />
              <span>Pasadena, CA · Ho Chi Minh City</span>
            </p>
          </header>

          <div
            className="lg:col-span-7 divide-y border-y"
            style={{ borderColor: 'var(--border)' }}
          >
            {CONTACT_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                target={item.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={
                  item.href.startsWith('mailto:')
                    ? undefined
                    : 'noopener noreferrer'
                }
                className="group flex items-center justify-between gap-4 py-6 transition-colors"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="space-y-1">
                  <span
                    className="text-[13px] font-medium"
                    style={{ fontFamily: 'var(--font-ui)', color: 'var(--accent)' }}
                  >
                    {item.label}
                  </span>
                  <p
                    className="text-xl sm:text-2xl font-normal group-hover:text-[var(--accent-rose)] transition-colors"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                  >
                    {item.handle}
                  </p>
                  <p
                    className="text-sm italic"
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--muted)' }}
                  >
                    {item.note}
                  </p>
                </div>

                <span
                  className="inline-flex items-center gap-1 text-xs shrink-0 transition-transform group-hover:translate-x-0.5"
                  style={{ fontFamily: 'var(--font-ui)', color: 'var(--muted)' }}
                >
                  {item.label === 'Email' ? (
                    <Mail className="size-4" />
                  ) : (
                    <ArrowUpRight className="size-4" />
                  )}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      </main>
      <SiteFooter />
    </div>
  );
}
