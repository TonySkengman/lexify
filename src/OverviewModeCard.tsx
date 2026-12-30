import type { Mode } from './content';

type Props = {
  mode: Mode | 'daily' | 'repetition';
  icon: string;
  title: string;
  description: string;
  count?: number;
  detail?: string;
  complete?: boolean;
  onClick: () => void;
};

export function OverviewModeCard({ mode, icon, title, description, count, detail, complete, onClick }: Props) {
  return <button type="button" className="mode-card" data-mode={mode} data-complete={complete} onClick={onClick}>
    <span className="mode-top">
      <span className="mode-icon" aria-hidden="true">{icon}</span>
      <span className="mode-arrow" aria-hidden="true">→</span>
    </span>
    <span className="mode-copy">
      <span className="mode-copy-content">
        <span className="mode-title">
          {title}
          {count !== undefined && <span className="mode-count">{count}</span>}
        </span>
        <span className="mode-description">{description}</span>
        {detail && <small>{detail}</small>}
      </span>
    </span>
  </button>;
}
