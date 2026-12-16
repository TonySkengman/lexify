# Lexify

**Elevate your vocabulary.**

Build your vocabulary and get better at saying what you mean. Lexify offers short English and Swedish exercises for rewriting sentences, learning words in context, and remembering them over time. [Try Lexify](https://trylexify.pages.dev/).

## What you can practice

| Mode | What you do | Languages |
| --- | --- | --- |
| **Elevate** | Rewrite a sentence with more precise or expressive wording. | English |
| **Simplify** | Rewrite formal or complicated language in plain words. | English, Swedish |
| **Articulate** | Compare natural, professional, and diplomatic ways to express the same idea. | English |
| **Vocabulary** | Learn a word in context and save it to your vocabulary. | English, Swedish |
| **Word Quiz** | Choose the right meaning across 10-word levels and try to beat your best score. | English, Swedish |
| **Fill in the Blank** | Pick the word that best fits a sentence. | English, Swedish |
| **Reverse Quiz** | Recall the word from its definition, with an optional first-letter hint. | English, Swedish |
| **Recall** | Review saved words using spaced repetition. | English, Swedish |

The **Daily Challenge** gives you five exercises each day. After a quiz, you can retry the words you missed or add them to Recall.

## Your progress

Start as a guest to save progress in your browser. Sign in with an emailed code to sync your vocabulary, quiz scores, streaks, and challenges across devices. You can import guest progress when you sign in. English and Swedish each have their own progress.

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open the URL Vite prints. Use `npm test` to check progress syncing and `npm run build` to create the production site in `dist`.

### Set up sign-in for your own deployment

1. Run the [account progress migration](supabase/migrations/202612130001_account_progress.sql) in your Supabase project's SQL Editor. The database enforces access to each user's progress.
2. Enable the Email provider and put `{{ .Token }}` in both the **Confirm sign up** and **Magic link or OTP** templates. Configure custom SMTP if your project needs it to edit templates or send to users outside the project team.
3. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Restart Vite after saving.
4. On Cloudflare Pages, use `npm run build` as the build command, `dist` as the output directory, and the same two environment variables for the production build.

Built with React, TypeScript, Vite, Tailwind CSS, and Supabase.
