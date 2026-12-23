# Juno's job board

A demo of one type of job board I make for freelance clients. Every job is a card
that says why it fits, what to ask and what to do next. A brief at the top says
what to apply to first.

**[Open the demo](https://jobboard-render-demo.leeflannery.com)** ·
[How it works](https://jobboard-render-demo.leeflannery.com/how-it-works.html)

![The job board, with a daily brief above cards for each job](docs/board.png)

Juno is invented, and so are the employers and the jobs. This one is a
mock, but real ones exist.

## The real board and this demo

The real board is a web page backed by Google Sheets, so non-technical
clients can understand and control their own data. Each morning Claude searches
job sites, scores each job yes, check or no against the client's rules, and
writes the brief.

This demo is the board alone: a static site with no AI, server or database.

| | Real board | This demo |
| --- | --- | --- |
| Jobs | Google Sheet, read live | 12 invented jobs in `public/data.js` |
| Scoring | Claude, each morning | Written by hand |
| Your changes | A small database, then the sheet the next morning | Your browser only |
| Daily brief | A new one each day | Three samples, dated from today |

## Run it

There is nothing to install or build. You need Python 3, or any other static
file server.

    git clone https://github.com/LeeFlannery/job-board-demo.git
    cd job-board-demo
    python3 -m http.server 8000 --directory public

Open http://localhost:8000. Pursue a job, decline one or leave a note, then
reload the page: your changes are still there. "Start over" clears them.

## Deploy it on Render

`render.yaml` sets up a free static site with its security headers. Fork this
repo, replace the address under `domains` with your own or delete those two
lines, then choose **New > Blueprint** in Render and pick your fork. After that,
Render deploys each push to `main`.

## What's in here

- `public/index.html`, `app.js` and `styles.css`: the board, in plain HTML,
  JavaScript and CSS, with light and dark themes
- `public/data.js`: the invented jobs and briefs. Dates count from today, so the
  demo never looks old.
- `public/how-it-works.html`: how the real board works, also printed to
  `how-it-works.pdf`. Print it again after an edit.
- `public/fonts/`: Schibsted Grotesk for headings and Atkinson Hyperlegible Next for
  text, both under the SIL Open Font License
