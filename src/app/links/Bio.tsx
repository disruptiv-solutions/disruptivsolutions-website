'use client';

import Image from 'next/image';
import Link from 'next/link';
import { trackCommunityVisit, trackEvent } from '@/lib/analytics';
import { IAN_SOCIAL_URLS } from '@/lib/ian-social-links';
import { feature, links } from './links';
import s from './Bio.module.css';

const paths = {
  calendar: 'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M8 15h2M14 15h2',
  community: 'M3 20v-1a6 6 0 0 1 12 0v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a3.5 3.5 0 0 1 0 7M17 14q5 1 5 6',
  learn: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  newsletter: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
  email: 'M2 5h20v14H2zM2 6l10 8L22 6',
  speaking: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
  arrow: 'M5 19 19 5M6 5h13v13',
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function log(id: string, href: string) {
  trackEvent('bio_link_click', { link_id: id, link_url: id === 'email' ? 'mailto:' : href });
  if (id === 'community') trackCommunityVisit('links');
}

export default function Bio() {
  return <div className={s.page}>
    <div className={s.stack}>
      <header className={s.profile}>
        <h1><Image src="/links/wordmark.png" alt="Ian McDonald AI" width={1000} height={600} unoptimized priority /></h1>
        <Image className={s.portrait} src="/card/assets/ian-portrait.webp" alt="" width={100} height={100} priority />
      </header>
      <p className={s.motto}>Build. Learn. Share.</p>
      <nav aria-label="Featured and useful links" className={s.list}>
        <a className={s.hero} href={feature.href} onClick={() => log(feature.id, feature.href)}>
          <span className={s.moon} aria-hidden="true" />
          <Image src="/links/crane.webp" width={260} height={226} alt="" priority />
          <strong>{feature.title}</strong>
          <span className={s.action}>{feature.action} <Icon name="arrow" /></span>
        </a>
        {links.map(({ id, title, href }) => (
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
