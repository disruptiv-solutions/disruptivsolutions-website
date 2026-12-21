import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import s from './About.module.css';

export const metadata: Metadata = { title: 'About Ian McDonald | AI Educator, Speaker & Builder', description: 'How a kid from Pensacola went from working in recovery treatment to building software and teaching AI in Houston.' };

export default function AboutPage() {
  return <>
    <section className={s.intro}>
      <div>
        <p className="paper-tag">About Ian McDonald</p>
        <h1>I didn’t come from tech. I came from helping <span className="accent">people.</span></h1>
        <p>I grew up in Pensacola and spent eight years working in addiction and recovery treatment in Colorado. These days I live in Houston, build software and teach people how to use AI.</p>
        <Link href="/speaking#proof">Watch me teach ↗</Link>
      </div>
      <Image src="/ianprofessionalheadshot.webp" width={1536} height={2048} priority unoptimized alt="Ian McDonald by the water at sunset" />
    </section>
    <section className={s.story}>
      <div><h2>How I learned to build.</h2>
      <p>In December 2023, I had $5,000 and decided to go all in. I’d never been to a coding bootcamp. I didn’t have a computer science degree or a co-founder. I had to figure it out as I went.</p>
      <p>In 2025, I built <Link href="/work/ai-for-business">AI for Business</Link> on my own. More than 1,600 people used it. I also built LaunchBox, where we meet for <Link href="/learn#learn-live">Launch &amp; Learn</Link> every Wednesday.</p>
      <p>When I teach, I like to start with something you already have. Take the notes from your last customer call. Can we turn them into a follow-up you’d actually send? What did AI miss? That’s where it gets interesting.</p></div>
    </section>
    <section className={s.next}>
      <h2>Let’s try it together.</h2>
      <div>
        <Link href="/learn">Try a free lesson <span>↗</span></Link>
        <Link href="/build">Work with me one-on-one <span>↗</span></Link>
        <Link href="/speaking#book">Bring me to your team <span>↗</span></Link>
        <a href="https://www.disruptiv.solutions/">Have Disruptiv Solutions build it <span>↗</span></a>
      </div>
    </section>
  </>;
}
