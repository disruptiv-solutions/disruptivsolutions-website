'use client';

import { useState, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';
import { examples } from './examples';
import s from './task.module.css';

const titles = ['Take stock', 'Ask & adjust', 'Save what works', 'Keep it running'];

export default function TaskLesson() {
  const [choice, choose] = useState(0);
  const [step, setStep] = useState(0);
  const [custom, setCustom] = useState('');
  const [copied, setCopied] = useState('');
  const prompt = useRef<HTMLParagraphElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const own = choice === examples.length - 1;
  const item = examples[choice];
  const job = own ? custom.trim() || item.job : item.job;
  const chapters = [
    {
      intro: 'Start with one job. Open your AI chat, paste this in and answer the questions one at a time. Keep that chat open for the rest of the lesson.',
      prompt: `Help me make a repeatable workflow for this job: ${job}. Interview me one question at a time. Ask when I do it, what information I use, what a good result looks like and what needs my approval. Then summarize the job in one sentence.`,
      check: own ? 'Use a short description. Leave out private details. If you leave it blank, we’ll use a weekly team update.' : `Here’s my starting point. ${item.when}. I use ${item.source.toLowerCase()}.`,
    },
    {
      intro: 'Run one example. Read the answer out loud. Tell AI exactly what to keep and what to change. Try again until the result sounds like you.',
      prompt: `Draft ${job}. ${item.voice} ${item.layout} Use only the facts in these notes. Flag anything missing. Do not send or change anything.\n\n${own && custom.trim() ? '[Add a made-up example for your task.]' : item.first}`,
      check: choice === 0 ? 'Does it put the estimate first and suggest the open 10 a.m. slot? It should leave your calendar alone.' : item.voice,
    },
    {
      intro: 'Turn the version you like into instructions you can reuse. Save them somewhere you can find them, then test with fresh notes in a new chat.',
      prompt: `Write reusable instructions for ${job} based on the version we just approved. Include the inputs, style, output format and approval rules. Remove names, dates and facts from this example. Give it a short name. Return just the instructions so I can save them.`,
      check: 'Start a new chat. Paste your saved instructions and these new notes. ' + (own && custom.trim() ? 'Use a different example with new names and dates.' : item.test) + ' Check that nothing from the first example carried over.',
    },
    {
      intro: 'Decide what should start the routine. Running it yourself is fine. If your tool supports schedules, verify the inputs and delivery before you rely on one.',
      prompt: `Help me decide when to run the saved instructions for ${job}. Suggest a manual trigger and a checklist to verify each result. If scheduling is available, explain what access it needs, how to test one run and how to stop it. Do not schedule, send or change anything.`,
      check: 'You’re done when you can run this twice with different inputs and trust the result after review. Keep your saved instructions and set a reminder to use them next time.',
    },
  ];
  const current = chapters[step];
  function go(index: number) {
    setStep(index);
    setCopied('');
    trackEvent('task_step', {step: index + 1, example: item.label});
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block:'nearest'});
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(current.prompt);
      setCopied('Copied. Paste it into your AI chat.');
      trackEvent('task_prompt_copy', {step:step + 1,example:item.label});
    } catch {
      if (prompt.current) window.getSelection()?.selectAllChildren(prompt.current);
      setCopied('Use your device’s Copy command on the selected text.');
    }
  }
  return <div className={s.workspace}>
    <div className={s.sidebar}>
      <label htmlFor="task-choice">Pick a task</label>
      <select id="task-choice" value={choice} onChange={e=>{choose(Number(e.target.value));setStep(0);setCopied('');}}>
        {examples.map(({label},i)=><option key={label} value={i}>{label}</option>)}
      </select>
      {own && <label>Your task<input value={custom} placeholder="A weekly team update" maxLength={160} onChange={e=>{setCustom(e.target.value);setCopied('');}} /></label>}
      <nav aria-label="Lesson steps">
        {titles.map((title,i)=><button type="button" key={title} aria-label={title} aria-current={step===i?'step':undefined} onClick={()=>go(i)}>
          <b>{title[0]}</b><span>{title}</span>
        </button>)}
      </nav>
    </div>
    <section className={s.sheet}>
      <p className={s.label}>Step {step+1} of 4 · {item.label}</p>
      <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>
      <p>{current.intro}</p>
      <div className={s.prompt}>
        <p ref={prompt}>{current.prompt}</p>
        <div><button onClick={copy} type="button">Copy prompt</button><small role="status">{copied}</small></div>
      </div>
      <p className={s.check}>{current.check}</p>
      <footer>
        {step > 0 && <button type="button" onClick={()=>go(step-1)}>← Back</button>}
        <button type="button" onClick={()=>go((step+1)%4)}>{step===3?'Start again':titles[step+1]} →</button>
      </footer>
    </section>
  </div>;
}
