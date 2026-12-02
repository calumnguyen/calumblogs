import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { allProjects } from 'contentlayer/generated';
import { allCaseStudies } from '@/lib/case-studies';
import { caseStudyHref } from '@/lib/case-study-links';
import { kindLabel, toWritingSummary } from '@/lib/writings';
import { Workspace } from './workspace';
import styles from './window.module.css';

export const metadata: Metadata = {
  title: 'Calum’s desk · Window preview',
  robots: { index: false, follow: false },
};

const readingList = ['cua-guong', 'an-unsent-note-1', 'reality-set-in'];

export default function WindowPreview(): React.JSX.Element {
  const writings = readingList.flatMap((slug) => {
    const project = allProjects.find((item) => item.slug === slug && item.published !== false);
    return project ? [toWritingSummary(project)] : [];
  });
  const studies = allCaseStudies().slice(0, 2);

  return (
    <Workspace
      content={{
        home: (
          <div className={styles.home}>
            <div className={styles.painting} aria-hidden="true">
              <Image
                src="/hero-still-life.jpg"
                alt=""
                fill
                sizes="(min-width: 1200px) 450px, (min-width: 761px) 33vw, 60vw"
              />
            </div>
            <div className={styles.homeCopy}>
              <p className={styles.eyebrow}>Calum Nguyen</p>
              <h3>Short-lived moments<br /><em>&amp; unsent letters.</em></h3>
              <p>Notes, confessions, and poems from California and Saigon.</p>
            </div>
          </div>
        ),
        writings: (
          <div className={styles.reading}>
            <h3>The reading room</h3>
            <ul className={styles.readingList}>
              {writings.map((writing) => (
                <li key={writing.slug}>
                  <Link href={`/blogs/${writing.slug}`}>
                    <span lang={writing.lang === 'vi' ? 'vi' : 'en'}>{writing.title}</span>
                    <small>{kindLabel(writing.kind)}</small>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link className={styles.textLink} href="/blogs">
              All writings <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        ),
        work: (
          <div className={styles.work}>
            <div className={styles.workHeading}>
              <h3>Selected work</h3>
              <Link className={styles.textLink} href="/work">
                View work <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <ul className={styles.studies}>
              {studies.map((study) => (
                <li key={study.slug}>
                  <Link href={caseStudyHref(study.slug)}>
                    <small>{study.company} · Case study</small>
                    <span>{study.topic}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ),
        about: (
          <div className={styles.about}>
            <Image
              src="/botanical/philodendron-top.png"
              alt=""
              fill
              sizes="(min-width: 761px) 440px, 90vw"
            />
            <div className={styles.aboutCopy}>
              <h3>Calum Nguyen</h3>
              <p>I write and build the systems small companies run on.</p>
              <div className={styles.aboutLinks}>
                <Link className={styles.textLink} href="/about">
                  About me <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <Link className={styles.textLink} href="/contact">
                  Get in touch <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ),
      }}
    />
  );
}
