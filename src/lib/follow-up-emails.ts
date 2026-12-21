import { lessonPath, followUpPath } from './follow-up';
import { LAUNCH_AND_LEARN } from './launch-and-learn';
import { SESSION_BOOK_URL } from './talks';

const site = 'https://www.ianmcdonald.ai';

export const followUpEmails = [
  {
    day: 0,
    subject: 'Your free lesson — Stop Repeating Yourself',
    text: `What’s one thing you’ve done three times this week?

Open the interactive TASK lesson here
${site}${lessonPath}

I’d start with the Daily Brief. Use the sample notes, then see whether AI catches the estimate you promised to send. You can also try a customer reply or bring your own task.

Take stock of the job. Ask and adjust. Save what works. Keep it running. The important part is testing the instructions again with a different example.

If you’re coming out of a meeting, here’s a shortcut for drafting the follow-up
${site}${followUpPath}

Ian`,
  },
  {
    day: 2,
    subject: 'Try your saved instructions on a second call',
    text: `“Let’s talk Friday” and “I’ll send the proposal Friday” are two very different things.

When I use AI after a call, I check every promise against my notes. If a date is missing, I’d rather ask the other person than put words in their mouth.

Here’s how I work through a discovery call in Gemini, from the first question to a follow-up I’m ready to send.

Watch the walkthrough
${site}/learn/meeting-follow-through

Ian`,
  },
  {
    day: 5,
    subject: 'Bring one thing you’re stuck on Wednesday',
    text: `Which step of your routine still takes too long? Bring a version with the names and private details removed.

On Wednesdays I share my screen and work through real questions at Launch & Learn. You can try it along with me or just watch.

It’s free, Wednesdays from 1 to 2 PM Central.

Join us here
${LAUNCH_AND_LEARN.meetingUrl}

Ian`,
  },
  {
    day: 8,
    subject: 'Want to work through one real task together?',
    text: `Maybe you’ve got the email handled, but the quote still needs writing and nobody put the next call on the calendar.

If you want to work through that together, bring one real task to a Game Plan Session. We’ll use the tools you already have and write down the steps so you can do it again.

It’s 90 minutes, one-on-one, for $297. That counts toward your first package if you decide to have me build it.

Book a Game Plan
${SESSION_BOOK_URL}

Or just hit reply and tell me where you’re getting stuck.

Ian`,
  },
] as const;
