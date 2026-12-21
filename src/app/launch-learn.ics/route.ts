import { launchCalendar } from '@/lib/launch-and-learn';

export const dynamic = 'force-dynamic';

export function GET() {
  return new Response(launchCalendar(new Date()), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Launch-and-Learn.ics"',
      'Cache-Control': 'no-store',
    },
  });
}
