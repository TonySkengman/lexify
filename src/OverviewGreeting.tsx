import { useEffect, useState } from 'react';
import type { Language } from './content';
import { selectGreeting, type Greeting, type GreetingPeriod } from './greetings';
import { read, write } from './progress-storage';
import { supabase } from './supabase';
import { translations } from './translations';

const cacheKey = (language: Language) => `lexify-greetings-v1:${language}`;

type Props = { language: Language; today: string; period: GreetingPeriod; name: string };

export function OverviewGreeting({ language, today, period, name }: Props) {
  const [bank, setBank] = useState(() => read<Greeting[]>(cacheKey(language), []));

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const controller = new AbortController();
    const refresh = async () => {
      const { data, error } = await client.from('greetings').select('id,period,text,named_text')
        .eq('language', language).eq('active', true)
        .abortSignal(AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]));
      if (error || !data || controller.signal.aborted) return;
      const greetings = data as Greeting[];
      setBank(greetings);
      write(cacheKey(language), greetings);
    };
    const load = () => { void refresh().catch(() => { /* Keep the last available greeting bank. */ }); };
    load();
    window.addEventListener('online', load);
    return () => {
      controller.abort();
      window.removeEventListener('online', load);
    };
  }, [language]);

  const greeting = selectGreeting(bank, today, period, name) ?? translations[language].welcomeGreeting(name);
  return <div className="page-heading overview-greeting"><h1>{greeting}</h1></div>;
}
