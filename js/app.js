/* Singleton Roosters AFC website mock-up. Builds every page from js/data.js. No server needed: open index.html. */
(function () {
  const C = window.CLUB, S = C.sample, G = S.grades;

  /* ---------- helpers ---------- */
  const app = document.getElementById("app");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const pad = n => String(n).padStart(2, "0");
  const D = iso => new Date(iso + "T12:00:00");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAYL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const fmt = (s, long) => { const d = D(s); return long ? `${DAYL[d.getDay()]} ${d.getDate()} ${MONL[d.getMonth()]}` : `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
  const fmtYear = s => { const d = D(s); return `${d.getDate()} ${MONL[d.getMonth()]} ${d.getFullYear()}`; };
  const total = gb => { const [g, b] = gb.split(".").map(Number); return g * 6 + b; };
  const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
  const listJoin = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const sponsorLogo = name => {
    const all = [...C.sponsors.major.map(s => [s.name, s.logo]), ...C.sponsors.club, ...C.sponsors.player];
    const hit = all.find(s => s[0] === name);
    return hit ? "img/sponsors/" + hit[1] : null;
  };

  let view = "now";
  try { view = localStorage.getItem("roosters-view") || "now"; } catch (e) {}
  const today = () => view === "game" ? S.today : iso(new Date());

  /* ---------- real games from PlayHQ ----------
     js/playhq-data.js is written by tools/playhq-sync.mjs. When it has games, they replace the
     sample season below, so every page (fixtures, ladder, results, match reports) uses them. */
  const LIVE = window.PLAYHQ && window.PLAYHQ.games && window.PLAYHQ.games.length ? window.PLAYHQ : null;
  if (LIVE) {
    const info = g => ({ opp: g.opp, home: g.home, ground: g.home ? C.ground : (g.venue || g.suburb || g.opp), time: g.time, date: g.date, status: g.status });
    const rounds = {};
    LIVE.games.filter(g => g.grade === "men" || g.grade === "women").forEach(g => {
      const n = g.round ?? g.roundName;
      const r = rounds[n] = rounds[n] || { round: n, date: g.date, fx: {} };
      r.fx[g.grade] = info(g);
      if (g.score) r[g.grade] = { us: g.score.us, them: g.score.them };
      if (g.date < r.date) r.date = g.date;
      if (g.grade === "men" || !r.opp) Object.assign(r, { opp: g.opp, home: g.home, ground: info(g).ground });
    });
    S.rounds = Object.values(rounds).sort((a, b) => a.date.localeCompare(b.date));
    S.juniorGames = LIVE.games.filter(g => G[g.grade] && G[g.grade].junior)
      .map(g => ({ ...info(g), round: g.round ?? g.roundName, grade: g.grade, junior: true, played: !!g.score || g.date < iso(new Date()) }));
    Object.entries(LIVE.ladders || {}).forEach(([k, rows]) => { S.ladders[k] = rows; });
    S.today = iso(new Date());
  }
  const fxFor = (r, k) => ({ ...r, ...(r.fx && r.fx[k]) });

  /* ---------- the sample season, worked out from data.js ---------- */
  const teamName = k => k === "women" ? "Roosterettes" : "senior men";

  function games() {
    const out = [];
    S.rounds.forEach(r => {
      const ground = r.home ? C.ground : r.ground;
      ["women", "men"].forEach(k => {
        if (r.fx && !r.fx[k]) return;
        const f = { ground, time: G[k].time, ...fxFor(r, k) };
        const res = r[k] ? { ...r[k], ut: total(r[k].us), tt: total(r[k].them) } : null;
        out.push({ round: r.round, date: f.date, grade: k, opp: f.opp, home: f.home, ground: f.ground, time: f.time, status: f.status, res });
      });
      if (!S.juniorGames) ["u12", "u10", "u13g"].forEach(k => {
        out.push({ round: r.round, date: addDays(r.date, 1), grade: k, opp: S.juniorOpps[r.round], home: r.home, ground: r.home ? C.ground : S.juniorOpps[r.round],
                   time: G[k].time, junior: true, played: !!r.men });
      });
    });
    if (S.juniorGames) out.push(...S.juniorGames);
    return out;
  }
  const GAMES = games();
  const start = g => { const m = (g.time || "").match(/(\d+):(\d+)(am|pm)/); return m ? (+m[1] % 12 + (m[3] === "pm" ? 12 : 0)) * 60 + +m[2] : 1440; };
  const inOrder = (a, b) => a.date.localeCompare(b.date) || start(a) - start(b);
  const place = g => g.ground === g.opp ? "away" : g.ground;
  /* A round counts as played once either senior game has a score, since one can be cancelled or a bye */
  const played = r => !!(r.men || r.women);
  const lastRound = () => [...S.rounds].reverse().find(played);
  const nextRound = () => S.rounds.find(r => !played(r) && r.date >= today()) || S.rounds.find(r => !played(r)) || {};
  const result = res => { const m = res.ut - res.tt; return { m, wl: m > 0 ? "W" : m < 0 ? "L" : "D", text: m > 0 ? `Won by ${m}` : m < 0 ? `Lost by ${-m}` : "Draw" }; };

  function ladder(k) {
    /* PlayHQ rows also carry points, percentage and ladder position, which win over working them out here */
    return (S.ladders[k] || []).map(([team, p, w, l, d, f, a, pts, pct, rank]) =>
        ({ team, p, w, l, d, f, a, pct: pct ?? (a ? f / a * 100 : 0), pts: pts ?? w * 4 + d * 2, rank }))
      .sort((x, y) => (x.rank != null && y.rank != null) ? x.rank - y.rank : y.pts - x.pts || y.pct - x.pct);
  }
  function form(row, k) {
    if (row.team === "Singleton") return S.rounds.filter(r => r[k]).map(r => result({ ut: total(r[k].us), tt: total(r[k].them) }).wl);
    const a = [..."W".repeat(row.w), ..."D".repeat(row.d), ..."L".repeat(row.l)];
    let seed = [...row.team].reduce((n, c) => n + c.charCodeAt(0), 0);
    for (let i = a.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const goals = str => (str || "").split(",").map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(.*?)\s+(\d+)$/); return m ? { name: m[1], n: +m[2] } : { name: s, n: 1 };
  });
  function playerSeason(p) {
    const log = S.rounds.filter(r => r[p.grade]).map(r => {
      const res = r[p.grade], g = goals(res.goals).find(x => x.name === p.name);
      return { r, res: result({ ut: total(res.us), tt: total(res.them) }), goals: g ? g.n : 0, best: res.best === p.name };
    });
    return { log, games: log.length, goals: log.reduce((n, x) => n + x.goals, 0) };
  }
  function goalKickers(k) {
    const t = {};
    S.rounds.filter(r => r[k]).forEach(r => goals(r[k].goals).forEach(g => t[g.name] = (t[g.name] || 0) + g.n));
    return Object.entries(t).sort((a, b) => b[1] - a[1]);
  }

  /* Match reports written from the scores and goal kickers */
  function report(r, k) {
    r = fxFor(r, k);
    const res = r[k], us = total(res.us), them = total(res.them), m = us - them;
    const team = k === "women" ? "Roosterettes" : "Roosters";
    const where = r.home ? "at Rose Point Oval" : `at ${r.ground}`;
    let title;
    if (m > 0) title = `${team} beat ${r.opp} by ${m}`;
    else if (m === 0) title = `${team} draw with ${r.opp}`;
    else title = `${team} lose to ${r.opp} by ${-m}`;
    const score = `${res.us} (${us}) to ${res.them} (${them})`;
    const who = k === "women" ? "The Roosterettes" : "Our senior men";
    const body = [];
    body.push(m > 0 ? `${who} beat ${r.opp} by ${m} points ${where} on Saturday, ${score}.`
      : m < 0 ? `${who} lost to ${r.opp} by ${-m} points ${where} on Saturday, ${score}.`
      : `${who} drew with ${r.opp} ${where} on Saturday, ${score}.`);
    const gs = goals(res.goals).sort((a, b) => b.n - a.n);
    if (gs.length) {
      if (gs[0].n > 1) {
        const rest = gs.slice(1).map(g => g.n > 1 ? `${g.name} (${g.n})` : g.name);
        body.push(`${gs[0].name} kicked ${gs[0].n}` + (rest.length ? `, with ${listJoin(rest)} also kicking goals.` : "."));
      } else body.push(`Goals went to ${listJoin(gs.map(g => g.name))}.`);
    }
    if (res.best) body.push(`${res.best} was named player of the match.`);
    const n = S.rounds.find(x => x.round === r.round + 1);
    if (n) body.push(`Next up is ${n.opp} ${n.home ? "at home" : "away at " + n.ground} on ${fmt(n.date, true)}.`);
    return { slug: `r${r.round}-${k}`, date: r.date, tag: `Round ${r.round}`, title, body, auto: true,
             photo: `img/photos/${(k === "women" ? ["women-rain-kick", "women-ruck", "women-tackle", "women-kick-close", "women-contest"] : ["men-kick-close", "pack-mark", "men-kick-3", "men-kick-2", "men-mark"])[(r.round - 1) % 5]}.jpg` };
  }
  const reports = () => S.rounds.filter(played).flatMap(r => ["men", "women"].filter(k => r[k]).map(k => report(r, k))).reverse();
  const allNews = () => view === "game" ? [...reports(), ...C.news] : C.news;

  /* ---------- calendar ---------- */
  function times(g) {
    const m = g.time.match(/(\d+):(\d+)(am|pm)/);
    const h = (+m[1] % 12) + (m[3] === "pm" ? 12 : 0), d = g.date.replace(/-/g, "");
    return [`${d}T${pad(h)}${m[2]}00`, `${d}T${pad(h + 2)}${m[2]}00`];
  }
  const gameTitle = g => `Roosters ${G[g.grade].label} v ${g.opp}`;
  const gcal = g => { const [s, e] = times(g);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(gameTitle(g))}&dates=${s}/${e}&ctz=Australia/Sydney&location=${encodeURIComponent(g.ground)}`; };

  /* ---------- shared pieces ---------- */
  const draftNote = t => `<p style="margin:0 0 22px"><span class="sample">Draft</span> <span style="font-size:14px;margin-left:6px">${t}</span></p>`;
  const sampleNote = t => `<p style="margin:0 0 22px"><span class="sample">Sample</span> <span style="font-size:14px;margin-left:6px">${t}</span></p>`;
  const sourceNote = () => LIVE
    ? `<p style="margin:0 0 22px"><span class="tag red">PlayHQ</span> <span style="font-size:14px;margin-left:6px">Straight from PlayHQ. Last updated ${fmt(LIVE.updated.slice(0, 10))} at ${new Date(LIVE.updated).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}.</span></p>`
    : sampleNote(SAMPLE_TEXT() + " On the real site it fills itself in from PlayHQ.");
  const SAMPLE_TEXT = () => view === "game"
    ? "Made-up games, scores and players, to show how this page works in season."
    : "The 2027 draw isn't out yet. This shows how the page will look in season, with made-up games.";
  /* Every page goes inside <div class="h-page">: red at the top, then white and off-white sections with plain rows. */
  const pageTop = (title, text) => `<section class="h-top"><div class="wrap"><h1 class="din">${title}</h1>${text ? `<p>${text}</p>` : ""}</div></section>`;
  const secHead = (title, link, label, attrs = "") =>
    `<div class="h-head"><h2 class="din">${title}</h2>${link ? `<a class="h-more" href="${link}" ${attrs}>${label}</a>` : ""}</div>`;
  const newsList = items => `<div class="h-news">${items.map(n => `<a href="${n.link || "#news-" + n.slug}">
      ${n.number ? `<span class="pic num">${n.number}</span>` : n.photo ? `<span class="pic" style="background-image:url('${n.photo}')"></span>`
        : `<span class="pic crest"><img src="img/brand/Roosters-crest-transparent.png" alt=""></span>`}
      <span><b>${esc(n.title)}</b><small>${n.note || fmtYear(n.date)}</small></span></a>`).join("")}</div>`;
  const info = (k, v) => `<div class="row"><b>${k}</b><span>${v}</span></div>`;              /* goes in .h-info */
  const team = (name, text) => `<div class="row"><b>${name}</b><small>${text}</small></div>`;   /* goes in .h-teamlist */
  const mapLink = () => `<a href="${C.maps}" target="_blank" rel="noopener">Map</a>`;
  function ladderTable(k) {
    return `<table class="ladder"><thead><tr><th>#</th><th>Team</th><th>P</th><th class="hide-s">W</th><th class="hide-s">L</th><th class="hide-s">D</th>
      <th class="hide-s">F</th><th class="hide-s">A</th><th>%</th><th>Pts</th><th class="hide-s">Form</th></tr></thead><tbody>
      ${ladder(k).map((t, i) => `<tr class="${t.team === "Singleton" ? "us" : ""}"><td>${i + 1}</td><td class="team">${t.team === "Singleton" ? "Singleton Roosters" : esc(t.team)}</td>
        <td>${t.p}</td><td class="hide-s">${t.w}</td><td class="hide-s">${t.l}</td><td class="hide-s">${t.d}</td>
        <td class="hide-s">${t.f}</td><td class="hide-s">${t.a}</td><td>${t.pct.toFixed(1)}</td><td class="pts">${t.pts}</td>
        <td class="hide-s form">${form(t, k).join(" ")}</td></tr>`).join("")}
      </tbody></table>`;
  }
  const usPos = k => ladder(k).findIndex(t => t.team === "Singleton") + 1;

  function sponsorStrip() {
    const logos = [...C.sponsors.major.map(s => [s.name, s.logo]), ...C.sponsors.club, ...C.sponsors.player];
    const imgs = logos.map(([n, f]) => `<img src="img/sponsors/${f}" alt="${esc(n)}" loading="lazy">`).join("");
    return `<section class="spons-strip"><div class="caps label">Thanks to our sponsors</div><a href="#sponsors" style="display:block"><div class="marquee">${imgs}${imgs}</div></a></section>`;
  }
  /* ---------- pages ---------- */
  /* ---------- home page: kept short and plain, so people can find training, games and rego ---------- */
  const homeHero = h => `<section class="h-hero ${h.cls || ""}">
      <div class="h-photo" style="background-image:url('${h.photo}')"></div>
      <div class="wrap"><div class="h-words"><h1 class="din">${h.title}</h1><p>${h.text}</p><a class="btn paper" href="${h.link}">${h.label}</a></div></div>
      ${h.stamp || ""}</section>`;
  function homePhotos() {
    const ph = [["women-rain-kick", "A Roosterettes player kicking in the rain"], ["pack-mark", "Players going up for a mark in front of goal"],
      ["women-ruck", "Two players contesting a ruck tap"], ["men-kick-2", "A senior men's player kicking"],
      ["women-chaired", "The Roosterettes carrying a teammate off the ground"], ["men-mark", "A senior men's player reaching for a mark"]];
    return `<section class="h-sec"><div class="wrap">
      ${secHead("Photos")}
      <div class="h-photos" tabindex="0" role="group" aria-label="Photos, swipe sideways for more">${ph.map(([f, alt]) => `<img src="img/photos/${f}.jpg" alt="${alt}" loading="lazy">`).join("")}</div>
      <p class="h-social">More on <a href="${C.facebook}" target="_blank" rel="noopener">Facebook</a> and <a href="${C.instagram}" target="_blank" rel="noopener">Instagram</a></p>
    </div></section>`;
  }

  function homeNow() {
    const t = today();
    const row = (day, title, when, text, link, label) => `<div class="row"><span class="day">${day}</span>
      <div><h3>${esc(title)}</h3><p><strong>${esc(when)}</strong></p><p>${esc(text)}</p></div><a class="h-more" href="${link}" aria-label="${esc(label + ", " + title)}">${label}</a></div>`;
    const daysTo = d => Math.round((D(d) - D(t)) / 864e5);
    const events = C.upcoming.filter(e => e.date >= t).map(e => {
      const n = daysTo(e.date), d = D(e.date);
      return { n, html: row(`${d.getDate()} ${MON[d.getMonth()]}`, e.title, `${n === 0 ? "Today" : n === 1 ? "Tomorrow" : DAYL[d.getDay()]}, ${e.time}, ${e.where}`, e.text, e.link, e.label) };
    });
    const training = row("Tue, Thu", "Preseason training", "5:45 for 6pm, Rose Point Oval", "Men and women train at the same time.", "#join", "How to join");
    /* anything in the next fortnight goes above training */
    const list = [...events.filter(e => e.n <= 14).map(e => e.html), training, ...events.filter(e => e.n > 14).map(e => e.html)];
    return `<div class="h-page">
    ${homeHero({ photo: "img/photos/women-kick-close.jpg", title: "The good old<br>Red and Whites", text: "Preseason is on now, Tuesdays and Thursdays at Rose Point Oval.",
      link: "#join", label: "Come to training", stamp: `<div class="roundel h-stamp">New<br>players<br>welcome</div>` })}

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("What's on")}
      <div class="h-list">${list.join("")}</div>
    </div></section>

    <section class="h-sec"><div class="wrap">
      ${secHead("News", "#news", "All news")}
      ${newsList(C.news.slice(0, 3))}
    </div></section>

    <section class="h-sec h-white"><div class="wrap h-play">
      <img src="img/photos/men-chaired.jpg" alt="A senior men's player carried off by two teammates" loading="lazy">
      <div>${secHead("Play with us")}
      <div class="h-teams">${C.programs.map(p => `<a href="${p.link.replace("#/", "#")}"><b>${p.title}</b><small>${p.sub}</small></a>`).join("")}</div></div>
    </div></section>
    ${homePhotos()}</div>`;
  }

  function homeGame() {
    const nr = nextRound(), lr = lastRound();
    const days = {};
    GAMES.filter(x => x.round === nr.round).sort(inOrder).forEach(g => (days[g.date] = days[g.date] || []).push(g));
    const ms = S.players.find(p => p.milestone);
    const news = reports().slice(0, 2);
    if (ms && !LIVE) news.unshift({ title: `${ms.name} plays game ${ms.milestone} on Saturday`, note: "Get there early for the guard of honour", number: ms.milestone, link: `#player-${slug(ms.name)}` });
    const grades = ["women", "men"];
    return `<div class="h-page">
    ${homeHero({ cls: "game", photo: "img/photos/men-ruck.jpg", title: "Game day", text: `Round ${nr.round} v ${esc(nr.opp)}, ${fmt(nr.date, true)} at ${esc(nr.home ? C.ground : nr.ground)}. Canteen and bar open from 11am.`,
      link: "#fixtures", label: "Full fixture" })}

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("This weekend")}
      ${sourceNote()}
      <div class="h-days">${Object.entries(days).map(([d, gs]) => {
        const one = gs.every(g => g.ground === gs[0].ground);   /* name the ground once if they're all at the same one */
        return `<div><h3>${fmt(d, true)}${one ? `, ${esc(gs[0].ground)}` : ""}</h3><div class="h-games">
        ${gs.map(g => `<div class="row"><span class="day">${(g.time || "Time to come").replace(":00", "")}</span><div><b>${G[g.grade].label}</b><small>v ${esc(g.opp)}${one ? "" : `, ${esc(g.ground)}`}</small></div></div>`).join("")}</div></div>`; }).join("")}</div>
    </div></section>

    <section class="h-sec"><div class="wrap h-two">
      ${lr ? `<div>${secHead(`Round ${lr.round} results`, "#fixtures", "All results")}
        <div class="h-scores">${grades.filter(k => lr[k]).map(k => { const ut = total(lr[k].us), tt = total(lr[k].them);
          return `<div class="row"><div><b>${G[k].label}</b><small>Roosters ${lr[k].us}, ${esc(fxFor(lr, k).opp)} ${lr[k].them}</small></div><div><b class="sc">${ut} to ${tt}</b><small>${result({ ut, tt }).text}</small></div></div>`; }).join("")}</div></div>` : ""}
      <div>${secHead("Ladder", "#ladder", "Full ladders")}
        <div class="h-scores">${grades.filter(k => usPos(k)).map(k => { const us = ladder(k)[usPos(k) - 1];
          return `<div class="row"><div><b>${G[k].label}</b><small>${S.comp[k]}</small></div><div><b class="sc">${ord(usPos(k))}</b><small>${us.pts} points</small></div></div>`; }).join("")}</div></div>
    </div></section>

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("News", "#news", "All news")}
      ${newsList(news)}
    </div></section>
    ${homePhotos()}</div>`;
  }

  let fxGrade = "all";
  function fixtures() {
    const nr = nextRound();
    const list = GAMES.filter(g => fxGrade === "all" || g.grade === fxGrade);
    const off = g => /CANCELLED|ABANDONED/.test(g.status || "");
    const done = g => g.res || g.played || g.date < today();
    const rounds = {};
    list.filter(g => !done(g)).sort(inOrder).forEach(g => (rounds[g.round] = rounds[g.round] || []).push(g));
    /* junior scores aren't shown, so their past games drop off */
    const past = list.filter(g => done(g) && !g.junior).reverse();
    const chip = (k, l) => `<button class="${fxGrade === k ? "on" : ""}" data-fx="${k}">${l}</button>`;
    const offText = g => `<small>${/ABANDONED/.test(g.status) ? "Abandoned" : "Cancelled"}</small>`;
    return `<div class="h-page">
    ${pageTop("Fixtures and results", "Tap Add to save a game to your calendar.")}

    <section class="h-sec h-white"><div class="wrap">
      ${sourceNote()}
      <div class="chips">${chip("all", "All teams")}${Object.entries(G).map(([k, g]) => chip(k, g.label)).join("")}</div>
      ${secHead("Coming up")}
      ${Object.entries(rounds).map(([rn, gs]) => `<div class="h-round"><h3>Round ${rn}${+rn === nr.round && view === "game" ? ", this weekend" : ""}</h3>
        ${gs.map(g => `<div class="row"><span class="day">${fmt(g.date)}<small>${g.time || "Time to come"}</small></span>
          <div><b>${G[g.grade].label}</b><small>v ${esc(g.opp)}, ${esc(place(g))}</small></div>
          ${off(g) ? offText(g) : g.time ? `<a class="h-more" href="${gcal(g)}" target="_blank" rel="noopener" aria-label="Add ${esc(G[g.grade].label)} v ${esc(g.opp)} to your calendar">Add</a>` : ""}</div>`).join("")}</div>`).join("") || "<p>No games coming up.</p>"}
    </div></section>

    ${past.length ? `<section class="h-sec"><div class="wrap">
      ${secHead("Results")}
      <div class="h-scores">${past.map(g => `<div class="row"><div><b>${G[g.grade].label} v ${esc(g.opp)}</b><small>Round ${g.round}, ${fmt(g.date)}, ${esc(place(g))}</small></div>
        <div>${g.res ? `<b class="sc">${g.res.ut} to ${g.res.tt}</b><small>${result(g.res).text}</small>` : off(g) ? offText(g) : "<small>Score to come</small>"}</div></div>`).join("")}</div>
    </div></section>` : ""}

    <section class="h-sec h-white"><div class="wrap">
      <p>Junior scores aren't shown. The official draws are on PlayHQ for <a href="${C.playhq.seniors}" target="_blank" rel="noopener">seniors</a> and <a href="${C.playhq.juniors}" target="_blank" rel="noopener">juniors</a>.</p>
    </div></section></div>`;
  }

  let ladTab = "men";
  function ladderPage() {
    const kick = goalKickers(ladTab).slice(0, 5);
    const chip = (k, l) => `<button class="${ladTab === k ? "on" : ""}" data-lad="${k}">${l}</button>`;
    return `<div class="h-page">
    ${pageTop("Ladder")}
    <section class="h-sec h-white"><div class="wrap">
      ${sourceNote()}
      <div class="chips">${chip("men", "Men's Plate")}${chip("women", "Women's Plate")}</div>
      ${ladderTable(ladTab)}
    </div></section>
    ${kick.length ? `<section class="h-sec"><div class="wrap">
      ${secHead("Leading goal kickers")}
      <div class="h-scores">${kick.map(([n, v]) => `<div class="row">${S.players.some(p => p.name === n) ? `<a href="#player-${slug(n)}"><b>${esc(n)}</b></a>` : `<b>${esc(n)}</b>`}<b class="sc">${v}</b></div>`).join("")}</div>
    </div></section>` : ""}</div>`;
  }

  function players() {
    const squad = k => `<div class="h-teams h-squad">${S.players.filter(p => p.grade === k).map(p => `<a href="#player-${slug(p.name)}"><span class="no">${p.no}</span>
      <span><b>${esc(p.name)}</b><small>${esc(p.pos)}, ${p.games} games${p.milestone && view === "game" ? `. Plays game ${p.milestone} this week` : ""}</small></span></a>`).join("")}</div>`;
    return `<div class="h-page">
    ${pageTop("Players")}
    <section class="h-sec h-white"><div class="wrap">
      ${sampleNote("These players are made up. Real ones would have a photo, added once they've said yes.")}
      <div class="h-two"><div>${secHead("Senior Men")}${squad("men")}</div><div>${secHead("Roosterettes")}${squad("women")}</div></div>
      <p class="h-after">Junior players don't get profile pages.</p>
    </div></section></div>`;
  }
  const sponsorMsg = p => `href="#contact-player-sponsorship" data-msg="${esc(`I'd like to sponsor ${p.name} for the 2027 season.`)}"`;
  function player(id) {
    const p = S.players.find(x => slug(x.name) === id);
    if (!p) return notFound();
    const s = playerSeason(p), logo = p.sponsor && sponsorLogo(p.sponsor), first = esc(p.name.split(" ")[0]);
    const stat = (n, l) => `<div><b>${n}</b><small>${l}</small></div>`;
    return `<div class="h-page">
    <section class="h-sec h-white"><div class="wrap"><div class="h-article">
      <a class="h-more" href="#players">All players</a>
      <h1 class="din">${esc(p.name)}</h1>
      <small>${p.grade === "women" ? "Roosterettes" : "Senior Men"}, ${esc(p.pos.toLowerCase())}, number ${p.no}</small>
      <div class="h-stats">${stat(p.games, "club games")}${stat(s.games, "games in 2027")}${stat(s.goals, "goals in 2027")}</div>
      ${sampleNote("A made-up player, to show the layout.")}
      <div class="h-teamlist">${p.facts.map(f => { const i = f.indexOf(":"); return i > 0 ? team(esc(f.slice(0, i)), esc(f.slice(i + 1).trim())) : team(esc(f), ""); }).join("")}
        ${p.sponsor ? `<div class="row h-sponsor"><b>Sponsored by</b><small>${esc(p.sponsor)}</small>${logo ? `<img src="${logo}" alt="">` : ""}</div>`
          : `<div class="row h-sponsor"><b>${first} doesn't have a sponsor yet</b><a class="h-more" ${sponsorMsg(p)}>Sponsor ${first}</a></div>`}</div>
    </div></div></section>
    <section class="h-sec"><div class="wrap"><div class="h-article">
      ${secHead("2027 games")}
      <div class="h-scores">${[...s.log].reverse().map(x => { const bits = [x.goals ? `${x.goals} goal${x.goals > 1 ? "s" : ""}` : "", x.best ? "player of the match" : ""].filter(Boolean).join(", ");
        return `<div class="row"><div><b>Round ${x.r.round} v ${esc(x.r.opp)}</b>${bits ? `<small>${bits[0].toUpperCase() + bits.slice(1)}</small>` : ""}</div><div>${x.res.text}</div></div>`; }).join("")}</div>
    </div></div></section></div>`;
  }

  const newsItems = items => newsList(items.map(n => ({ ...n, note: `${esc(n.tag)}, ${fmtYear(n.date)}` })));
  const newestFirst = () => [...allNews()].sort((a, b) => b.date.localeCompare(a.date));
  function newsPage() {
    return `<div class="h-page">${pageTop("News")}
    <section class="h-sec h-white"><div class="wrap">${newsItems(newestFirst())}</div></section></div>`;
  }
  function article(id) {
    const n = [...reports(), ...C.news].find(x => x.slug === id);
    if (!n) return notFound();
    const more = newestFirst().filter(x => x.slug !== id).slice(0, 3);
    /* Match reports get no photo here. They name players, and the photo may be of someone else. */
    return `<div class="h-page">
    <section class="h-sec h-white"><div class="wrap"><article class="h-article">
      <a class="h-more" href="#news">All news</a>
      <h1 class="din">${esc(n.title)}</h1>
      <small>${esc(n.tag)}, ${fmtYear(n.date)}</small>
      ${n.photo && !n.auto ? `<img src="${n.photo}" alt="${esc(n.alt)}">` : ""}
      ${n.body.map(p => `<p>${esc(p)}</p>`).join("")}
      ${n.auto ? `<p class="h-note">${LIVE ? "The website wrote this report from the PlayHQ score." : `<span class="sample">Sample</span> The website writes these from the score, goal kickers and player of the match.`}</p>` : ""}
      <p><a href="#contact">Contact the club</a></p>
    </article></div></section>
    <section class="h-sec"><div class="wrap">
      ${secHead("More news")}
      ${newsItems(more)}
    </div></section></div>`;
  }

  function juniors() {
    const program = (ages, name, text, link) => `<div class="row"><span class="day">${ages}</span>
      <div><h3>${name}</h3><p>${text}</p></div><a class="btn red" href="${link}" target="_blank" rel="noopener" aria-label="Register for ${name} on PlayHQ">Register</a></div>`;
    return `<div class="h-page">
    ${pageTop("Footy for every kid", "Auskick and Superkick on Thursday afternoons, and junior teams on Sundays.")}

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Auskick and Superkick")}
      <div class="h-list">
        ${program("Ages 5 to 6", "Auskick", "For kids who are new to footy. They learn to kick and handball through games, and there's no tackling.", C.playhq.auskick)}
        ${program("Ages 7 to 12", "Superkick", "New this year. It's tackle-free with small teams, so every kid gets plenty of the ball.", C.playhq.superkick)}
      </div>
      <div class="h-info">
        ${info("When", "Thursdays 5 to 6pm, 29 April to 19 August")}
        ${info("Where", `Rose Point Oval, Ryan Avenue. ${mapLink()}`)}
        ${info("Cost", "$100 for 15 sessions. You can use an Active and Creative Kids voucher.")}
        ${info("Ages", "As at 31 December 2027")}
        ${info("Bring", "A hat and a water bottle. No boots needed.")}
        ${info("Parents", "Please stay for the session, and join in if you can.")}
        ${info("Girls", "There'll be an all-girls group if we get the numbers.")}
      </div>
    </div></section>

    <section class="h-sec"><div class="wrap h-play with-photo">
      <img src="img/photos/junior-girls.jpg" alt="A coach talking to a junior girls team" loading="lazy">
      <div>${secHead("Junior teams", "#fixtures", "Fixtures", 'data-fxset="u12"')}
        <div class="h-teamlist">
          ${team("Under 10s and Under 12s", "Training Tuesdays and Thursdays at 5pm, games on Sundays")}
          ${team("Under 13 Girls", "New in 2027, games on Sundays")}
        </div>
        <p class="h-after">Rego opens soon. <a href="#contact-juniors">Send us a message</a> to get on the list.</p>
      </div>
    </div></section>

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Questions parents ask")}
      ${draftNote("For the junior committee to check.")}
      <div class="faq">${C.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</div>
      <p class="h-after">Something else? <a href="#contact-juniors">Send us a message</a>.</p>
    </div></section></div>`;
  }

  function club() {
    return `<div class="h-page">
    ${pageTop("Our club", "Founded in 1982.")}

    <section class="h-sec h-white"><div class="wrap h-play with-photo from-top">
      <img src="img/photos/team-men.jpg" alt="The senior men's team">
      <div class="h-text">${secHead("History")}${C.history.map(p => `<p>${esc(p)}</p>`).join("")}</div>
    </div></section>

    <section class="h-sec"><div class="wrap h-two">
      <div>${secHead("2027 committee")}<div class="h-info half">${C.committee.map(([r, n]) => info(r, n)).join("")}</div></div>
      <div>${secHead("Senior coaches")}<div class="h-info half">${C.coaches.map(([r, n]) => info(r, n)).join("")}</div>
        <p class="h-after">The committee meets on the second Monday of the month. Want to help out? <a href="#contact-volunteering">Send us a message</a>.</p></div>
    </div></section>

    <section class="h-sec h-white"><div class="wrap h-two">
      <div>${secHead("What we're about")}
        ${draftNote("Wording for the committee to agree on.")}
        <p>${esc(C.ethos.intro)}</p>
        <div class="h-teamlist h-after">${C.ethos.points.map(([h, t]) => team(esc(h), esc(t))).join("")}</div></div>
      <div>${secHead("Club song")}<p class="h-song">${C.song.map(esc).join("<br>")}</p></div>
    </div></section>

    <section class="h-sec"><div class="wrap">
      ${secHead("More about the club")}
      <div class="h-teams">
        <a href="#honours"><b>Honour boards</b><small>Premierships and life members</small></a>
        <a href="#conduct"><b>Code of conduct</b></a>
        <a href="#shop"><b>Club merch</b></a>
        <a href="https://www.singletonroosters.com.au/?page_id=1425" target="_blank" rel="noopener"><b>Constitution</b><small>On the current club website</small></a>
      </div>
    </div></section></div>`;
  }

  function sponsors() {
    const logo = (n, f) => `<div><img src="img/sponsors/${f}" alt="" loading="lazy"><small>${esc(n)}</small></div>`;
    return `<div class="h-page">
    ${pageTop("Our sponsors")}
    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Major sponsors")}
      <div class="h-logos major">${C.sponsors.major.map(s => logo(s.name, s.logo)).join("")}</div>
      ${secHead("Club sponsors")}
      <div class="h-logos">${C.sponsors.club.map(([n, f]) => logo(n, f)).join("")}</div>
      ${secHead("Player sponsors", "#sponsor-a-player", "Sponsor a player")}
      <div class="h-logos">${C.sponsors.player.map(([n, f]) => logo(n, f)).join("")}</div>
    </div></section>
    <section class="h-sec"><div class="wrap h-text">
      ${secHead("Sponsor the Roosters")}
      <p>Your logo goes on every page of the website and on our game day posts. Get in touch and we'll send you the options.</p>
      <p class="h-after"><a class="btn red" href="#contact-sponsorship">Send us a message</a></p>
    </div></section></div>`;
  }

  function join() {
    return `<div class="h-page">
    ${pageTop("Come and play", "You don't need to have played before.")}

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Senior teams")}
      <div class="h-teamlist">
        ${team("Senior Men", "Coached by Sam Howard")}
        ${team("Roosterettes", "Our women's team, coached by Mal Draper with Andy and Cat")}
      </div>
      <div class="h-info">
        ${info("Training", `Tuesdays and Thursdays, 5:45 for 6pm. ${view === "game" ? "New players welcome, just come down." : "Preseason is on now, so just come down."}`)}
        ${info("Where", `Rose Point Oval, Ryan Avenue. ${mapLink()}`)}
        ${info("Games", "Saturdays. At home, the women start at 12pm and the men at 2pm.")}
        ${info("Rego", "Opens on PlayHQ soon")}
        ${info("Fees", "We'll post the 2027 fees when rego opens. In 2026 it was $250.")}
      </div>
      <p class="h-after"><a class="btn red" href="#contact-playing">Get in touch</a></p>
    </div></section>

    <section class="h-sec"><div class="wrap">
      ${secHead("Kids")}
      <div class="h-teams">
        <a href="#juniors"><b>Auskick and Superkick</b><small>Thursdays, ages 5 to 12. Rego is open.</small></a>
        <a href="#juniors"><b>Junior teams</b><small>Sundays, Under 10s, Under 12s and Under 13 Girls. Rego opens soon.</small></a>
      </div>
    </div></section>

    <section class="h-sec h-white"><div class="wrap h-play with-photo">
      <img src="img/photos/women-chaired.jpg" alt="The Roosterettes carrying a teammate off the ground" loading="lazy">
      <div>${secHead("Not a player?")}
        <p>We need volunteers on game day for the canteen, goal umpiring, timekeeping and running water.</p>
        <p class="h-after"><a class="btn red" href="#contact-volunteering">Put your hand up</a></p>
      </div>
    </div></section></div>`;
  }

  const TOPICS = [
    ["playing", "Playing for the Roosters"],
    ["juniors", "Juniors, Auskick or Superkick"],
    ["sponsorship", "Sponsoring the club"],
    ["player-sponsorship", "Sponsoring a player"],
    ["merch", "Buying club gear"],
    ["volunteering", "Volunteering"],
    ["general", "Something else"],
  ];
  let prefill = { topic: "", text: "" };   /* set by links with data-msg, so the form opens with a message ready */
  function contact(topic) {
    if (!TOPICS.some(([k]) => k === topic)) topic = "general";
    const msg = prefill.topic === topic ? prefill.text : "";
    return `<div class="h-page">
    ${pageTop("Contact us")}
    <section class="h-sec h-white"><div class="wrap contact-grid">
      <form class="contact-form" novalidate>
        <label>Your name<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label><span>Phone <i>(optional)</i></span><input name="phone" type="tel" autocomplete="tel"></label>
        <label>What's it about?<select name="topic">${TOPICS.map(([k, t]) => `<option value="${k}"${k === topic ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Message<textarea name="message" rows="5" required>${esc(msg)}</textarea></label>
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-msg" role="status" hidden></p>
        <button class="btn red" type="submit">Send message</button>
      </form>
      <div class="h-info">
        ${info("Email", `<a href="mailto:${C.email}">${C.email}</a>`)}
        ${info("Phone", `<a href="tel:${C.phone.replace(/\s/g, "")}">${C.phone}</a><small>Club secretary</small>`)}
        ${info("Ground", `Rose Point Oval, Ryan Avenue. ${mapLink()}`)}
        ${info("Post", C.postal)}
      </div>
    </div></section></div>`;
  }

  async function sendContact(form) {
    const msg = form.querySelector(".form-msg"), btn = form.querySelector("button");
    const show = (text, bad) => { msg.hidden = false; msg.textContent = text; msg.classList.toggle("bad", !!bad); };
    const f = Object.fromEntries(new FormData(form));
    if (!f.name.trim() || !f.message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
      return show("Please fill in your name, a working email address and your message.", true);
    if (f.botcheck) return;
    const topic = TOPICS.find(([k]) => k === f.topic)[1];
    if (!C.contactFormKey) {
      form.reset();
      return show(`Thanks ${f.name.trim()}. This is the mock-up, so nothing was sent. On the real site this message goes to ${C.email} with "${topic}" in the subject line.`);
    }
    btn.disabled = true; btn.textContent = "Sending...";
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: C.contactFormKey, subject: `Website: ${topic}`, from_name: "Roosters website",
          name: f.name, email: f.email, replyto: f.email, phone: f.phone, topic, message: f.message, botcheck: "" })
      });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      form.reset(); show(`Thanks ${f.name.trim()}, your message is on its way. We'll get back to you soon.`);
    } catch (err) {
      show(`Sorry, that didn't send. Please email us at ${C.email} instead.`, true);
    }
    btn.disabled = false; btn.textContent = "Send message";
  }

  function sponsorPlayer() {
    const PS = C.playerSponsorship;
    return `<div class="h-page">
    ${pageTop("Sponsor a player", "A business or a family can sponsor one player for the season.")}

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("What you get")}
      ${draftNote("The price and what's included are for the committee to decide.")}
      <div class="h-teamlist">${PS.includes.map(([h, t]) => team(esc(h), esc(t))).join("")}${team("Price", PS.price ? `${esc(PS.price)} for the season` : "To come")}</div>
      <p class="h-after"><a class="btn red" href="#contact-player-sponsorship">Send us a message</a></p>
    </div></section>

    <section class="h-sec"><div class="wrap">
      ${secHead("How it works")}
      <ol class="h-steps">${PS.steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
    </div></section>

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Players without a sponsor")}
      ${sampleNote("Made-up players. The real list would update itself as players are sponsored.")}
      <div class="h-scores">${S.players.filter(p => !p.sponsor).map(p => `<div class="row"><div><a href="#player-${slug(p.name)}"><b>${esc(p.name)}</b></a><small>${p.grade === "women" ? "Roosterettes" : "Senior Men"}, ${esc(p.pos.toLowerCase())}</small></div>
        <a class="h-more" ${sponsorMsg(p)} aria-label="Sponsor ${esc(p.name)}">Sponsor</a></div>`).join("")}</div>
    </div></section></div>`;
  }

  function shop() {
    const SH = C.shop;
    const buy = it => SH.url ? `<a class="h-more" href="${SH.url}" target="_blank" rel="noopener" aria-label="Buy ${esc(it.name)}">Buy</a>`
      : `<a class="h-more" href="#contact-merch" data-msg="${esc(`I'd like to order: ${it.name}. Size: `)}" aria-label="Order ${esc(it.name)}">Order</a>`;
    return `<div class="h-page">
    ${pageTop("Club merch")}
    <section class="h-sec h-white"><div class="wrap">
      ${sampleNote("Made-up items and prices, to show the layout. Real gear would have photos.")}
      <div class="h-scores h-shop">${SH.items.map(it => `<div class="row"><div><b>${esc(it.name)}</b><small>${esc(it.sizes)}</small></div><b class="sc">${esc(it.price)}</b>${buy(it)}</div>`).join("")}</div>
    </div></section>
    <section class="h-sec"><div class="wrap">
      ${secHead("How it works")}
      ${draftNote("For the committee to decide.")}
      <div class="h-info">${SH.how.map(([k, v]) => info(esc(k), esc(v))).join("")}</div>
    </div></section></div>`;
  }

  function honours() {
    const P = C.premierships;
    return `<div class="h-page">
    ${pageTop("Honour boards")}
    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Premierships")}
      <div class="h-info">
        ${info("Men", P.men.join(", "))}
        ${info("Women", P.women.join(", "))}
      </div>
      <h3 class="h-sub">Juniors</h3>
      <div class="h-info">${P.juniors.map(j => info(j.slice(0, 4), esc(j.slice(5)))).join("")}</div>
    </div></section>

    <section class="h-sec"><div class="wrap">
      ${secHead("Life members")}
      <ul class="plain-list">${C.lifeMembers.map(([n, d]) => `<li>${n}${d ? " <small>(dec.)</small>" : ""}</li>`).join("")}</ul>
    </div></section>

    <section class="h-sec h-white"><div class="wrap">
      ${secHead("Still to come")}
      <ul class="h-bullets">${C.honours.toCome.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="h-after">We're putting these together from old presentation night records. If you've got programs, photos or a good memory, <a href="#contact">send us a message</a>.</p>
    </div></section></div>`;
  }

  function conduct() {
    return `<div class="h-page">
    ${pageTop("Code of conduct")}
    <section class="h-sec h-white"><div class="wrap">
      ${draftNote("For the committee to approve before this goes live.")}
      <div class="h-three">${C.conduct.map(([who, rules]) => `<div>${secHead(esc(who))}<ul class="h-bullets">${rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>`).join("")}</div>
    </div></section>
    <section class="h-sec"><div class="wrap h-text">
      <p>As an AFL club we also follow AFL NSW/ACT's codes of conduct and its rules on member protection and child safety.</p>
      <p>If something's not right, talk to any committee member or <a href="#contact">send us a message</a>. It stays confidential.</p>
    </div></section></div>`;
  }

  const notFound = () => `<div class="h-page">${pageTop("Page not found")}<section class="h-sec h-white"><div class="wrap"><p><a href="#home">Back to the home page</a></p></div></section></div>`;

  /* ---------- router ---------- */
  const routes = {
    "": () => view === "game" ? homeGame() : homeNow(),
    fixtures, ladder: ladderPage, players, news: newsPage, juniors, club, sponsors, join, honours, conduct,
    "sponsor-a-player": sponsorPlayer, shop
  };
  function render() {
    let page = location.hash.replace(/^#/, "");
    if (page === "home") page = "";
    let html;
    if (page.startsWith("player-")) { html = player(page.slice(7)); page = "players"; }
    else if (page.startsWith("news-")) { html = article(page.slice(5)); page = "news"; }
    else if (page === "contact" || page.startsWith("contact-")) { html = contact(page.slice(8)); page = "contact"; }
    else html = (routes[page] || notFound)();
    if (page === "honours" || page === "conduct" || page === "shop") page = "club";
    if (page === "sponsor-a-player") page = "sponsors";
    app.innerHTML = `<div class="fade-in">${html}</div>` + (location.hash === "#sponsors" ? "" : sponsorStrip());
    document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + page && page !== ""));
    document.querySelectorAll(".demo [data-view]").forEach(b => b.classList.toggle("on", b.dataset.view === view));
    document.querySelector(".nav").classList.remove("open");
  }
  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

  document.addEventListener("submit", e => {
    if (e.target.matches(".contact-form")) { e.preventDefault(); sendContact(e.target); }
  });

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-view],[data-fx],[data-lad],[data-fxset],[data-msg],.burger");
    if (!t) return;
    if (t.matches(".burger")) { document.querySelector(".nav").classList.toggle("open"); return; }
    if (t.dataset.view) { view = t.dataset.view; try { localStorage.setItem("roosters-view", view); } catch (err) {} render(); window.scrollTo(0, 0); return; }
    if (t.dataset.fxset) { fxGrade = t.dataset.fxset; return; }
    if (t.dataset.msg) { const h = (t.getAttribute("href") || "").replace(/^#contact-?/, "");
      prefill = { topic: h, text: t.dataset.msg }; if (location.hash === t.getAttribute("href")) render(); return; }
    if (t.dataset.fx) { fxGrade = t.dataset.fx; render(); return; }
    if (t.dataset.lad) { ladTab = t.dataset.lad; render(); return; }
  });

  render();
})();
