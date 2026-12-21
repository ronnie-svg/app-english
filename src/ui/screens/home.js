// Screen: a player's home — streak, next mission, missions, worlds, badges, report, settings.

import { $, $$, esc, ymd } from "../../core/utils.js";
import { store, me, save, soundOn, volume } from "../../core/store.js";
import {
  LEVELS,
  TRACKS,
  TRACK_INTRO,
  levelOf,
  trackWorlds,
  playableWorlds,
  worldById,
  cefrOf,
  levelGap,
  DEEP_TOPICS,
  gamesFor,
} from "../../core/content.js";
import { GAMES, gameById, MAZE_SPEEDS } from "../../core/catalog.js";
import { liveStreak, missions, nextUp, badges, rankOf, stat, worldStars } from "../../core/progress.js";
import { exportCode } from "../../core/profileCode.js";
import { makeReviewWorld, hardestWords, learnedCount } from "../../core/practice.js";
import { sfx, unlockAudio } from "../../services/audio.js";
import { say, lastVoice } from "../../services/speech.js";
import { band, flame, mascotMini } from "../components.js";
import { play } from "../../games/registry.js";
import { renderWho } from "./who.js";
import { renderWorld } from "./world.js";
import { renderFamilies } from "./families.js";
import { avatar, nickHtml, renderCreate } from "./create.js";
import { applySkin } from "../skin.js";
import { emo, ui } from "../icons.js";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function lastSevenDays() {
  const week = [];
  for (let i = -6; i <= 0; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    week.push({ key: ymd(d), label: WEEKDAYS[(d.getDay() + 6) % 7], today: i === 0 });
  }
  return week;
}

const header = (p) => {
  const n = liveStreak(p);
  const playedToday = p.last === ymd();
  const r = rankOf(p.xp);
  return band(
    `<div><h1>${avatar(p, "sm")} Hi, ${nickHtml(p)}! <button class="iconb edit" id="edit" aria-label="Edit your player">${ui("pencil-simple-line")}</button></h1>
    <p style="margin:6px 0 0"><span class="streakN">${n}</span> <b>${n === 1 ? "day in a row" : "days in a row"}</b></p>
    <p style="margin:4px 0 0">${playedToday ? "You played today! Come back tomorrow to keep your streak." : n > 0 ? "Play a game today so you don't lose your streak." : "Play a game to light your spark."}</p>
    <div class="week">${lastSevenDays()
      .map(
        (w) =>
          `<div class="day${p.days.includes(w.key) ? " on" : ""}${(p.frozen || []).includes(w.key) ? " frz" : ""}${w.today ? " today" : ""}" title="${(p.frozen || []).includes(w.key) ? "Saved by a streak shield" : ""}"><i></i>${w.label}</div>`,
      )
      .join("")}</div>
    <div class="shields" title="A shield saves your streak if you miss one day. Finish all 3 daily missions to earn one (max 2).">${ui("shield-check")} ${p.shields ? `${p.shields} streak shield${p.shields > 1 ? "s" : ""}` : "No shields yet: finish all 3 missions to earn one"}</div>
    <div class="lvlbar"><span><b>Level ${r.n}</b> · ${r.rank}</span><span class="xp"><b style="width:${r.pct}%"></b></span><small>${p.xp - r.from} / ${r.to - r.from} XP to level ${r.n + 1}</small></div></div>`,
    "Change player",
    flame(n, n > 0),
  );
};

const nextUpCard = (p) => {
  const nx = nextUp(p);
  if (!nx)
    return `<div class="nextup"><div class="bubble"><b>Amazing!</b> You have 3 stars everywhere. You are a Txinparta master!</div></div>`;
  const w = worldById(nx.u);
  const g = gameById(nx.g);
  return `<div class="nextup" style="--c:${w.color}">${mascotMini()}<div class="bubble"><small>${nx.mission ? "Your next mission" : "Try for 3 stars"}</small><b>${ui(g.icon)} ${g.title}</b> in ${emo(w.icon)} ${esc(w.title)}</div><button class="btn tom big" id="next">Play now ▶</button></div>`;
};

