import { useRef } from 'react';
import type { Language } from './content';

const languages = {
  en: { name: 'English', flag: 'flag-gb.svg' },
  sv: { name: 'Svenska', flag: 'flag-se.svg' },
};

function LanguageLabel({ code }: { code: Language }) {
  const { name, flag } = languages[code];
  return <>
    <span lang={code}>{name}</span>
    <img src={import.meta.env.BASE_URL + flag} alt="" />
  </>;
}

export function LanguagePicker({ language, label, onChange }: {
  language: Language;
  label: string;
  onChange: (language: Language) => void;
}) {
  const picker = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);

  function closePicker() {
    summary.current?.focus();
    if (picker.current) picker.current.open = false;
  }

  return <details ref={picker} className="language-picker" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }} onKeyDown={event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.stopPropagation();
      closePicker();
    }
  }}>
    <summary ref={summary} className="language-picker-trigger" aria-label={`${label}: ${languages[language].name}`}>
      <LanguageLabel code={language} />
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
        <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </summary>
    <div className="language-picker-options">
      {(['en', 'sv'] as const).map(code => <button key={code} type="button" aria-pressed={language === code}
        onMouseDown={event => event.preventDefault()} onClick={() => {
          closePicker();
          if (language !== code) onChange(code);
        }}>
        <LanguageLabel code={code} />
      </button>)}
    </div>
  </details>;
}
