"use client";

import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { trackButtonClick } from '@/lib/analytics';
import { IAN_COMMUNITY_URL } from '@/lib/ian-community';
import { SESSION_BOOK_URL } from '@/lib/talks';
import styles from './Site.module.css';

export default function SiteHeader({ home = false, previous = false }: { home?: boolean; previous?: boolean }) {
  const path = usePathname();
  const showPaths = home && !previous;
  const [mobileLabel, mobileHref, action] = showPaths ? ['Work with me', '#speaking', 'work_with_ian']
    : path === '/speaking' ? ['Plan a session', '#book', 'plan_session']
    : path === '/build' ? ['Book a plan', SESSION_BOOK_URL, 'game_plan']
    : path === '/learn' ? ['Join live', '#learn-live', 'learn_live']
    : path === '/community' ? ['Join free', IAN_COMMUNITY_URL, 'join_community']
    : ['Work with me', '/build', 'work_with_ian'];
  const bookingPage = path === '/speaking' || path === '/build';
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) { setOpen(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className={styles.header} data-brand={previous ? undefined : "ian"}>
    <div className={styles.headerInner}>
      <Link href={home ? '#top' : '/'} className={styles.brand} aria-label="Ian McDonald AI home" onClick={() => setOpen(false)}>
        {previous ? "Ian McDonald" : <span className={styles.mark}><Image priority src="/brand/ian-wordmark.png" width={1000} height={600} alt="Ian McDonald AI" /></span>}
      </Link>
      <Link className={styles.mobileCommunity} href={mobileHref} onClick={() => { setOpen(false); trackButtonClick(action, 'site_mobile_header'); }}>{mobileLabel}</Link>
      <button ref={menuButton} type="button" className={styles.menuButton} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}><span /><span /></button>
      <nav id="site-navigation" aria-label="Main navigation" className={`${styles.nav} ${open ? styles.navOpen : ''}`}>
        {!previous && <div className={styles.phoneLinks}>
          {[
            ['Learn for free', '/learn'], ['Get a Game Plan', SESSION_BOOK_URL],
            ['Have it built', 'https://www.disruptiv.solutions/pricing#packages-title'],
            ['Speaking & training', '/speaking'], ['About Ian', '/about'], ['Contact', '/contact'],
          ].map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}<span aria-hidden="true">↗</span></Link>)}
          <Link className={styles.featuredLesson} href={home ? '#newsletter' : '/#newsletter'}
            onClick={() => { setOpen(false); trackButtonClick('free_lesson', 'site_mobile_nav'); }}>
            <small>Free TASK lesson</small>Stop repeating yourself.
            <span aria-hidden="true">↗</span>
          </Link>
        </div>}
        <div className={styles.navLinks}>{[
          ['Home', '/'], ['Speaking & training', '/speaking'], ['Learn', '/learn'],
          ['About', '/about'],
        ].map(([label, href]) => <Link key={label} href={href} aria-current={path === href ? "page" : path?.startsWith(href + "/") ? "location" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}</div>
        <Link href={IAN_COMMUNITY_URL} className={styles.communityCta} onClick={() => { setOpen(false); trackButtonClick('join_community', 'site_navigation'); }}>Join free <span aria-hidden="true">→</span></Link>
        <Link href={bookingPage ? mobileHref : showPaths ? '#speaking' : '/build'} className={styles.navCta} onClick={() => { setOpen(false); trackButtonClick(bookingPage ? action : 'work_with_ian', home ? 'home_v2_nav' : 'site_nav'); }}>{bookingPage ? (path === '/build' ? 'Book a Game Plan' : mobileLabel) : 'Work with me'} <span aria-hidden="true">↗</span></Link>
      </nav>
    </div>
  </header>;
}
