# Lexify
**Elevate your vocabulary.**

A personal English-learning application for people who already speak English and want to express themselves more precisely, confidently and fluently.

## Run locally
Requires Node.js 18+ (Node.js 22 recommended) and npm.

```bash
npm install
npm run dev
```
Open the local URL printed by Vite. For a production build, use `npm run build`, then `npm run preview`.

## Version 0.1
- Elevate: rewrite everyday English into sophisticated English.
- Simplify: decode formal language into natural everyday English.
- Vocabulary: learn 15 advanced words with definitions and examples.
- Articulate: improve clarity and precision.
- Recall: review saved words using a simple expanding interval (1, 2, 4 days, up to 60; failed reviews are due again today).
- 18 hand-written sentence exercises; five randomly selected per session.
- Local vocabulary collection, exercise count, daily goal and streak; light/dark mode.

All feedback is based on example answers and your own assessment, not AI grading. Data is saved in browser localStorage, not synced or backed up. Clearing browser data removes your progress. No API key, account or backend is needed. The design and exercise sets are starter defaults, not final product requirements.

## Next steps
1. Expand and categorize the exercise bank; add difficulty levels and style selection.
2. Add AI feedback via a server-side Cloudflare Worker; never expose API keys in the frontend. Evaluate meaning, naturalness, vocabulary and grammar without requiring an exact answer.
3. Add optional Supabase accounts and sync with Row Level Security.
4. Improve spaced repetition, adaptive practice and accessibility testing.

## Stack
React, TypeScript, Vite, Tailwind CSS, localStorage. Deploy the production `dist` folder to a static host such as Cloudflare Pages.
