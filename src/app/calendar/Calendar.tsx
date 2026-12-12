'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { decemberDay, excuses, gifts } from './gifts';
import s from './paper.module.css';

export default function Calendar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [today, setToday] = useState(0);
  const [day, select] = useState(0);
  const [opened, setOpened] = useState<number[]>([]);
  const [status, setStatus] = useState('');
  useEffect(() => {
    const update = () => setToday(decemberDay(new Date()));
    update();
    const target = location.hash.slice(1);
    if (/^day-([1-9]|1[0-9]|2[0-5])$/.test(target)) {
      document.getElementById(target)?.focus({ preventScroll: true });
    }
    const clock = setInterval(update, 30000);
    try {
      const saved = JSON.parse(localStorage.advent2026 || '[]');
      if (Array.isArray(saved)) setOpened(saved.filter(Number.isInteger));
    } catch {}
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    if (today && today <= 25 && location.hash === '#today') {
      history.replaceState(history.state, '', '#day-' + today);
      const door = document.getElementById('day-' + today);
      door?.focus();
      door?.click();
    }
  }, [today]);

  function open(n: number) {
    setStatus('');
    select(n);
    if (n <= today) {
      const next = Array.from(new Set([...opened, n]));
      setOpened(next);
      try { localStorage.advent2026 = JSON.stringify(next); } catch {}
      trackEvent('advent_open', { day: n });
    }
    dialog.current?.showModal();
  }

  const locked = day > today;
  const title = locked ? 'Still wrapped.' : day <= 10 ? 'We were naughty.' :
    day === 11 ? 'A Thousand Wishes' : day === 12 ? 'The Ornament Tree' : gifts[day-13][0];
  const message = day <= 10 ? excuses[day-1] : day === 11 ? 'Send a paper crane across the water. Open a wish from a stranger.' :
    day === 12 ? 'Turn one photo into a keepsake. Share it with someone you love or hang it on our community tree.' : gifts[day-13][1];

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus('Copied!');
      trackEvent('advent_prompt_copy', { day });
    } catch { setStatus('Select the prompt above to copy it.'); }
  }

  return <div className={s.winter}>
    <div className={s.wrap}>
      <header className={s.bar}>
        <a href="/links">Ian McDonald <b>AI</b></a>
        <a href="/play">Playground →</a>
      </header>
      <div className={s.intro}>
        <p>DECEMBER 2026</p>
        <h1>25 Days<br/>of AI<span>.</span></h1>
        <Image src="/links/santa-crane.webp" alt="Origami crane wearing a Santa hat" width={320} height={320} priority />
      </div>
      <p className={s.subtitle}>We were naughty. We missed the first ten days. Open a door to hear our excuses.</p>
      <div className={s.doors} role="group" aria-label="December advent calendar">
        {Array.from({ length: 25 }, (_, i) => {
          const n = i + 1;
          const visited = opened.includes(n);
          return <button type="button" key={n} id={'day-' + n} className={s.door} onClick={() => open(n)}
            data-future={n > today} data-gift={n > 10} data-seen={visited}
            aria-current={today === n ? 'date' : undefined}
            aria-label={'December ' + n + (n > today ? ', locked' : visited ? ', opened' : ', open door')}>
            {n}{visited && <small aria-hidden="true">✓</small>}
          </button>;
        })}
      </div>
      {today >= 12 && <button type="button" className={s.shortcut} onClick={() => open(12)}>12 · The Ornament Tree →</button>}
      {today >= 11 && <button type="button" className={s.shortcut} onClick={() => open(11)}>11 · A Thousand Wishes →</button>}
      <p className={s.note}>{today > 25 ? 'All 25 doors are open.' : 'New doors open at midnight Central.'}</p>
      <a className={s.community} href="/community" onClick={() => trackEvent('play_community_click',{experience:'calendar'})}>Learn to build with me →</a>
    </div>
    <dialog ref={dialog} className={s.gift} aria-labelledby="gift-title" onClick={e => { if(e.target === dialog.current) dialog.current.close(); }}>
      <article key={day}>
        <button type="button" className={s.close} aria-label="Close door" onClick={() => dialog.current?.close()}>×</button>
        <small>DECEMBER {day}</small>
        <h2 id="gift-title">{title}</h2>
        {!locked && day === 11 && <Image src="/links/crane.webp" width={128} height={111} alt="" />}
        {!locked && day === 12 && <Image src="/links/ornament.webp" width={130} height={130} alt="Golden retriever ornament" />}
        <p>{locked ? 'Come back December ' + day + ' to open this one.' : message}</p>
        {!locked && day <= 10 && <button className={s.cta} onClick={() => open(day + 1)}>Next door →</button>}
        {!locked && day === 11 && <a className={s.cta} href="/play/wishes" onClick={() => trackEvent('play_launch',{experience:'wishes',source:'calendar'})}>Open the ocean →</a>}
        {!locked && day === 12 && <a className={s.cta} href="/play/ornaments" onClick={() => trackEvent('play_launch',{experience:'ornaments',source:'calendar'})}>Make an ornament →</a>}
        {!locked && day > 12 && <>
          <button className={s.cta} onClick={copy}>Copy prompt</button>
          <p role="status">{status}</p>
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Try it in ChatGPT →</a>
        </>}
      </article>
    </dialog>
  </div>;
}
