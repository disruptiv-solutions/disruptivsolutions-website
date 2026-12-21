import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import InquiryForm from "@/components/home-v2/InquiryForm";
import SpeakingHero from "./SpeakingHero";
import sessions from "./sessions.json";
import styles from "./Speaking.module.css";

const description = "Bring Ian McDonald to your event for an interactive AI keynote, a hands-on TASK workshop or team training. Watch Ian speak and explore the lessons attendees take home.";

export const metadata: Metadata = {
  title: "Speaking & Training | Ian McDonald",
  description,
  openGraph: { title: "Speaking & Training | Ian McDonald", description, type: "website", images: ["/ian-stage.jpg"] },
};

const workshops = [
  {
    title: "SCORE South Wisconsin", date: "December 2026 · Virtual workshop",
    copy: "We took a weekly task, saved the instructions and looked at when to run it again.",
    href: "/learn/task", link: "Try the TASK lesson", preview: "task",
  },
  {
    title: "Harris County Precinct One", date: "June 2026 · Houston",
    copy: "We used a real estate business to practice finding leads, checking the fit and drafting a follow-up.",
    href: "/learn/find-leads", link: "Try the lead research lesson", preview: "leads",
  },
  {
    title: "Houston Minority Supplier Development Council", date: "July 2026 · Houston",
    copy: "Suppliers used their own business notes to draft capstone projects for the MBE Leadership Academy.",
    href: "/learn/supplier-readiness-builder", link: "Explore the supplier workshop kit", preview: "supplier",
  },
];

const moreEvents = [
  {
    title: "Houston AI Club", date: "May and July 2026 · Lightning Lessons",
    copy: "In May I showed how I built LaunchBox. The club invited me back in July to demonstrate how I use AI agents to draft content and manage recurring work.",
  },
  {
    title: "Smart Brand System", date: "August and October 2026 · Virtual",
    copy: "I joined Grow with Google coach Maria Elena Duron for two guest sessions. We used Gemini to turn meeting notes into follow-ups and research opportunities for a business.",
    href: "/learn/meeting-follow-through", link: "Try the meeting follow-up lesson",
  },
  {
    title: "AI for Business Live Summit", date: "June 2025 · Orlando",
    copy: "I led the Build Your First App workshop for people who wanted to turn an idea into an app without a coding background.",
    href: "#proof", link: "Watch the Orlando highlights",
  },
  {
    title: "The AI Experience (AIXP)", date: "April 2026 · Houston",
    copy: "I shared what I learned building LaunchBox, demonstrated coding with AI and joined the Founder Stories panel.",
  },
  {
    title: "Lower Alabama AI", date: "2025 and 2026 · Community demos",
    copy: "After a live LaunchBox demo, I came back to show how I use AI agents to put together a newsletter and plan social posts.",
  },
  {
    title: "Hatch BioTech and Bessel", date: "September 2026 · Accelerator orientation",
    copy: "I walked founders through their LaunchBox community, from posting an introduction to sharing their work with the rest of the cohort.",
  },
  {
    title: "The AI Capability Collective", date: "December 2026 · Virtual workshop",
    copy: "Teri Moten invited me to show business owners how to make a short video with AI. I built one live so they could follow along.",
  },
  {
    title: "Passive Hyperfocus AI", date: "March 2026 · Guest session",
    copy: "I shared how LaunchBox works and followed up with a participant to answer questions from the session.",
  },
  {
    title: "Jacksonville", date: "March 2025 · Founder talk",
    copy: "I talked about how founders can start building with AI without a technical background.",
  },
];


const logos = [
  ["score", "SCORE South Wisconsin"],
  ["precinct-one-landscape", "Harris County Precinct One"],
  ["hmsdc-landscape", "Houston Minority Supplier Development Council"],
  ["aixp-landscape", "The AI Experience Houston"],
  ["houston-ai-club-landscape", "Houston AI Club"],
];

const kit = "/speaking/Ian-McDonald-Speaker-Kit.zip?v=2";

