# Ahmed Salah · portfolio

Personal site: <https://a7medsala71.github.io/AhmedSalah.github.io/>

A single static page covering research, experience, projects, skills, education and contact. No build step: plain HTML, CSS and a small script for the project filter.

## Files

- `index.html` – the whole site
- `styles/style.css` – styles; the four channel colours (`--ch1` to `--ch4`) mark the area of work
- `scripts/main.js` – project filter
- `assets/Ahmed_Salah_CV.pdf` – the CV behind the "Download CV" button
- `data/content.json` – contact details and links
- `projects.html`, `skills.html`, `contact.html`, `publications.html` – redirects to the matching section, so old links keep working

## Updating

- To update the CV, replace `assets/Ahmed_Salah_CV.pdf` and keep the same file name.
- To add a project, copy an `<li class="proj">` block in `index.html` and set `data-ch` to `ch1` (embedded and IoT), `ch2` (vision and ML), `ch3` (LLMs and agents) or `ch4` (software and data).
- To preview locally, run `python -m http.server` in this folder and open <http://localhost:8000>.
