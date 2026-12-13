# Lexify

**Elevate your vocabulary.**

Lexify is a web app for building your vocabulary and finding the right words for what you want to say. Practice in English or Swedish, work through a daily challenge, and save words you want to remember.

## Practice modes

| Mode | What you practice | Languages |
| --- | --- | --- |
| **Elevate** | Express the same idea with more precise language and compare three tones. | English |
| **Simplify** | Rewrite formal or complicated sentences in plain language. | English, Swedish |
| **Vocabulary** | Learn useful words in context and save them for later. | English, Swedish |
| **Articulate** | Rewrite a sentence for clarity and compare natural, professional, and diplomatic versions. | English |
| **Recall** | Review saved words over time with spaced repetition. | English, Swedish |
| **Word Quiz** | Choose the correct meaning from four options. Each level contains 10 words and records a best score. | English, Swedish |
| **Fill in the Blank** | Pick the word that best fits a sentence. | English, Swedish |
| **Reverse Quiz** | Recall the word from its definition, with an optional first-letter hint. | English, Swedish |

Regular practice starts with exercises you haven’t completed, then brings older exercises back. The **Daily Challenge** gives everyone practicing the same language the same five exercises for that date. After a Word Quiz, you can retry the words you missed or schedule them for Recall.

Lexify saves progress, best scores, vocabulary, and streaks in your browser separately for each language. You can start practicing without an account.

## Run locally

You’ll need Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to type-check the project and create a production build.

### Optional AI feedback

In a rewrite exercise, **Get AI feedback** checks whether your answer keeps the original meaning and suggests one improvement. You can then revise your answer and ask for feedback again.

To enable the feature locally, set `OPENAI_API_KEY` in `.env.local` and restart Vite. You can optionally set `OPENAI_MODEL` to override the default `gpt-5.4-mini`. The app sends rewrites to OpenAI only when you request feedback. Keep the key server-side and avoid the `VITE_` prefix.

For a Cloudflare Pages deployment, set `OPENAI_API_KEY` as a runtime secret and deploy the repository with `npm run build` and `dist` as the build output. The Pages Function serves `/api/rewrite-feedback`. Apply a rate limit to that route before enabling feedback on a public deployment. The other practice features work on a static host without an API key.

Built with React, TypeScript, Vite, and Tailwind CSS.
