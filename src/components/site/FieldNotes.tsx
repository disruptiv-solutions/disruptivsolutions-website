import { archive, replays } from '@/lib/launch-and-learn';
import s from './FieldNotes.module.css';

const notes: Record<string, { title: string; lesson: string; prompt: string; check: string }> = {
  '2026-11-04': {
    title: 'Teach the next person how you do it',
    lesson: 'Next time you show someone how to do a job, talk through it while you work. Include the part you usually skip because it feels obvious. That’s often where the next person gets stuck.',
    prompt: 'Turn these notes into a short lesson for someone doing this for the first time. Give them one thing to try. Flag any steps I left out.',
    check: 'Hand the lesson to someone who hasn’t done the task. See where they stop and fix that step first.',
  },
  '2026-10-28': {
    title: 'Give AI the first draft of one job',
    lesson: 'Think about the last five things you did at work. Which one will you do again tomorrow? Start there. For a follow-up email, you already have the ingredients in your meeting notes.',
    prompt: 'Draft a short follow-up from these notes. List each commitment and who made it. If a date is missing, leave it out and flag it for me.',
    check: 'Compare every name, date and promise with your notes before you send it.',
  },
  '2026-10-21': {
    title: 'Turn your homepage into a video script',
    lesson: 'Your homepage might explain six services. A 20-second video has room for one. Pick the one you want the next customer to ask about and copy that paragraph.',
    prompt: 'Use this paragraph to write a 20-second video script. Start with a problem my customer recognizes. Suggest one shot I can film on my phone and end with one action.',
    check: 'Read it aloud with a timer running. Cut anything you wouldn’t say to a customer in person.',
  },
};

export default function FieldNotes() {
  return <section className={s.notes} aria-labelledby="field-title">
    <h2 id="field-title">From Launch &amp; Learn</h2>
    <p>Three short notes to try on your own. Each includes a prompt and the original session.</p>
    {replays.filter(r => notes[r.date]).map(({date,label}) => {
      const note = notes[date];
      return <details key={date}>
        <summary>{note.title}<span aria-hidden="true">+</span></summary>
        <p>{note.lesson}</p>
        <blockquote>{note.prompt}</blockquote>
        <p>{note.check}</p>
        <a href={archive + '/' + date}>Watch the {label} session ↗</a>
      </details>;
    })}
  </section>;
}
