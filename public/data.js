"use strict";
// Every person, place, employer and job here is invented.
// Dates are day offsets from today: -2 is two days ago, 5 is in five days.
const JOBS = [
  {id: "tidepool", employer: "Tidepool Parade Press", role: "Picture book colorist", status: "pursue", fit: "yes", setting: "remote", hours: "About 12 a week, on your own schedule", pay: "$34 an hour", posted: -2, closes: 5, resume: "illustration", source: "a trade newsletter",
    why: "Coloring line art for a six-book series. Flat, limited palettes are what Juno's portfolio is strongest in. The hours are self-set, so class days don't matter.",
    next: "Pick three limited-palette spreads and send them with the illustration resume."},
  {id: "lanternfold", employer: "Lanternfold Museum", role: "Family workshop leader", status: "ready-to-apply", fit: "yes", setting: "in-person", hours: "Saturdays, 10 am to 3 pm", pay: "$28 an hour", posted: -6, closes: 9, resume: "teaching", source: "the museum's website",
    why: "Weekend drawing and printmaking for families. Juno already teaches this age group, and Saturdays are free.",
    next: "Read the cover letter once more, then send it."},
  {id: "gribble", employer: "Gribble & Moth", role: "Greeting card illustrator", status: "new", fit: "yes", setting: "remote", hours: "Freelance, two or three cards a month", pay: "$275 a card", posted: -1, closes: null, resume: "illustration", source: "a job site",
    why: "Small, steady assignments with a flat fee and clear rights terms. Good filler between longer projects.",
    next: "Send a link to the botanical set and ask how many rounds of changes the fee covers."},
  {id: "pocketorrery", employer: "Pocket Orrery", role: "Science diagram artist", status: "new", fit: "check", setting: "remote", hours: "15 to 20 a week, schedule not stated", pay: "$38 an hour", posted: -1, closes: 12, resume: "illustration", source: "a job site",
    why: "Clear diagrams for middle-school science kits, at the best rate on the board. They want vector files, and most of the portfolio is painted.",
    next: "Ask if the hours can fall outside Tuesday and Friday, and redraw one sample as vectors."},
  {id: "hushharbor", employer: "Hush Harbor Library", role: "Story hour assistant", status: "new", fit: "check", setting: "in-person", hours: "10 a week, days not stated", pay: "$19 an hour", posted: -4, closes: 3, resume: "teaching", source: "the town job list",
    why: "Reading and craft sessions for ages three to seven, a short walk from home. The posting doesn't name the days.",
    next: "Call the desk and ask which days. Apply only if Tuesdays and Fridays are out."},
  {id: "quillwort", employer: "Quillwort Seeds", role: "Catalog illustrator", status: "new", fit: "yes", setting: "remote", hours: "Eight-week contract, about 15 a week", pay: "$4,200 for the project", posted: -3, closes: 16, resume: "illustration", source: "a friend",
    why: "Forty small plant paintings for a spring catalog. It matches the botanical set almost exactly.",
    next: "Work out hours per painting first. At three hours each, the fee is $35 an hour."},
  {id: "marzipan", employer: "Marzipan Robot", role: "Sticker artist", status: "new", fit: "check", setting: "remote", hours: "As needed", pay: "Share of sales, no set rate", posted: -8, closes: null, resume: "illustration", source: "a job site",
    why: "Fun brief and a style match, but income depends on sales.",
    next: "Side work only. Ask what a typical artist earned last quarter."},
  {id: "fernmoor", employer: "Fernmoor Community Center", role: "After-school art teacher", status: "new", fit: "check", setting: "in-person", hours: "Monday to Wednesday, 3 to 6 pm", pay: "$26 an hour", posted: -5, closes: 7, resume: "teaching", source: "the town job list",
    why: "Right age group and a real budget for materials. Tuesday clashes with Juno's own class.",
    next: "Ask if Monday and Wednesday alone would work."},
  {id: "saltbox", employer: "Saltbox Theater", role: "Scenic painter", status: "applied", fit: "yes", setting: "in-person", hours: "Three weekends", pay: "$30 an hour", posted: -14, closes: null, resume: "illustration", source: "a friend", changed: -4,
    why: "Large painted backdrops for one show, all on weekends.",
    next: "Follow up if there is no reply by the end of the week."},
  {id: "peregrine", employer: "Peregrine Puzzle Works", role: "Jigsaw illustrator", status: "applied", fit: "yes", setting: "remote", hours: "One image a season", pay: "$1,800 an image", posted: -20, closes: null, resume: "illustration", source: "a trade newsletter", changed: -9,
    why: "Dense, busy scenes with lots to find. Two pieces in the portfolio were made for this.",
    next: "They reply within three weeks. Nothing to do yet."},
  {id: "brightkettle", employer: "Bright Kettle Studio", role: "Junior layout artist", status: "closed", fit: "no", setting: "in-person", hours: "Full time, Monday to Friday", pay: "$41,000 a year", posted: -12, closes: null, resume: "illustration", source: "a job site", changed: -10,
    why: "Good studio, but it is full time and would mean giving up the class.",
    next: "Declined. Watch for part-time openings."},
  {id: "inkwell", employer: "Inkwell Otter", role: "Coloring page artist", status: "closed", fit: "no", setting: "remote", hours: "Freelance", pay: "$6 a page", posted: -11, closes: null, resume: "illustration", source: "a job site", changed: -10,
    why: "A page takes about two hours, so this pays $3 an hour.",
    next: "Declined because of the pay."}
];

const BRIEFS = [
  {day: 0, first: [
      ["tidepool", "It closes soonest of the strong fits, and the samples already exist."],
      ["lanternfold", "The letter is done. It only needs sending."],
      ["quillwort", "Best portfolio match on the board. Check the hours per painting first."]],
    moves: ["Call Hush Harbor Library about the days before it closes.", "Redraw one science sample as vectors."],
    fresh: "Gribble & Moth and Pocket Orrery were posted yesterday.",
    skipped: "Four jobs: two full time, one unpaid, one that asked for a fee to apply."},
  {day: -1, first: [
      ["lanternfold", "Saturdays only, and the teaching resume is ready."],
      ["tidepool", "Pick the three spreads today."]],
    moves: ["Write the museum cover letter.", "Ask Fernmoor about dropping Tuesday."],
    fresh: "Tidepool Parade Press was posted the day before.",
    skipped: "Two jobs, both on Fridays."},
  {day: -2, first: [
      ["quillwort", "New, and close to the botanical set."],
      ["fernmoor", "Worth one question about Tuesdays."]],
    moves: ["Price the seed catalog by the hour."],
    fresh: "Quillwort Seeds came in from a friend.",
    skipped: "Three jobs paying under $15 an hour."}
];