const statsTiles = (p) => {
  const b = badges(p);
  return `<div class="tiles3"><div class="stat"><b>${p.xp}</b><span>points</span></div><div class="stat"><b>${p.best}</b><span>best streak</span></div><div class="stat"><b>${b.filter((x) => x.on).length}/${b.length}</b><span>badges</span></div></div>`;
};

const missionList = (p) =>
  `<h2 style="margin-top:18px">Today's missions</h2><p class="note" style="margin:4px 0 0">+15 points each. Finish all three for a +30 bonus!</p>
  <div class="mis">${missions(p)
    .map((m, k) => {
      const w = worldById(m.u);
      const g = gameById(m.g);
      return `<button class="mi${m.done ? " done" : ""}" data-m="${k}" style="--c:${w.color}"><span class="ck">${m.done ? "✓" : k + 1}</span><span class="mem2">${ui(g.icon)}</span><span class="mt">Play <b>${g.title}</b><small>in ${esc(w.title)} ${emo(w.icon)}</small></span><span class="arrow">${m.done ? "Done" : "Go →"}</span></button>`;
    })
    .join("")}</div>`;

const gapTag = (gap) =>
  gap >= 2
    ? `<span class="wtag">big challenge</span>`
    : gap === 1
      ? `<span class="wtag">challenge</span>`
      : gap <= -2
        ? `<span class="wtag">review</span>`
        : "";

const worldTile = (p, w, i) => {
  const stars = worldStars(p, w);
  const games = gamesFor(w);
  const max = games.length * 3;
  const tried = games.filter((g) => stat(p, w.id, g.id).plays).length;
  return `<button class="unit" data-u="${i}" style="--c:${w.color}"><span class="em">${emo(w.icon)}</span><span>
    <h3>${esc(w.title)}</h3>
    <span class="row" style="gap:6px;margin:2px 0 4px"><span class="cefr">${cefrOf(w)}</span>${w.wordsOnly ? `<span class="wtag">words only</span>` : ""}${gapTag(levelGap(p, w))}</span>
    <small>${esc(w.description)}</small>
    <small><b>${stars} / ${max} stars</b> · ${tried} of ${games.length} games tried</small>
    <span class="prog"><b style="width:${Math.round((100 * stars) / max)}%"></b></span></span><span class="go">Play</span></button>`;
};

const worldsSection = (p) => {
  const track = p.track || "school";
  const lvl = levelOf(p);
  const intro =
    track === "school"
      ? `Your school year: <b>${lvl.cefr}</b> (${lvl.course}). For now you have the topics usually taught at this level. When we add your English book, its units will appear here.`
      : TRACK_INTRO[track] || "";
  const worlds = trackWorlds(p, track);
  const tiles =
    track === "deep" && DEEP_TOPICS.length
      ? DEEP_TOPICS.map(
          (topic) =>
            `<h3 class="topic">${esc(topic)}</h3><div class="units">${worlds
              .map((w, i) => (w.topic === topic ? worldTile(p, w, i) : ""))
              .join("")}</div>`,
        ).join("")
      : `<div class="units">${worlds.map((w, i) => worldTile(p, w, i)).join("")}</div>`;
  return `<h2 style="margin-top:18px">Choose a world</h2>
  <div class="tabs" role="tablist">${TRACKS.map((t) => `<button role="tab" class="tabb${track === t.id ? " on" : ""}" aria-selected="${track === t.id}" data-t="${t.id}">${ui(t.icon)}${t.title}</button>`).join("")}</div>
  <p class="note" style="margin:6px 0 0">${intro}</p>
  ${tiles}`;
};

const badgesSection = (p) =>
  `<h2>Badges</h2><div class="badges">${badges(p)
    .map(
      (b) =>
        `<span class="bd${b.on ? "" : " off"}"><span class="medal">${emo(b.icon)}</span><b>${b.title}</b><small>${b.description}</small></span>`,
    )
    .join("")}</div>`;

const reviewCard = (p) => {
  const rw = makeReviewWorld(p);
  if (!rw) return "";
  return `<button class="review" id="rev"><span class="big">${ui("arrows-clockwise")}</span><span><b>Review time!</b>${rw.dueCount} word${rw.dueCount > 1 ? "s" : ""} you found difficult. Practise them again.</span><span class="go2">Review →</span></button>`;
};

