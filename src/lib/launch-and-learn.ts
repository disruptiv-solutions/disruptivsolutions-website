export const LAUNCH_AND_LEARN = {
  schedule: 'Wednesdays / 1–2 PM Central / LaunchBox',
  meetingUrl: 'https://www.launchbox.space/ianmcdonaldai/events?event=bVf3mwv8aSCFC4TfyTAS',
} as const;

// LaunchBox's public series meets Wednesday at 1 PM Chicago time, including
// daylight saving time. At 18:00 UTC it is always the same date in Chicago.
const centralHour = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23',
});
const centralDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', weekday: 'long', month: 'long', day: 'numeric',
});

export function launchSession(now: Date) {
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() + (3 - start.getUTCDay() + 7) % 7);
  for (;;) {
    start.setUTCHours(18, 0, 0, 0);
    start.setUTCHours(18 + 13 - Number(centralHour.format(start)));
    const end = new Date(start.getTime() + 3600000);
    if (end > now) return { start, end, label: centralDate.format(start), live: now >= start };
    start.setUTCDate(start.getUTCDate() + 7);
  }
}

export function launchCalendar(now: Date) {
  const { start, end } = launchSession(now);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace('.000', '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ian McDonald//Launch and Learn//EN',
    'BEGIN:VEVENT', 'UID:launch-' + stamp(start) + '@ianmcdonald.ai',
    'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(start), 'DTEND:' + stamp(end),
    'SUMMARY:Launch & Learn with Ian McDonald', 'LOCATION:Online on LaunchBox',
    'DESCRIPTION:Bring a task or question. Join on LaunchBox\\n' + LAUNCH_AND_LEARN.meetingUrl,
    'URL:' + LAUNCH_AND_LEARN.meetingUrl, 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(line => line.replace(/(.{72})(?=.)/g, '$1\r\n ')).join('\r\n');
}

export const archive = 'https://www.launchbox.space/help/launch-and-learn';
export const replays = [
  { date: '2026-11-04', label: 'Nov 4, 2026', minutes: 51, title: 'Turn a task you do every week into a lesson', art: 'service-business-hub' },
  { date: '2026-10-28', label: 'Oct 28, 2026', minutes: 58, title: 'Find one job you can hand off to your AI', art: 'service-ai-automation' },
  { date: '2026-10-21', label: 'Oct 21, 2026', minutes: 82, title: 'Turn a website into a short video ad', art: 'service-video-social' },
];
