'use client';

import { trackEvent } from '@/lib/analytics';
import '../../public/calendar-return.css';

export default function CalendarReturn({ day }: { day?: number }) {
  return (
    <a className="calendar-return" href={day ? '/calendar#day-' + day : '/calendar'}
      aria-label={day ? 'Back to calendar, day ' + day : 'Open the Christmas calendar'}
      onClick={() => trackEvent('calendar_return', { day })}>
      <span className="calendar-date" aria-hidden="true">{day ?? 25}</span>
      <span>{day && <span className="calendar-prefix">Back to </span>}Calendar</span>
    </a>
  );
}
