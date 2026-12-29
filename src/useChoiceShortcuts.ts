import { useEffect, type RefObject } from 'react';

export function useChoiceShortcuts(
  card: RefObject<HTMLElement | null>,
  action: RefObject<HTMLButtonElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return;

    function handleShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      const screen = card.current;
      if (!screen || !(target instanceof HTMLElement) || target.closest('input, select, textarea, [contenteditable], dialog')) return;

      if (/^[1-4]$/.test(event.key)) {
        const choice = screen.querySelector<HTMLButtonElement>(`button.quiz-choice[aria-keyshortcuts="${event.key}"]:enabled`);
        if (!choice) return;
        event.preventDefault();
        if (!event.repeat) {
          choice.focus();
          choice.click();
        }
        return;
      }

      if (event.key !== 'Enter' || (target !== document.body && !screen.contains(target))) return;
      const button = action.current;
      if (!button || button.disabled) return;
      const focusedButton = target.closest('button');
      if (focusedButton && focusedButton !== button && !focusedButton.matches('.quiz-choice[data-selected="true"]')) return;

      event.preventDefault();
      if (!event.repeat) button.click();
    }

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [card, action, enabled]);
}
