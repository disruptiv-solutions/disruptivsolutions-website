'use client';

import { useEffect, useRef, useState } from 'react';
import { decemberDay } from '../../../public/calendar-return.js';
import AppCard from './AppCard';
import Image from 'next/image';
import Link from 'next/link';
import { trackCommunityVisit, trackEvent } from '@/lib/analytics';
import { IAN_SOCIAL_URLS } from '@/lib/ian-social-links';
import { calendarApps, links } from './links';
import s from './Bio.module.css';

const paths = {
  arrow: "M5 19 19 5M6 5h13v13",
  calendar: 'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M8 15h2M14 15h2',
  community: 'M3 20v-1a6 6 0 0 1 12 0v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a3.5 3.5 0 0 1 0 7M17 14q5 1 5 6',
  learn: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  newsletter: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
  email: 'M2 5h20v14H2zM2 6l10 8L22 6',
  speaking: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function log(id: string, href: string) {
  trackEvent('bio_link_click', { link_id: id, link_url: id === 'email' ? 'mailto:' : href });
  if (id === 'community') trackCommunityVisit('links');
}

function AdventCard({ day }: { day: number }) {
  const today = day <= 25;
  const href = today ? '/calendar#today' : '/calendar';
  return <a className={s.advent} href={href} onClick={() => log('calendar', href)}>
    <span className={s.snow} aria-hidden="true" />
    <span className={s.date}>{today ? 'December ' + day : 'December 2026'}</span>
    <strong>25 Days<br/>of AI<b>.</b></strong>
    <Image src="/links/santa-crane.webp" alt="" width={320} height={320} priority />
    <span className={s.doors} aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) =>
        <span key={i} data-today={day === i + 1}>{i + 1}</span>)}
    </span>
    <span className={s.action}>{today ? 'Open today’s gift' : 'Open calendar'} <Icon name="arrow"/></span>
  </a>;
}

function Apps({ day, december }: { day: number; december: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const apps = Object.entries(calendarApps).flatMap(([n, app]) =>
    app && app.id !== 'wishes' && Number(n) <= day ? [app] : []).reverse();
  const count = apps.length + Number(december);
  if (!count) return null;

  function move(to: number) {
    const el = rail.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) * to / (count - 1);
  }

  return <section className={s.apps} aria-label="More to explore">
    <div className={s.controls}>
      <h2>More to explore</h2>
      {count > 1 && <>
        <button type="button" aria-label="Previous app" disabled={index === 0} onClick={() => move(index - 1)}>←</button>
        <button type="button" aria-label="Next app" disabled={index === count - 1} onClick={() => move(index + 1)}>→</button>
      </>}
    </div>
    <div className={s.rail} ref={rail} onScroll={({ currentTarget: el }) => {
      const width = el.scrollWidth - el.clientWidth;
      if (width) setIndex(Math.round(Math.max(0, Math.min(1, el.scrollLeft / width)) * (count - 1)));
    }}>
      {december && <div className={s.calendarSlide}><AdventCard day={day} /></div>}
      {apps.map(app => <AppCard key={app.id} app={app} onLaunch={() => log(app.id, app.href)} />)}
    </div>
  </section>;
}

export default function Bio({ initialDay }: { initialDay: number }) {
  const [day, setDay] = useState(initialDay);
  useEffect(() => {
    const update = () => setDay(decemberDay(new Date()));
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  const featured = day >= 11 && calendarApps[11];
  const december = day > 0 && day <= 31;

  return <div className={s.page}>
    <div className={s.stack}>
      <header className={s.profile}>
        <h1><Image src="/links/wordmark.png" alt="Ian McDonald AI" width={1000} height={600} unoptimized priority /></h1>
        <Image className={s.portrait} src="/card/assets/ian-portrait.webp" alt="" width={100} height={100} priority />
      </header>
      <p className={s.motto}>Build. Learn. Share.</p>
      <nav aria-label="Featured and useful links" className={s.list}>
        {featured && <AppCard app={featured} titleId="featured-wishes" onLaunch={() => log(featured.id, featured.href)} />}
        <Apps day={day} december={december} />
        {links.filter(link => !december || link.id !== 'calendar').map(({ id, title, href }) => (
          <a className={s.row} key={id} href={href} onClick={() => log(id, href)}>
            <Icon name={id} />{title}<Icon name="arrow" />
          </a>
        ))}
      </nav>
      <nav className={s.social} aria-label="Social profiles">
        {Object.entries(IAN_SOCIAL_URLS).map(([name, href]) => (
          <a key={name} aria-label={name} href={href} onClick={() => log(name.toLowerCase(), href)}>
            {name === 'TikTok' ?
              <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M14 2h3.4A5.5 5.5 0 0 0 23 7.5V11a9 9 0 0 1-5.6-1.9v6.6a6.7 6.7 0 1 1-7.8-6.6v3.6a3.2 3.2 0 1 0 4.4 3Z" /></svg> :
              <Image src={'/card/assets/social-' + name.toLowerCase() + '.svg'} width={23} height={23} alt="" />}
          </a>
        ))}
      </nav>
      <Link className={s.home} href="/" onClick={() => log('home', '/')}>ianmcdonald.ai</Link>
    </div>
  </div>;
}
