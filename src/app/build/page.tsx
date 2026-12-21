import type { Metadata } from 'next';
import Link from 'next/link';
import BuildAction from './BuildAction';
import s from './Build.module.css';

export const metadata: Metadata = {
  title: 'Work with Ian | Sessions, monthly support & projects',
  description: 'Work through one task with Ian, get ongoing help or have Disruptiv Solutions build it for you.',
  alternates: { canonical: '/build' },
  openGraph: { title: 'Work with Ian McDonald', images: ['/ianprofessionalheadshot.webp'] },
};

export default function BuildPage() {
  return <div className={s.page}>
    <section className={s.hero} id="game-plan">
      <div className={s.wrap}>
        <div>
          <p className="paper-tag">One-on-one with Ian</p>
          <h1>Bring me <span>one task.</span></h1>
          <p className={s.lead}>You sent five estimates this week and still need to follow up. Let’s write the first follow-up together and make the next four easier.</p>
          <p className={s.price}>Game Plan Session <b>$297</b> · 90 minutes</p>
          <div className={s.actions}>
            <BuildAction destination="session" location="build_game_plan" className={s.button}>Book a Game Plan</BuildAction>
            <a className={s.link} href="#sessions">Compare options ↓</a>
          </div>
        </div>
        <article className={s.sheet} aria-label="Example of a written Game Plan">
          <div className={s.label}>Sample Game Plan <span>01 / 01</span></div>
          <h2>Follow up on estimates</h2>
          <p>Start with the oldest open estimate. Pull up the job details and the last message you sent.</p>
          <blockquote>“Hey Sam, did you get the fence estimate I sent Tuesday? Happy to walk you through the two gate options.”</blockquote>
          <ul><li>Check the name, date and job details.</li><li>Send it yourself and log the date.</li><li>Use the draft for the next four. Change the question to fit each job.</li></ul>
        </article>
      </div>
    </section>
    <section id="sessions" className={s.wrap} aria-labelledby="options-title">
      <h2 id="options-title">What do you need?</h2>
      <article className={s.row}>
        <div><p className={s.label}>Start here · 90 minutes</p><h3>I need a plan.</h3></div>
        <div><p>On Google Meet, we’ll connect the tools your ChatGPT, Claude or Gemini account supports and try one task on your own work. I’ll email your written plan within two days. A week later, we’ll meet for a 15-minute tune-up.</p>
        <details><summary>Refund and package credit</summary><p>If the session isn’t useful, I’ll refund you. If you choose a package, the $297 counts once toward your first one.</p></details></div>
        <BuildAction destination="session" location="build_compare" className={s.link}>Book a Game Plan · $297</BuildAction>
      </article>
      <article id="check-in" className={s.row}>
        <div><p className={s.label}>Check-In · 60 minutes</p><h3>I have a question.</h3></div>
        <p>Already know where you’re stuck? Bring a draft for a second opinion, a workflow that needs fixing or a new task to try together.</p>
        <BuildAction destination="checkIn" location="build_check_in" className={s.link}>Request a Check-In · $197</BuildAction>
      </article>
      <article id="monthly-support" className={s.row}>
        <div><p className={s.label}>Monthly support · 2 hours</p><h3>I want ongoing help.</h3></div>
        <div><p>Use two hours each month for calls, fixes or work I do for you. Text me between calls, get first pick of times and see what got done in a short monthly report.</p><p>Cancel anytime. Hours don’t roll over. Extra time is $197 an hour.</p></div>
        <BuildAction destination="monthly" location="build_monthly" className={s.link}>Get support · $394/month</BuildAction>
      </article>
      <article id="done-for-you" className={s.row}>
        <div><p className={s.label}>Disruptiv Solutions</p><h3>I want it built.</h3></div>
        <div><p>I can build your website, clean up your Google profile and publish posts you approve. Or I can set up and test three repeat jobs, like sending review requests.</p><p><strong>You own everything I build.</strong> Hosting and software are separate.</p>
        <div className={s.actions}><BuildAction destination="getSeen" location="build_get_seen" className={s.link}>Get Seen</BuildAction><BuildAction destination="timeBack" location="build_time_back" className={s.link}>Time Back</BuildAction></div></div>
        <BuildAction destination="packages" location="build_packages" className={s.link}>Packages from $1,500</BuildAction>
      </article>
      <div className={s.end}><Link href="/learn/find-leads">See how I track my own leads →</Link><BuildAction location="build_custom" className={s.link}>Ask about a custom project</BuildAction></div>
    </section>
  </div>;
}
