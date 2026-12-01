import type { ReactNode } from 'react';

type SectionHeadProps = {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  layout?: 'split' | 'stack';
};

export function SectionHead({
  title,
  description,
  action,
  layout = 'split',
}: SectionHeadProps) {
  const classes = [
    'section-head',
    layout === 'split' ? 'section-head--split' : '',
    action ? 'section-head--has-action' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {action ? <div className="section-head__action">{action}</div> : null}
    </div>
  );
}
