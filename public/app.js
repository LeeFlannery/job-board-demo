"use strict";
const OPEN = ["pursue", "ready-to-apply", "new"];
const STATUS = {active: "Active", new: "New", pursue: "Pursue", "ready-to-apply": "Ready to send", applied: "Applied", closed: "Closed"};
const FILTERS = {
  fit: ["Fit", {"": "All", yes: "Yes", check: "Check"}],
  setting: ["Where", {"": "All", remote: "Remote", "in-person": "In person"}],
  resume: ["Resume", {"": "All", illustration: "Illustration", teaching: "Teaching"}]
};
const SET = {
  status: ["Status", {"": "Keep", pursue: "Pursue", applied: "Applied", closed: "Decline"}],
  fit: ["Fit", {"": "Keep", yes: "Yes", check: "Check", no: "No"}]
};
const STORE = "job-board-demo";
const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

const view = {status: "active", fit: "", setting: "", resume: "", q: ""};
let changes = load();
let editing = null; // {id, status, fit, note}
let briefDay = 0;
let message = "";

// Keep only values the page knows, in case the stored text is damaged.
function load() {
  const out = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORE)) || {};
    for (const {id} of JOBS) {
      const c = raw[id];
      if (!c || typeof c !== "object") continue;
      const clean = {
        status: c.status && Object.hasOwn(SET.status[1], c.status) ? c.status : "",
        fit: c.fit && Object.hasOwn(SET.fit[1], c.fit) ? c.fit : "",
        note: typeof c.note === "string" ? c.note.slice(0, 500) : ""
      };
      if (clean.status || clean.fit || clean.note) out[id] = clean;
    }
  } catch { /* nothing saved, or storage is blocked */ }
  return out;
}
function persist() {
  try {
    localStorage.setItem(STORE, JSON.stringify(changes));
    message = "";
  } catch {
    message = "This browser won't store changes, so they last until you close the page.";
  }
}

function date(offset, long) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", long ? {weekday: "long", month: "long", day: "numeric"} : {month: "short", day: "numeric"});
}
function closing(n) {
  return n === 0 ? "Closes today" : n === 1 ? "Closes tomorrow" : `Closes ${date(n)}`;
}
const current = () => JOBS.map(j => {
  const c = changes[j.id];
  return c ? {...j, status: c.status || j.status, fit: c.fit || j.fit, change: c} : j;
});
const inTab = (j, tab) => tab === "active" ? OPEN.includes(j.status) : j.status === tab;
const inFilters = j => Object.keys(FILTERS).every(k => !view[k] || j[k] === view[k]) &&
  `${j.employer} ${j.role}`.toLowerCase().includes(view.q.trim().toLowerCase());

const button = (act, val, text, {cls = "", pressed, id = ""} = {}) =>
  `<button type="button" class="${cls}" data-act="${act}" data-val="${esc(val)}" data-id="${id}"${pressed === undefined ? "" : ` aria-pressed="${pressed}"`}>${text}</button>`;
const choices = (act, [label, options], now, id) =>
  `<div class="group" role="group" aria-label="${label}"><span>${label}</span>${Object.entries(options).map(([v, t]) => button(act, v, t, {cls: "chip", pressed: now === v, id})).join("")}</div>`;

function card(j) {
  const c = j.change;
  const facts = [["Hours", j.hours], ["Pay", j.pay], ["Posted", date(j.posted)], ["Resume", FILTERS.resume[1][j.resume]], [STATUS[j.status] + " on", !c?.status && j.changed ? date(j.changed) : ""]];
  const did = c && [c.status && `marked ${SET.status[1][c.status] === "Decline" ? "declined" : STATUS[c.status].toLowerCase()}`, c.fit && `fit set to ${c.fit}`, c.note && "note added"].filter(Boolean).join(", ");
  const isEditing = editing?.id === j.id;
  return `<article class="card" id="job-${j.id}" tabindex="-1" aria-labelledby="t-${j.id}">
    <p class="tags"><span class="tag s-${j.status}">${STATUS[j.status]}</span><span class="tag f-${j.fit}">Fit: ${j.fit}</span><span class="tag">${FILTERS.setting[1][j.setting]}</span>${j.closes !== null && OPEN.includes(j.status) ? `<span class="tag${j.closes <= 7 ? " soon" : ""}">${closing(j.closes)}</span>` : ""}</p>
    <h2 id="t-${j.id}">${esc(j.role)}</h2><p class="employer">${esc(j.employer)}</p>
    <dl>${facts.filter(f => f[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <p>${esc(j.why)}</p>
    <p class="next"><b>Next step</b> ${esc(j.next)}</p>
    ${c && !isEditing ? `<div class="change"><p><b>Your change:</b> ${esc(did)}${c.note ? `<br>“${esc(c.note)}”` : ""}</p>${button("undo", "", "Undo", {cls: "quiet", id: j.id})}</div>` : ""}
    ${isEditing ? `<div class="editor">${choices("status", SET.status, editing.status, j.id)}${choices("fit", SET.fit, editing.fit, j.id)}
      <label for="note">${editing.status === "closed" ? "Why decline?" : "Note"}</label><textarea id="note" maxlength="500" rows="3">${esc(editing.note)}</textarea>
      <div class="acts">${button("save", "", "Save", {cls: "main", id: j.id})}${button("cancel", "", "Cancel", {cls: "quiet", id: j.id})}<span id="error" role="alert"></span></div></div>`
      : `<div class="acts">${button("edit", "", "Update", {cls: "main", id: j.id})}<small>Found through ${esc(j.source)}</small></div>`}
  </article>`;
}

