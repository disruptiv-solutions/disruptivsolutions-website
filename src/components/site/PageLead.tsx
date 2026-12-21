import type { ReactNode } from 'react';
import Image from 'next/image';
import s from './PageLead.module.css';

const paper = '/learn/animated-gifs/gallery/posters/';
const editions = {
  speaking: { base: '/ian-stage.jpg', photo: '/speaking/ian-speaker-aixp.jpg', caption: 'AIXP Houston · 2026', alt: 'Ian presenting at AIXP Houston' },
  about: { base: '/card/assets/connection-collage.webp', photo: '/ianprofessionalheadshot.webp', caption: 'Ian McDonald · Houston, TX', alt: 'Ian McDonald' },
  build: { object: paper + 'service-ai-automation.png', note: 'Estimate → follow-up' },
  learn: { object: paper + 'crane-flight-v1.png' },
  community: { object: paper + 'paper-handshake.png', note: 'Launch & Learn · Wednesdays' },
  start: { object: paper + 'crane-fold-v1.png' },
};

type LeadProps = {
  edition: keyof typeof editions;
  label: string;
  title: ReactNode;
  accent: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
};

/** Full-width introduction for public destination pages. Embedded tools keep their own controls. */
export function PageLead({ edition, label, title, accent, lead, children, actions, note }: LeadProps) {
  const art = editions[edition];
  const titleId = edition + '-title';
  return <header className={s.hero} data-edition={edition} aria-labelledby={titleId}>
    <div className={s.copy}>
      <p className="paper-tag">{label}</p>
      <h1 id={titleId}>{title}<br /><em>{accent}</em></h1>
      <p className={s.lead}>{lead}</p>
      {children && <div className={s.body}>{children}</div>}
      {actions && <div className={s.actions}>{actions}</div>}
      {note && <div className={s.note}>{note}</div>}
    </div>
    <div className={s.art}>
      <div className={s.field}>
        {'base' in art && <Image src={art.base} alt="" fill priority sizes="(max-width: 760px) 100vw, 51vw" className={s.back} />}
      </div>
      <div className={s.disc} />
      {'photo' in art ?
        <figure className={s.print}>
          <Image src={art.photo} alt={art.alt} width={edition === 'about' ? 1536 : 950} height={edition === 'about' ? 2048 : 720} unoptimized={edition === 'about'} sizes="(max-width:760px) 67vw, 34vw" priority />
          <figcaption>{art.caption}</figcaption>
        </figure> :
        <div className={s.model} aria-hidden="true">
          <Image src={art.object} width={480} height={360} alt="" unoptimized priority />
          {'note' in art && <span>{art.note}</span>}
        </div>}
    </div>
  </header>;
}

export function MiniPrint({ kind }: { kind: 'newsletter' | 'contact' }) {
  const artwork = { newsletter: 'business-hub-crane', contact: 'crane-handoff-v1' };
  return <div className={s.mini} aria-hidden="true">
    <Image src={paper + artwork[kind] + '.png'} alt="" width={480} height={360} unoptimized />
  </div>;
}
