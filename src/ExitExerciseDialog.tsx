import { useEffect, useRef } from 'react';
import type { Language } from './content';
import { translations } from './translations';

export function ExitExerciseDialog({ language, onContinue, onExit }: {
  language: Language; onContinue: () => void; onExit: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const copy = translations[language].exercise;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  return <dialog ref={dialog} className="exit-dialog" aria-labelledby="exit-dialog-title"
    aria-describedby="exit-dialog-description" onCancel={event => {
      event.preventDefault();
      onContinue();
    }}>
    <h2 id="exit-dialog-title">{copy.confirmExitTitle}</h2>
    <p id="exit-dialog-description">{copy.confirmExit}</p>
    <div className="exit-dialog-actions">
      <button type="button" className="primary" onClick={onContinue}>{copy.continueSession}</button>
      <button type="button" className="secondary exit-dialog-leave" onClick={onExit}>{copy.endSession}</button>
    </div>
  </dialog>;
}
