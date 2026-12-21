import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = ts.transpileModule(readFileSync('src/lib/launch-and-learn.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { launchSession, launchCalendar, LAUNCH_AND_LEARN } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

test('Wednesday session stays available through 1:59 PM Central, then rolls forward', () => {
  for (const [now, expected, live] of [
    ['2026-12-21T08:00Z', '2026-12-23T19:00Z', false],
    ['2026-12-23T19:00Z', '2026-12-23T19:00Z', true],
    ['2026-12-23T19:59Z', '2026-12-23T19:00Z', true],
    ['2026-12-23T20:00Z', '2026-12-30T19:00Z', false],
    ['2026-12-30T21:00Z', '2027-01-06T19:00Z', false],
    ['2027-03-10T20:00Z', '2027-03-17T18:00Z', false],
    ['2027-11-03T19:00Z', '2027-11-10T19:00Z', false],
  ]) {
    const session = launchSession(new Date(now));
    assert.equal(session.start.getTime(), Date.parse(expected), now);
    assert.equal(session.end - session.start, 3600000);
    assert.equal(session.live, live);
  }
});

test('single-event calendar contains the public link and correct UTC times', () => {
  const data = launchCalendar(new Date('2026-12-21T08:00Z'));
  assert.ok(data.split('\r\n').every(line => line.length <= 75));
  const unfolded = data.replaceAll('\r\n ', '');
  assert.ok(unfolded.includes('URL:' + LAUNCH_AND_LEARN.meetingUrl));
  assert.match(unfolded, /DTSTART:20261223T190000Z\r\nDTEND:20261223T200000Z/);
  assert.ok(unfolded.endsWith('END:VCALENDAR\r\n'));
});
