# Mid-Module Revision

Foundation 2 study site: lecture summaries, a question bank, mock exams, flashcards, spaced review and a challenge-a-friend mode.

Live at https://mohamedlayet.github.io/Mid-Module-Revision/

Made by Mohamed Ellayet.

## How it's built

`index.html` is one self-contained file (no server, works offline). Don't edit it by hand. Edit the sources and rebuild:

```
python build.py
```

- `src/`: the app. `app.css` plus the `*.js` files, joined in name order (`9-boot.js` must stay last).
- `data/`: questions (`old_v2.html` holds the base bank, plus `micro_q.json` and `fq_q.json` for the formative quiz), summaries (`guide_sum.json`, `micro_sum.json`, `phar_sum.json`), `audit_decisions.json`, and fonts/images in `assets/`.
- `tools/`: the scripts that originally turned the PDF study guides and quiz into the JSON in `data/`. They are kept for reference and point at the original PDFs, so they won't run as-is.

Progress is saved in the browser's localStorage (`mmr-v3`), so it stays on each device.
