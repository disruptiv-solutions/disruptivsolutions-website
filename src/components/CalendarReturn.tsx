'use client';

import { useEffect, useRef } from 'react';
import { attachCalendar } from '../../public/calendar-return.js';
import { trackEvent } from '@/lib/analytics';
import '../../public/calendar-return.css';

export default function CalendarReturn({ day }: { day?: number }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => attachCalendar(link.current), []);
  return (
    <a ref={link} className="calendar-return" href={day ? '/calendar#day-' + day : '/calendar'}
      aria-label={day ? 'Back to calendar, day ' + day : 'Open the Christmas calendar'}
      onClick={() => trackEvent('calendar_return', { day })}>
      <span className="calendar-date" aria-hidden="true">{day ?? 25}</span>
      <span className="calendar-label">25 Days of AI</span>
    </a>
  );
}
