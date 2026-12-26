# Scientific Calculator Web Application

## Features
Basic and scientific calculator (DEG/RAD), graph plotter, linear and quadratic solver, matrix, statistics, unit converter, history, light/dark themes, keyboard input, mobile layout. Plain HTML, CSS and JavaScript; no backend.

## Run
Open `index.html`, or serve the folder (needed for `fetch` of `data/seed.json`):

    python -m http.server 8000

Then visit http://localhost:8000.

## Push to GitHub
Create an empty public repository, then in this folder:

    git init
    git add .
    git commit -m "Scientific calculator"
    git branch -M main
    git remote add origin https://github.com/YOUR-USERNAME/scientific-calculator.git
    git push -u origin main

## Deploy
- **Netlify (primary):** Add new project > Import an existing project > GitHub > choose the repository. Leave the build command empty, publish directory `.`, then Deploy.
- **Vercel (backup):** Add New > Project > import the repository. Framework preset "Other", no build command, then Deploy.

## Screenshots
Save your screenshots in `assets/images/` and link them here, for example `![Calculator](assets/images/calculator.png)`.

## Manual test checklist
| Module | Input | Expected |
|---|---|---|
| Scientific (DEG) | sin(30)+5! | 120.5 |
| Graph | sin(x), zoom, reset | wave with axes and labels |
| Equation | 1, -3, 2 | 2 and 1 |
| Matrix | determinant of default A | -2 |
| Statistics | default data | mean 5.666666667, mode 8 |
| Converter | 1 km to m | 1000 |
| History | Reuse, Delete, reload | entries restore and persist |
