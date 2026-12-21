import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import TaskLesson from './TaskLesson';
import s from './task.module.css';

export const metadata: Metadata = {
  title: 'Stop Repeating Yourself | Ian McDonald',
  description: 'Turn a task you do over and over into a reusable AI workflow. Try the four TASK steps with a Daily Brief or your own example.',
  robots: { index: false, follow: false },
};

export default async function TaskPage({searchParams}: { searchParams: Promise<{delivery?:string;preview?:string}> }) {
  const {delivery,preview} = await searchParams;
  return <article className={s.page}>
    {process.env.NODE_ENV === 'development' && preview === '1' &&
      <p className={s.notice}>Local preview. No email sent or subscription created. <Link href="/follow-up/emails">Review the four emails →</Link></p>}
    {delivery === 'sent' && <p className={s.notice}>Your lesson is ready. I’ve emailed you the link, too.</p>}
    {delivery === 'existing' && <p className={s.notice}>You’re already on the list. Here’s your lesson.</p>}
    {delivery === 'online' && <p className={s.notice}>You’re on the list. I couldn’t send the email, so bookmark this lesson.</p>}
    <div className={s.heading}>
      <div>
        <p className={s.label}>Free lesson · The TASK method</p>
        <h1>Stop repeating <span>yourself.</span></h1>
        <p>Pick a task you do over and over. I’ll show you how to teach AI your way of doing it, test it twice and save what works.</p>
      </div>
      <Image src="/brand/follow-up-crane.webp" width={176} height={176} alt="" unoptimized />
    </div>
    <TaskLesson />
    <div className={s.more}>
      <Link href="/follow-up">Bonus prompt · Follow up after a call →</Link>
      <Link href="/#learn">Try it with me on Wednesday →</Link>
    </div>
  </article>;
}