const minutes = (s) => (s > 0 ? Math.max(1, Math.round(s / 60)) : 0);

const familySummary = (p) => {
  const days = lastSevenDays();
  const mins = days.map((d) => minutes((p.time || {})[d.key]));
  const max = Math.max(10, ...mins);
  const total = mins.reduce((a, b) => a + b, 0);
  const hard = hardestWords(p, 8);
  return `<h3 style="margin-top:14px">This week</h3>
  <p class="note">${total} minutes played · ${days.filter((d) => p.days.includes(d.key)).length} of 7 days · ${learnedCount(p)} difficult words already learned</p>
  <div class="bars" aria-label="Minutes played in the last 7 days">${days.map((d, i) => `<div><span>${mins[i]}</span><i style="height:${Math.round((80 * mins[i]) / max)}px"></i>${d.label}</div>`).join("")}</div>
  <h3 style="margin-top:14px">Hardest words</h3>
  ${hard.length ? `<ul class="hard">${hard.map((w) => `<li><span>${w.picture ? emo(w.picture) : ""} <b>${esc(w.word)}</b> <small class="note">${esc(w.srcWorld.title)}</small></span><span class="note">${w.wrong}× wrong · ${w.right}× right</span></li>`).join("")}</ul>` : `<p class="note">No difficult words yet.</p>`}
  <h3 style="margin-top:14px">Stars by world and game</h3>`;
};

const parentReport = (p) =>
  `<details><summary>Progress report (for parents)</summary>${familySummary(p)}<p class="note">Stars and number of times each game was played, by world.</p>
  <div class="scroll"><table class="rep"><thead><tr><th>World</th>${GAMES.map((g) => `<th>${g.title}</th>`).join("")}</tr></thead><tbody>
  ${playableWorlds(p)
    .map(
      (w) =>
        `<tr><td>${emo(w.icon)} ${esc(w.title)}</td>${GAMES.map((g) => {
          if (!gamesFor(w).includes(g)) return `<td class="na" aria-label="Not in this world">–</td>`;
          const s = stat(p, w.id, g.id);
          return `<td>${s.plays ? "★".repeat(s.stars) + (s.stars ? "" : "–") + "<br><small>" + s.plays + "×</small>" : "<small>not yet</small>"}</td>`;
        }).join("")}</tr>`,
    )
    .join("")}</tbody></table></div></details>`;

const settings = (p) =>
  `<details><summary>Settings</summary>
  <p class="row"><label class="switch"><input type="checkbox" id="snd" ${soundOn() ? "checked" : ""}> Sound effects</label>
    <label class="row" style="gap:8px">Volume <input type="range" id="vol" min="0" max="1" step="0.1" value="${volume()}" aria-label="Sound effects volume"></label></p>
  <p class="row"><button class="btn ghost" id="sndtest">${ui("speaker-high")} Test sound</button><span class="note" id="sndres" aria-live="polite"></span></p>
  <p class="row"><label>Game speed (Maze and Speed run) <select id="spd" class="txt" style="width:auto">${Object.keys(
    MAZE_SPEEDS,
  )
    .map(
      (v) =>
        `<option value="${v}" ${(p.speed || "normal") === v ? "selected" : ""}>${v[0].toUpperCase() + v.slice(1)}</option>`,
    )
    .join("")}</select></label></p>
  <p class="row"><label>Level <select id="lvl" class="txt" style="width:auto">${Object.values(LEVELS)
    .map(
      (l) =>
        `<option value="${l.id}" ${p.level === l.id ? "selected" : ""}>${l.label} (${l.course})</option>`,
    )
    .join("")}</select></label></p>
  <p class="note">To play with this profile on another device, copy your code and paste it there in "Do you have a profile on another device?".</p>
  <p class="row"><button class="btn ghost" id="cp">Copy my code</button><span class="msg" id="cpMsg"></span></p>
  <p class="row"><button class="btn ghost" id="edit2">${ui("pencil-simple-line")} Edit player (picture, colours, text size, nickname, level)</button></p>
  <p><button class="link" id="del">Delete this player</button></p><div id="delBox"></div></details>`;

