import type { ReactNode } from 'react';

type HeroProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  posture?: 'banner' | 'bench';
  children?: ReactNode;
};

export function Hero({
  title,
  lede,
  actions,
  aside,
  posture = 'banner',
  children,
}: HeroProps) {
  return (
    <section className={`hero hero--${posture}`}>
      <canvas className="hero__canvas" aria-hidden="true" />
      <div className="wrap hero__frame">
        <div className={`hero__inner${aside ? '' : ' hero__inner--single'}`}>
          <div className="hero__copy">
            <h1>{title}</h1>
            {lede ? <p className="lede">{lede}</p> : null}
            {actions ? <div className="actions">{actions}</div> : null}
          </div>
          {aside ? <div className="hero__aside">{aside}</div> : null}
        </div>
        {children ? <div className="hero__bench">{children}</div> : null}
      </div>
    </section>
  );
}
