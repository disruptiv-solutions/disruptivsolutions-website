import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PromptCopy from './PromptCopy';
import s from './follow-up.module.css';

export const metadata: Metadata = {
  title: 'Your follow-up prompt | Ian McDonald',
  robots: { index: false, follow: false },
};

export default async function FollowUp({ searchParams }: { searchParams: Promise<{ delivery?: string; preview?: string }> }) {
  const { delivery, preview } = await searchParams;
  const testing = process.env.NODE_ENV === 'development' && preview === '1';
  return <article className={s.page}>
    {testing && <p className={s.preview}>Local preview. No email sent or subscription created. <Link href="/follow-up/emails">Preview the four emails →</Link></p>}
    <div className={s.grid}>
      <div className={s.intro}>
        <Image className={s.art} alt="" src="/brand/follow-up-crane.webp" width={162} height={162} unoptimized />
        <p className={s.label}>Free AI prompt</p>
        <h1>Here’s your <span>follow-up prompt.</span></h1>
        {delivery === 'sent' && <p>I’ve emailed you a copy, too.</p>}
        {delivery === 'existing' && <p>You’re already on the list. Your prompt is right here.</p>}
        {delivery === 'online' && <p>You’re on the list. I couldn’t send a copy by email, so save this page.</p>}
        <p>Copy the prompt into ChatGPT, Claude or Gemini. Replace the last line with your meeting notes. A few bullet points are plenty.</p>
        <p>Leave out private details. Before you send anything, check every name, date and promise.</p>
      </div>
      <PromptCopy />
    </div>
    <section className={s.example}>
      <div>
        <p className={s.label}>Try it with these notes</p>
        <h2>From a call to a clear next step.</h2>
        <blockquote>“Sam needs a quote for the storefront windows. I said I’d send two tint options by Thursday. Sam will send photos. Still need measurements.”</blockquote>
      </div>
      <div>
        <p className={s.label}>Example draft</p>
        <h3>Two options for your storefront</h3>
        <p>Hi Sam,</p>
        <p>I’ll send over two tint options for your storefront by Thursday. When you send the photos, could you include the width and height of each window so I can price it accurately?</p>
        <p>Thanks!</p>
        <ul>
          <li><strong>My promise</strong> — Send two options by Thursday.</li>
          <li><strong>Waiting on Sam</strong> — Photos. No date agreed.</li>
          <li><strong>Next step</strong> — Ask for measurements in the follow-up.</li>
        </ul>
      </div>
    </section>
    <Link className={s.lesson} href="/learn/meeting-follow-through">Watch me work through a whole call →</Link>
  </article>;
}