export default function SpeakingPage() {
  return <div className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "Ian McDonald", jobTitle: "AI educator, speaker and builder", url: "https://www.ianmcdonald.ai/speaking", image: "https://www.ianmcdonald.ai/ianprofessionalheadshot.webp", email: "mailto:ian@ianmcdonald.ai" }) }} />
    <SpeakingHero />
    <aside className={styles.logos} aria-label="Past engagements">
      <p>Where I’ve spoken<br /> &amp; taught</p>
      {logos.map(([file, name]) => <Image key={file} src={"/speaking/logos/" + file + ".png"} width={176} height={68} alt={name} />)}
    </aside>

    <section className={styles.stage}>
      <Image src="/ian-stage.jpg" alt="Ian facing the audience from the stage" fill sizes="100vw" />
      <div>
        <p className={styles.label}>Live on stage</p>
        <h2>Give me a problem from your audience. I’ll show them what’s possible.</h2>
        <p>What did you have to type twice this week? I’ll take an answer from the room, share my screen and try it with AI. You’ll see what I change when the first draft misses the mark.</p>
      </div>
    </section>

    <section id="talks" className={styles.section}>
      <p className={styles.label}>Keynotes, workshops &amp; training</p>
      <h2>What fits your <span className="accent">room?</span></h2>
      <div className={styles.talks}>
        {sessions.map(({format, duration, title, outcome}, index) =>
          <article key={title} id={index === 2 ? "training" : undefined}>
            <p className={styles.label}>{format}</p>
            <h3>{title}</h3>
            <p>{outcome}</p>
            {index === 2 ? <details>
              <summary>{duration}</summary>
              <p><b>Half day.</b> Practice one task and save the instructions.</p>
              <p><b>Full day.</b> Test different examples and decide what needs a human check.</p>
              <p><b>Multiple days.</b> Try it between sessions, fix what breaks and write a team guide.</p>
            </details> : <strong>{duration}</strong>}
          </article>
        )}
      </div>
      <a className={styles.button} href="#book">Plan a session ↓</a>
    </section>

    <section className={styles.organizers}>
      <div className={styles.section}>
        <div>
          <p className={styles.label}>For organizers</p>
          <h2>I’ll help you make it a great event.</h2>
          <a className={styles.textLink} href={kit} download>Download my speaker kit ↓</a>
          <p className={styles.kit}>One-sheet, bio, session descriptions and headshot</p>
        </div>
        <dl>
          <dt>Before the event</dt>
          <dd>We’ll pick an example your audience will recognize. I’ll send you copy for the invitation and a short list of what to bring.</dd>
          <dt>In the room</dt>
          <dd>I’ll walk through each step so beginners can follow along. I’ll bring a prepared example in case the Wi-Fi lets us down.</dd>
          <dt>Afterward</dt>
          <dd>You’ll have one link to share with everyone. The free lesson page gives them the steps and prompts to try again at work.</dd>
        </dl>
      </div>
    </section>

    <section id="stage" className={styles.record}>
      <p className={styles.label}>Past workshops</p>
      <h2>See what people took home.</h2>
      <div className={styles.examples}>
        {workshops.map(event => <article key={event.title}>
          <Image src={"/speaking/" + event.preview + "-lesson.png"} width={1040} height={658} alt="" sizes="(max-width:560px) 88vw, 31vw" />
          <h3>{event.title}</h3>
          <p>{event.copy}</p>
          <Link className={styles.textLink} href={event.href}>{event.link} ↗</Link>
        </article>)}
      </div>
      <details>
        <summary>More past sessions <span aria-hidden="true">+</span></summary>
        <ul className={styles.events}>
          {moreEvents.map(event => <li key={event.title}>
            <span>{event.date}</span>
            <h3>{event.title}</h3>
            <p>{event.copy}</p>
            {event.href && <Link className={styles.textLink} href={event.href}>{event.link} ↗</Link>}
          </li>)}
        </ul>
      </details>
    </section>

    <figure className={styles.quote}>
      <Image src="/speaking/ian-speaker-aixp.jpg" width={960} height={640} alt="Ian speaking at The AI Experience Houston" sizes="(max-width:760px) 100vw, 40vw" />
      <div>
        <blockquote>“I enjoyed your speech, the hands-on coding presentation, your honesty and humble attitude, and your drive.”</blockquote>
        <figcaption>Monika Mielnik · Director, UX/UI Design &amp; Development, AIXP Houston</figcaption>
      </div>
    </figure>

    <section id="book" className={styles.booking} aria-labelledby="book-heading">
      <div>
        <p className={styles.label}>Houston, TX · In person or online</p>
        <h2 id="book-heading">What would you love your audience to walk away knowing how to do?</h2>
        <p>Tell me who’s coming, when you’re meeting and what you’d like them to learn. I’ll reply personally within a day or two with a format, availability and fees.</p>
        <a className={styles.textLink} href="mailto:ian@ianmcdonald.ai">ian@ianmcdonald.ai ↗</a>
      </div>
      <div className={styles.formPanel}><InquiryForm location="speaking_page" /></div>
    </section>
  </div>;
}
