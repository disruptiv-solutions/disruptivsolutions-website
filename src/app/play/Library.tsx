'use client';

import { useEffect, useState } from 'react';
import { decemberDay } from '../calendar/gifts';
import { calendarApps } from '../links/links';
import CalendarReturn from '@/components/CalendarReturn';
import Image from 'next/image';
import { trackEvent } from '@/lib/analytics';
import s from '../calendar/paper.module.css';

const experiences = [
  { id:'globe', title:'A Little World', href:'/play/globe', image:'globe', copy:'Turn a favorite photo into a snow globe and send it to someone you love.', action:'Make a globe' },
  { id:'ornaments', title:'A Thousand Ornaments', href:'/play/ornaments', image:'ornament', copy:'Turn a favorite photo into an ornament for our community tree.', action:'Make an ornament' },
  { id:'wishes', title:'A Thousand Wishes', href:'/play/wishes', image:'crane', copy:'Leave a wish for a stranger. Open one for yourself.', action:'Make a wish' },
  { id:'calendar', title:'25 Days of AI', href:'/calendar', image:'santa-crane', copy:'A December surprise behind every paper door.', action:'Pick a door' },
];

export default function Library() {
  const [day, setDay] = useState(0);
  useEffect(() => { setDay(decemberDay(new Date())); }, []);
  const items = [...[17, 15, 14].flatMap(n => {
    const app = calendarApps[n];
    return app && day >= n ? [{ ...app, copy: app.description }] : [];
  }), ...experiences];
  return <div className={s.library}><div className={s.wrap}>
    <header className={s.bar}><a href="/links">Ian McDonald <b>AI</b></a><CalendarReturn /></header>
    <h1>AI Playground<span>.</span></h1>
    {items.map(item => <a className={s.card} key={item.id} href={item.href}
      onClick={() => trackEvent('play_launch', { experience:item.id, source:'playground' })}>
      <Image width={220} height={220} src={'/links/'+item.image+'.webp'} alt="" priority />
      <h2>{item.title}</h2><p>{item.copy}</p><strong>{item.action} →</strong>
    </a>)}
    <a className={s.community} href="/community" onClick={() => trackEvent('play_community_click',{experience:'library'})}>Learn to build with me →</a>
  </div></div>;
}
