# STORMN13_OS — portfolio

Akshat Sharma's portfolio as a retro CRT desktop: draggable windows, taskbar, three phosphor themes and a mobile app-sheet layout. Built with Next.js (static export) and deployed to GitHub Pages at https://stormn13.github.io/portfolio/.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000/portfolio
npm run build    # static site in out/
```

Both commands first run `scripts/build-media.mjs`, which turns the folders under `projects/` into web-sized WebP copies and a gallery manifest.

## Updating content

| What | Where |
| --- | --- |
| Projects and case studies | `data/projects.ts` |
| Name, links, experience, awards, roles | `data/profile.ts` |
| Skills | `data/skills.ts` |
| Résumé PDFs | `public/resume/master.pdf`, `ai.pdf`, `gamedev.pdf`, `iot.pdf`. Each download button appears only when its file exists. |
| Case-study images | `public/case/<project-id>/` and the project's `caseStudy.images` |

### Adding photos

Drop a folder into `projects/images/`. No code changes are needed.

```
projects/images/<Set Name>/raw/*.jpg
projects/images/<Set Name>/edited/*.jpg      graded versions (optional)
projects/images/<Set Name>/Description.txt   optional
```

- **RAW/GRADED pairs.** An edited shot is paired with the raw shot that has the same file name or the same leading number (`3.jpeg` ↔ `3_1.4.1.jpg`). Pairs get a RAW | GRADED toggle in the viewer.
- **Sub-sets.** A set can hold sub-sets: `projects/images/<Group>/<Sub Set>/raw/...`
- **Optional `Shots/` folder.** Raw and edited folders can also sit inside a `Shots/` folder.
- **Titles.** `Description.txt` can start with `title: Display Name`. The rest of the file is the caption.

### Adding videos

`projects/video/<Name>/` can hold:
- `.mp4` files
- a `links.txt` with lines like `label -> https://youtu.be/VIDEO_ID`
- an optional `Description.txt`

## Deep links

- **Windows:** `?open=about,work`. The last one listed is in front.
- **Case studies:** `?project=cravix`
- **Project filter:** `?tab=iot`
- **Media tab:** `?open=media&media=video`
