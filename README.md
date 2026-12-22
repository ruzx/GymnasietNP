# Skärgården: naturkunskap practice game

A calm practice game for **naturkunskap** in gymnasiet, year 1. The whole course is in Swedish and English; the switch is at the top right and works in the middle of a question. Double-click `index.html`. No installation, no account, no internet needed. Progress is stored in the browser; "Mitt" can save it to a file.

## Read this first: which test?

**There is no national test in naturkunskap in gymnasiet.** [SKOLFS 2026:4](https://skolfs.skolverket.se/api/document/GRUNDFORFATTNING/2026:4/pdf) lists the 2026/27 national tests: English, maths and Swedish only. The naturkunskap teacher makes the tests and sets the grade. So the game combines:

| Part | Based on |
|---|---|
| Topics | The official syllabus for naturkunskap nivå 1b, which also covers 1a1 |
| Test practice form (two parts, 90 min and 15–20 tasks each, short and long answers) | The preparation material for the national NO test in **year 9**, the closest real test |
| One point per linked step in long answers, equal weight for topics, 16 tasks | **Our estimate.** The year 9 marking guide does count linked steps, but not exactly like this |
| Levels E, C, A on each question | **Our judgement** from the grading criteria. The game never predicts a grade |

All questions are newly written. None is copied from a real test.

## What is in it

- **Dagens tur:** a mixed trip of 8, 12 or 18 stops. New ideas start with a try, then the explanation, then a different question about the same idea.
- **Eight islands:** ecosystems, energy and climate, sustainable products, the body, relationships (including sexual health), global health, genes and evolution, investigate and review. 36 ideas, 156 questions.
- **Provträning:** part A (concepts, reviewing information, taking a position) and part B (concepts, investigations). Short, full or on paper. **Eget prov** builds a test of another shape: mixed, only short or only long questions, and how many. It can be paused; the clock is hidden and never stops the student.
- **Det viktigaste:** all the basic ideas on one page, also for printing.
- **Labbet:** a small simulated experiment about fair tests.
- **Levels:** Grund (basic), E (pass), C, A (excellent). "Basics first" is on from the start: trips stay at basic and E level until an idea sits, then add C. A-level questions are kept but come only when the others are used up. Practice tests leave them out. "All levels" under Mitt changes this.
- **Swedish help:** tap a dotted word for English. Looked-up words come back later as small questions.
- **Swedish 1:** only the basics, 10 ideas and 32 questions: reading, parts of a text, sources, writing rules, giving a talk and more. The answers stay in Swedish in both languages.
- **Maths and English:** small starter packs only, with the spring 2027 dates of the real national tests.

## Fitting it to the school

Nothing has to be known in advance. When you find out more, set it under **Mitt**:

| Setting | What it does |
|---|---|
| Course: not sure (default), 1a1, 1b | "Not sure" starts with the five areas found in both courses. 1a1 hides the other three. |
| Test date and areas | Trips and practice tests follow them |
| Depth, trip length, start level | How much and how hard |

Progress is kept when any of these change.

## No punishment

No lives, streaks, countdowns or lost points. A wrong answer says "Inte än" and shows the idea. Dots, islands and finds only grow. There is no "due" list: repetition is hidden inside the trips and comes back as a different question.

## Learning methods and evidence

| Method | Evidence |
|---|---|
| Practice questions | [Yang et al. 2021](https://www.pubmed.gov/33683913/), classroom quizzing, g ≈ 0.50 |
| Spacing (FSRS-4.5, as in Arrow Lab) | Latimier et al. 2021, g ≈ 0.74 against massed practice |
| Mixing topics | Brunmair & Richter 2019, g ≈ 0.42, but it varies and sometimes blocking wins |
| Explanations straight after the answer | Practice without feedback helps little when the answer can't be recalled |

The figures are as reported in the review by [Yan, Sana & Carvalho 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551), which also warns that no method works for everyone. Trying before being taught, comparing answers at E, C and A level, and asking "sure or not?" are also used in the game; their effect was not looked up for this project. The game itself has not been tested on students.

## Checks

- A second AI model solved all questions with a fixed answer without seeing the key, 124 in the first version and 48 in the second. All agreed. It also compared the English with the Swedish. It also read the model answers and explanations; its corrections are in. **No teacher has checked the content yet.**
- `node --test tests/content.test.js` checks the questions, the test builder and that progress never drops.
- `node tests/e2e.cjs` (needs Playwright) plays trips, both test parts and the lab.

## Changing it

Questions are in `data/nk1.js`, `nk2.js` and `nk3.js` (format at the top of `nk1.js`), English in `en1.js` and `en2.js`, Swedish 1 in `svenska.js`. Add new questions last in an idea, so that saved progress still fits. The first option is the right one (the game shuffles). Word list: `data/glossary.js`. Raise `VERSION` in `sw.js` after changes if the game is put on a website. `sources/` is ignored by git.
