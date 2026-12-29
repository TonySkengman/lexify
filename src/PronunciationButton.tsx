import type { Language } from './content';
import { translations } from './translations';

export function PronunciationButton({ language, speaking, unavailable, onPlay }: {
  language: Language; speaking: boolean; unavailable: boolean; onPlay: () => void;
}) {
  const copy = translations[language].exercise;

  return <>
    <button type="button" className="pronunciation-button" data-speaking={speaking} aria-label={copy.pronounceWord}
      title={copy.pronounceWord} onClick={onPlay}>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        <path className="speaker-wave" d="M15 9a4 4 0 0 1 0 6" />
        <path className="speaker-wave" d="M18 6a8 8 0 0 1 0 12" />
      </svg>
    </button>
    {unavailable && <span className="pronunciation-message" role="status">{copy.pronunciationUnavailable}</span>}
  </>;
}
