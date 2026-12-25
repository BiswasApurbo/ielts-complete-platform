# IELTS Complete Platform

**Live site:** https://ielts-complete-platform.vercel.app

A free practice system for IELTS Academic: Reading, Listening, Writing and Speaking. You practise one question type at a time, see at once why an answer was wrong, and get a study plan that follows your weak points.

It runs fully in the browser. There is no account, no backend and no API key. Your work stays in your browser, and you can export or import it as a file.

## Content statement

- **All practice content was written for this project.** No passage, question, recording script, sample answer or word list was copied from Cambridge, IELTS or any paid course. The text was written with AI help.
- This project is not connected to or approved by the owners of IELTS.
- **Scores here are never official band scores.** Reading and Listening show a "practice estimate" as a range, only after 20 marks, with the method on the page.
- The researchers and studies in the reading passages are made up, except in the passage that names real historical people. General facts were written from knowledge and not checked against sources. Use the passages to practise reading, not as references.
- The speaking stories belong to four made-up people (Rafi, Nila, Tomas and Hana) and are marked that way on every page.
- The Bangla meanings have not been checked by a professional translator.

## What is inside

| Module | Content |
|---|---|
| Reading | 5 passages, 25 drills, 132 questions |
| Listening | 8 scripts (2 for each exam section), 19 drills, 78 questions worth 80 marks, 75 spelling words |
| Writing | 17 tasks with samples and notes: 9 Task 1, 8 Task 2 |
| Speaking | 8 Part 1 sets, 10 cue cards, 8 Part 3 sets, 74 sample answers |
| Vocabulary | 192 words in 12 topics, with a simple meaning, Bangla and an example |

**Reading drills:** matching headings 2, matching information 3, matching features 3, True / False / Not Given 3, multiple choice 3, sentence completion 3, summary completion 3, diagram labelling 3, short answers 2.

**Listening drills:** gap-fill 7, multiple choice 6, matching 6.

**Writing Task 1:** line 2, bar 2, pie 1, table 2, map 1, process 1. Charts are drawn as SVG from the task's own numbers. **Task 2:** opinion 2, discuss both views 2, advantages and disadvantages 2, problem and solution 2.

## Features

- **Reading:** a guide for each type, highlighting and underlining kept with each attempt, instant marking, an explanation and the evidence sentence for each question, retry, and past attempts.
- **Listening:** the browser reads the script with a different voice for each speaker. The transcript stays hidden until you submit.
- **Writing:** question and figure, then the editor, then the sample, then the notes. Drafts save as you type, and every saved version stays in your history.
- **Speaking:** one minute to prepare and two minutes to talk, with recording and playback. If the microphone is refused or missing, you can go on without it.
- **Progress:** scores over time, weak question types, the traps that catch you, and what to do next.
- **Study plan:** daily tasks until your exam. Missed work moves forward, and the plan shows the extra minutes. It never deletes a task.
- **Vocabulary:** spaced review after 1, 2, 4, 8 and 16 days.
- **Settings:** voice, speed, text size, timers, export, import and reset.

### Extra ideas that were added

1. Full set mode: all questions for one passage together.
2. Near-miss messages: "Very close: check the spelling", "Very close: singular or plural" and "Too many words".
3. "By sentence" marking, so highlighting works with a keyboard or a finger.
4. A mistake notebook across all drills.
5. Plan tasks that tick themselves when you finish the drill.
6. Live word-limit warnings while you type.
7. Essay hints for phrases copied from the question and for empty openings such as "This essay will".
8. "Play once" mode, like the exam.
9. A transcript fallback for browsers without a voice. That score is not counted as listening.
10. A keyboard shortcut list (press `?`).
11. Links from each plan task to the drill you have practised least.
12. Automatic checks on GitHub for every push.

## Run it

You need Node 24 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Test it

`check` runs the type check, lint, unit tests and production build:

```bash
npm run check
```

The browser tests need Chromium once, and a finished build:

```bash
npx playwright install chromium
```

```bash
npm run build && npm run test:e2e
```

- **Unit tests (273):** marking, analytics, planning, spaced review, saved data, and the content itself. Content tests check that every gap-fill answer is in its text and within the word limit, that every evidence quote exists, and that chart heights match the data.
- **Browser tests (221 passed, 3 skipped):** every drill on desktop and phone sizes with right and wrong answers, plus keyboard use, timers, recording failures, broken voices, and automatic accessibility checks with axe. The 3 skipped tests are desktop-only tests that do not repeat on the phone size.

The browser tests use a stand-in voice and a tone as the microphone, so they give the same result each time. One full recording was also played by hand with real macOS voices.

## Deploy to Vercel

The live site deploys by itself on every push to `main`. To deploy your own copy:

1. Open https://vercel.com/new and sign in with GitHub.
2. Import `ielts-complete-platform`.
3. Keep every setting as it is. Vercel finds Next.js by itself, and no environment variables are needed.
4. Press **Deploy**.

After that, each push to `main` deploys again.

You can also deploy from the command line, without connecting GitHub. Then you run this again after each change:

```bash
npx vercel@latest deploy --prod
```

Recording needs HTTPS, which Vercel gives you.

## How it is built

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. Every page is built ahead of time as static HTML.

```
src/content/      passages, scripts, tasks, samples and words, as typed data
src/lib/          rules with no interface: marking, analytics, focus, plan, review
src/lib/store.ts  one saved state in localStorage
src/components/   the interface
src/app/          pages
tests/unit/       Vitest
tests/e2e/        Playwright
```

Main decisions:

- **Marking follows exam rules.** Capital letters, extra spaces and common number formats do not matter. Spelling does. An answer over the word limit is wrong. A near miss gives helpful feedback but no mark.
- **Weak areas use recent work more.** Each older attempt counts 0.7 of the next one. Two neutral marks at 60% stop one lucky answer from deciding the result. A type needs 4 marks before it is called weak (under 60%) or strong (80% or more).
- **What to do next** depends on weakness, on types you have not tried, and on how long ago you practised.
- **Nothing is marked by AI.** Essays and recordings use self-check lists and simple automatic hints, because a fair automatic grade is not possible here.
- **Full texts stay out of the shared code.** List pages use a small catalog, so they load quickly.

## Known limits

- Computer voices are not like exam recordings: they have fewer accents, no background sound and less natural speech. Also practise with real recordings.
- Voices come from your device, so they differ between computers. Some browsers have none.
- Voice recordings are not saved. They are gone when you leave the page.
- Progress belongs to one browser. Use export and import to move it.
- Short answers and matching headings have 2 drills each. Pie, map and process have 1 task each.
- It covers IELTS Academic only, not General Training.
