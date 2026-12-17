import Image from 'next/image';
import s from './Bio.module.css';

export type AppDetails = {
  id: 'wishes' | 'ornaments' | 'globe' | 'radio' | 'village' | 'dot-by-dot';
  image: string;
  title: string;
  action: string;
  href: string;
  description: string;
};

export default function AppCard({ app, onLaunch, titleId }: {
  app: AppDetails;
  onLaunch: () => void;
  titleId?: string;
}) {
  const tree = app.id === 'ornaments';
  return <a className={s.hero} data-app={app.id} href={app.href} onClick={onLaunch}>
    {app.id === 'globe' || app.id === 'radio' || app.id === 'village' || app.id === 'dot-by-dot' ? <>
      <Image src={'/links/' + app.image + '.webp'} width={400} height={400} alt="" unoptimized />
      <span className={s.snow} aria-hidden="true" />
    </> : tree ? <>
      <span className={s.pine} aria-hidden="true" />
      <Image src="/links/ornament.webp" width={360} height={373} alt="" unoptimized />
    </> : <>
      <span className={s.moon} aria-hidden="true" />
      <Image src="/links/crane.webp" width={260} height={226} alt="" priority />
    </>}
    <strong id={titleId}>{app.title}</strong>
    {titleId && <span className={s.description}>{app.description}</span>}
    <span className={s.action}>{app.action}
      <svg width="16" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>
    </span>
  </a>;
}
