'use client';

import { useEffect, useState } from 'react';
import { LAUNCH_AND_LEARN, launchSession } from '@/lib/launch-and-learn';
import { trackButtonClick, trackCommunityVisit } from '@/lib/analytics';
import s from './Home.module.css';

export default function NextSession() {
  const [session, setSession] = useState<ReturnType<typeof launchSession>>();
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = new Date();
      const next = launchSession(now);
      setSession(next);
      const change = next.live ? next.end : next.start;
      timer = window.setTimeout(refresh, change.getTime() - now.getTime() + 50);
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return <>
    <div className={s.schedule}>
      <span>{session?.live ? 'Happening now' : 'Next live session'}</span>
      <time dateTime={session?.start.toISOString()}>{session?.label ?? 'Wednesday'}</time>
      <small>1–2 PM Central · Online on LaunchBox</small>
    </div>
    <div className={s.showActions}>
      <a className={s.primary} href={LAUNCH_AND_LEARN.meetingUrl} onClick={() => trackCommunityVisit('home_live')}>
        {session?.live ? 'Join now' : 'Save my spot'}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </a>
      {!session?.live && <a className={s.link} href="/launch-learn.ics" download onClick={() => trackButtonClick('add_to_calendar', 'home_learn')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 2v6M17 2v6M3 10h18M12 12v7M8.5 15.5h7"/>
        </svg>
        Add to calendar
      </a>}
    </div>
  </>;
}
