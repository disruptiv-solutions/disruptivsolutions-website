'use client';

import { useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { followUpPrompt } from '@/lib/follow-up';
import s from './follow-up.module.css';

export default function PromptCopy() {
  const prompt = useRef<HTMLParagraphElement>(null);
  const [result, setResult] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(followUpPrompt);
      setResult('Copied. Paste it into your AI chat.');
      trackEvent('follow_up_copy');
    } catch {
      if (prompt.current) window.getSelection()?.selectAllChildren(prompt.current);
      setResult('Use your device’s Copy command to copy the selected text.');
    }
  }
  return <section className={s.paper} aria-label="Copyable prompt">
    <button type="button" onClick={copy}>Copy prompt
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" fill="none">
        <rect x="8" y="8" width="13" height="13" rx="1" /><path d="M15 5V3H3v12h2" />
      </svg>
    </button>
    <div role="status">{result}</div>
    <p ref={prompt}>{followUpPrompt}</p>
  </section>;
}