function brief(all) {
  const b = BRIEFS.find(x => x.day === briefDay);
  const by = id => all.find(j => j.id === id);
  const soon = all.filter(j => OPEN.includes(j.status) && j.closes !== null && j.closes <= 7).sort((a, c) => a.closes - c.closes);
  // Today's brief drops jobs the visitor has already applied to or declined.
  const first = b.first.filter(([id]) => b.day !== 0 || OPEN.includes(by(id).status));
  return `<div class="bhead"><h2>${b.day === 0 ? "Today's brief" : "Earlier brief"}<small>${date(b.day, true)}</small></h2>
    <div class="days">${BRIEFS.map(x => button("day", x.day, x.day === 0 ? "Today" : date(x.day), {cls: "chip", pressed: x.day === b.day})).join("")}</div></div>
    <div class="bgrid"><div><h3>Apply first</h3>${first.length ? `<ol>${first.map(([id, t]) => `<li><a class="link" href="#job-${id}" data-act="go" data-val="${id}" data-id="">${esc(by(id).role)}, ${esc(by(id).employer)}</a><br>${esc(t)}</li>`).join("")}</ol>` : "<p>All of today's picks are handled.</p>"}</div>
    <div><h3>Moves for Juno</h3><ul>${b.moves.map(m => `<li>${esc(m)}</li>`).join("")}</ul></div>
    <div><h3>${b.day === 0 ? "New and closing" : "New that day"}</h3><p>${esc(b.fresh)}</p>${b.day === 0 && soon.length ? `<p>${soon.map(j => `${esc(j.employer)}: ${closing(j.closes).replace("Closes", "closes")}`).join("<br>")}</p>` : ""}<p class="soft">Skipped: ${esc(b.skipped)}</p></div></div>`;
}

function render() {
  // Rebuilding the page drops keyboard focus, so remember it and put it back.
  const f = document.activeElement?.dataset?.act ? {...document.activeElement.dataset} : null;
  const all = current();
  const pool = all.filter(inFilters);
  $("brief").innerHTML = brief(all);
  $("tabs").innerHTML = Object.entries(STATUS).map(([k, t]) => button("tab", k, `<b>${pool.filter(j => inTab(j, k)).length}</b> ${t}`, {cls: "tab", pressed: view.status === k})).join("");
  document.querySelectorAll("#filters .group").forEach(g => g.remove());
  $("q").insertAdjacentHTML("beforebegin", Object.entries(FILTERS).map(([k, f]) => choices("f-" + k, f, view[k], "")).join(""));
  const order = [...OPEN, "applied", "closed"];
  const list = pool.filter(j => inTab(j, view.status)).sort((a, b) =>
    order.indexOf(a.status) - order.indexOf(b.status) || (b.fit === "yes") - (a.fit === "yes") || (a.closes ?? 999) - (b.closes ?? 999));
  $("count").textContent = list.length === 1 ? "1 job" : `${list.length} jobs`;
  $("cards").innerHTML = list.map(card).join("") || `<p class="empty">No jobs match. Try another status or clear a filter.</p>`;
  const n = Object.keys(changes).length;
  $("saved").textContent = message || (n ? `${n === 1 ? "1 change" : `${n} changes`} saved in this browser.` : "");
  $("reset").hidden = !n;
  if (f) [...document.querySelectorAll("[data-act]")].find(b => b.dataset.act === f.act && b.dataset.val === f.val && b.dataset.id === f.id)?.focus({preventScroll: true});
}
const focusCard = id => ($("job-" + id)?.querySelector(".acts button") || $("count")).focus?.({preventScroll: true});

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const {act, val, id} = b.dataset;
  if (act === "go") e.preventDefault();
  if (act === "tab") view.status = val;
  else if (act.startsWith("f-")) view[act.slice(2)] = val;
  else if (act === "day") briefDay = Number(val);
  else if (act === "edit") editing = {id, status: "", fit: "", note: "", ...changes[id]};
  else if (act === "status" || act === "fit") editing[act] = val;
  else if (act === "cancel") editing = null;
  else if (act === "undo") { delete changes[id]; persist(); }
  else if (act === "save") {
    const {status, fit, note} = editing;
    if (!status && !fit && !note.trim()) { $("error").textContent = "Pick a status or fit, or write a note."; return; }
    changes[id] = {status, fit, note: note.trim()};
    editing = null;
    persist();
  } else if (act === "go") {
    const j = current().find(x => x.id === val);
    Object.assign(view, {status: OPEN.includes(j.status) ? "active" : j.status, fit: "", setting: "", resume: "", q: ""});
    $("q").value = "";
  }
  render();
  if (act === "edit") $("job-" + id).querySelector(".editor button").focus({preventScroll: true});
  if (["save", "cancel", "undo"].includes(act)) focusCard(id);
  if (act === "go") {
    const el = $("job-" + val);
    el.focus({preventScroll: true});
    el.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "note") editing.note = e.target.value;
  if (e.target.id === "q") { view.q = e.target.value; render(); }
});
$("reset").addEventListener("click", () => { changes = {}; editing = null; persist(); render(); $("q").focus({preventScroll: true}); });
render();
