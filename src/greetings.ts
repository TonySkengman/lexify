export type GreetingPeriod = 'morning' | 'day' | 'evening' | 'night';

export type Greeting = {
  id: number;
  period: GreetingPeriod;
  text: string;
  named_text: string | null;
};

export const displayNameLimit = 40;

export function displayName(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, displayNameLimit) : '';
}

export function greetingPeriod(date: Date): GreetingPeriod {
  const hour = date.getHours();
  if (hour < 5 || hour >= 23) return 'night';
  if (hour < 11) return 'morning';
  if (hour < 18) return 'day';
  return 'evening';
}

// Keep a mixed but fixed order so every greeting gets a turn before one repeats.
const greetingOrder = (id: number) => Math.imul(id, 0x9e3779b1) >>> 0;

export function selectGreeting(bank: Greeting[], date: string, period: GreetingPeriod, name: string) {
  const options = bank.filter(greeting => greeting.period === period && (!name || greeting.named_text?.includes('{name}')))
    .sort((a, b) => greetingOrder(a.id) - greetingOrder(b.id));
  if (!options.length) return undefined;
  // Count calendar days in UTC after the caller determines the local date.
  const day = Date.parse(`${date}T00:00:00Z`) / 86_400_000;
  const index = ((day % options.length) + options.length) % options.length;
  const greeting = options[index];
  return name && greeting.named_text ? greeting.named_text.replaceAll('{name}', () => name) : greeting.text;
}