export function renderHome() {
  window.scrollTo(0, 0);
  const p = me();
  if (!p) return renderWho();
  applySkin(p);
  const before = p.mis;
  $("#app").innerHTML =
    header(p) +
    `<div class="wrap">${reviewCard(p)}${nextUpCard(p)}${statsTiles(p)}${missionList(p)}${worldsSection(p)}${badgesSection(p)}${parentReport(p)}${settings(p)}
    <p class="note">A1, A2 and B1 are CEFR levels (Common European Framework). A1 = beginner, A2 = elementary, B1 = intermediate, B2 = upper intermediate, C1 = advanced, C2 = proficiency. School worlds follow what is usually taught in the first term at your level. <button class="link" id="fam">For families (privacy)</button></p></div>`;
  if (p.mis !== before) save(); // new daily missions were created

  $("#back").onclick = renderWho;
  $("#fam").onclick = () => renderFamilies(renderHome);
  $$("[data-u]").forEach((b) => {
    b.onclick = () => {
      sfx("tap");
      renderWorld(trackWorlds(p, p.track || "school")[+b.dataset.u]);
    };
  });
  $$("[data-t]").forEach((b) => {
    b.onclick = () => {
      sfx("tap");
      p.track = b.dataset.t;
      save();
      renderHome();
      setTimeout(() => $(".tabs")?.scrollIntoView({ block: "start" }), 0);
    };
  });
  $$("[data-m]").forEach((b) => {
    b.onclick = () => {
      const m = missions(p)[+b.dataset.m];
      sfx("tap");
      play(m.g, worldById(m.u));
    };
  });
  if ($("#rev"))
    $("#rev").onclick = () => {
      sfx("tap");
      renderWorld(makeReviewWorld(p));
    };
  if ($("#next"))
    $("#next").onclick = () => {
      sfx("tap");
      const nx = nextUp(p);
      play(nx.g, worldById(nx.u));
    };

  $("#edit").onclick = $("#edit2").onclick = () => renderCreate(p);
  $("#snd").onchange = (e) => {
    store.data.sound = e.target.checked;
    save();
  };
  $("#vol").onchange = (e) => {
    store.data.volume = +e.target.value;
    save();
    sfx("ok");
  };
  $("#sndtest").onclick = () => {
    unlockAudio();
    sfx("win");
    say("Hello! Can you hear me?");
    $("#sndres").textContent = "Listening…";
    setTimeout(() => {
      const v = lastVoice();
      $("#sndres").textContent =
        v === "claude"
          ? "Voice: Claude ✓"
          : v === "device"
            ? "Voice: this device ✓"
            : "No voice heard. Turn the volume up and check the silent switch, or open the app in the phone's browser.";
    }, 3500);
  };
  $("#spd").onchange = (e) => {
    p.speed = e.target.value;
    save();
  };
  $("#lvl").onchange = (e) => {
    p.level = e.target.value;
    save();
    renderHome();
  };
  $("#cp").onclick = async () => {
    const code = exportCode(p);
    const m = $("#cpMsg");
    try {
      await navigator.clipboard.writeText(code);
      m.textContent = "Copied!";
      m.className = "msg ok";
    } catch {
      m.textContent = "";
      const t = document.createElement("textarea");
      t.value = code;
      t.readOnly = true;
      m.after(t);
      t.select();
    }
  };
  $("#del").onclick = () => {
    $("#delBox").innerHTML =
      `<div class="dlg"><p style="margin-top:0"><b>Delete ${esc(p.nick)}?</b> All points and the streak will be lost.</p><p class="row"><button class="btn tom" id="yes">Yes, delete</button><button class="btn ghost" id="no">No</button></p></div>`;
    $("#yes").onclick = () => {
      delete store.data.profiles[store.currentId];
      store.currentId = null;
      save();
      renderWho();
    };
    $("#no").onclick = () => {
      $("#delBox").innerHTML = "";
    };
  };
}
