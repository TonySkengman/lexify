import { sharedBank } from './bilingual-practice';
import { useEffect, useMemo, useState } from 'react';
import type { Language } from './content';
import { supabase } from './supabase';
import { bundledPracticeBanks, syncedPracticeBank, type PracticeBank, type VocabularyRow } from './vocabulary';

const pageSize = 250;
const cacheKey = (language: Language) => `lexify-vocabulary-v1:${language}`;

function cachedBank(language: Language) {
  try {
    const rows = JSON.parse(localStorage.getItem(cacheKey(language)) ?? 'null') as VocabularyRow[] | null;
    if (rows?.length) return syncedPracticeBank(rows, language);
  } catch { /* The bundled bank is available without storage. */ }
  return bundledPracticeBanks[language];
}

export function useVocabulary(language: Language) {
  const [banks, setBanks] = useState<Record<Language, PracticeBank>>(() => ({
    en: cachedBank('en'),
    sv: cachedBank('sv'),
  }));

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const controller = new AbortController();
    const refresh = async (language: Language) => {
      const rows: VocabularyRow[] = [];
      let after = '';
      while (!controller.signal.aborted) {
        const query = client.from('vocabulary_words')
          .select('id,language,difficulty,term,kind,definition,example,contexts')
          .eq('language', language).order('id').limit(pageSize).abortSignal(controller.signal);
        const { data, error } = await (after ? query.gt('id', after) : query);
        if (error || controller.signal.aborted) return;
        rows.push(...data as VocabularyRow[]);
        if (data.length < pageSize) break;
        after = data[data.length - 1].id;
      }
      if (!rows.length || controller.signal.aborted) return;
      const bank = syncedPracticeBank(rows, language);
      setBanks(current => ({ ...current, [language]: bank }));
      try { localStorage.setItem(cacheKey(language), JSON.stringify(rows)); } catch { /* Storage is optional. */ }
    };
    for (const locale of ['en', 'sv'] as const) void refresh(locale).catch(() => { /* Keep the last available word bank. */ });
    return () => controller.abort();
  }, []);

  return useMemo(() => sharedBank(banks, language), [banks, language]);
}
