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
    if (m >= 40) title = `${team} too good for ${r.opp}`;
    else if (m >= 13) title = `${team} get the points against ${r.opp}`;
    else if (m > 0) title = `${team} hold on against ${r.opp}`;
    else if (m === 0) title = `Honours even with ${r.opp}`;
    else if (m > -13) title = `${team} go down narrowly to ${r.opp}`;
    else title = `${r.opp} too strong for the ${team}`;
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
             img: `img/photos/${(k === "women" ? ["women-rain-kick", "women-ruck", "women-tackle", "women-kick-close", "women-contest"] : ["men-kick-close", "pack-mark", "men-kick-3", "men-kick-2", "men-mark"])[(r.round - 1) % 5]}.jpg`, wide: true };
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
  const pageHead = (title, text, cls = "", extra = "") =>
    `<section class="ph ${cls}"><div class="lines"></div><div class="wrap"><h1 class="din">${title}</h1>${text ? `<p>${text}</p>` : ""}${extra}</div>
     <img class="ball" src="img/brand/ball.svg" alt=""></section>`;

  function newsCard(n, wide) {
    return `<a class="card news-card" href="#news-${n.slug}">
      <div class="img ${wide || n.wide ? "wide" : ""}" style="background-image:url('${n.img}')"></div>
      <div class="body"><div class="row"><span class="tag ${n.auto ? "" : "red"}">${esc(n.tag)}</span><span class="date">${fmtYear(n.date)}</span></div>
      <h3>${esc(n.title)}</h3></div></a>`;
  }
  function scoreCard(r, k, dark) {
    const res = r[k], ut = total(res.us), tt = total(res.them), x = result({ ut, tt });
    return `<div class="card score-card">
      <div class="stamp"><span class="tag ${x.wl === "W" ? "red" : ""}">${x.text}</span></div>
      <div class="top-row"><span class="caps red-text">${G[k].label}</span></div>
      <div class="sb-row us"><span class="team">Roosters</span><span class="gb">${res.us}</span><span class="tot">${ut}</span></div>
      <div class="sb-row"><span class="team">${esc(fxFor(r, k).opp)}</span><span class="gb">${res.them}</span><span class="tot">${tt}</span></div>
      ${res.best || res.goals ? `<div class="extra">${res.best ? `<b>Player of the match:</b> ${esc(res.best)}<br>` : ""}${res.goals ? `<b>Goals:</b> ${esc(res.goals)}` : ""}</div>` : ""}
      <div style="margin-top:14px"><a class="caps" style="font-size:12px;text-decoration:none;border-bottom:3px solid var(--red)" href="#news-r${r.round}-${k}">Match report</a></div>
    </div>`;
  }
  function ladderTable(k, rows = null) {
    const L = ladder(k), show = rows ? L.slice(0, rows) : L;
    return `<table class="ladder"><thead><tr><th>#</th><th>Team</th><th>P</th><th class="hide-s">W</th><th class="hide-s">L</th><th class="hide-s">D</th>
      ${rows ? "" : `<th class="hide-s">F</th><th class="hide-s">A</th>`}<th>%</th><th>Pts</th>${rows ? "" : `<th class="hide-s">Form</th>`}</tr></thead><tbody>
      ${show.map((t, i) => `<tr class="${t.team === "Singleton" ? "us" : ""}"><td>${i + 1}</td><td class="team">${t.team === "Singleton" ? "Singleton Roosters" : esc(t.team)}</td>
        <td>${t.p}</td><td class="hide-s">${t.w}</td><td class="hide-s">${t.l}</td><td class="hide-s">${t.d}</td>
        ${rows ? "" : `<td class="hide-s">${t.f}</td><td class="hide-s">${t.a}</td>`}<td>${t.pct.toFixed(1)}</td><td class="pts">${t.pts}</td>
        ${rows ? "" : `<td class="hide-s"><span class="form">${form(t, k).map(f => `<i class="${f}">${f}</i>`).join("")}</span></td>`}</tr>`).join("")}
      </tbody></table>`;
  }
  function miniLadder(k) {
    return `<table class="ladder"><thead><tr><th>#</th><th>Team</th><th>W-L</th><th>Pts</th></tr></thead><tbody>
      ${ladder(k).slice(0, 5).map((t, i) => `<tr class="${t.team === "Singleton" ? "us" : ""}"><td>${i + 1}</td><td class="team">${t.team === "Singleton" ? "Roosters" : esc(t.team)}</td>
        <td>${t.w}-${t.l}${t.d ? "-" + t.d : ""}</td><td class="pts">${t.pts}</td></tr>`).join("")}</tbody></table>`;
  }
  const usPos = k => ladder(k).findIndex(t => t.team === "Singleton") + 1;

  function sponsorStrip() {
    const logos = [...C.sponsors.major.map(s => [s.name, s.logo]), ...C.sponsors.club, ...C.sponsors.player];
    const imgs = logos.map(([n, f]) => `<img src="img/sponsors/${f}" alt="${esc(n)}" loading="lazy">`).join("");
    return `<section class="spons-strip"><div class="caps label">Thanks to our sponsors</div><a href="#sponsors" style="display:block"><div class="marquee">${imgs}${imgs}</div></a></section>`;
  }
  function gallery() {
    const ph = ["women-rain-kick", "men-chaired", "women-tackle", "men-ruck", "women-chaired", "men-kick-close", "women-ruck", "pack-mark"];
    return `<section class="sec dark"><div class="wrap">
      <div class="head"><h2 class="din">Game day</h2><a class="more" href="${C.facebook}" target="_blank" rel="noopener">More photos on Facebook</a></div>
      <div class="grid g4">${ph.map((p, i) => `<div class="card photo" style="aspect-ratio:4/5;background-image:url('img/photos/${p}.jpg')"></div>`).join("")}</div>
    </div></section>`;
  }
  function insta() {
    const imgs = ["community-training", "auskick-rego", "coach-sam", "coach-mal", "which-program", "committee"];
    return `<section class="sec paper2"><div class="wrap">
      <div class="head"><div><span class="caps kicker">@singletonroostersafc</span><h2 class="din">On Instagram</h2></div>
      <a class="more" href="${C.instagram}" target="_blank" rel="noopener">Follow us</a></div>
      <div class="insta">${imgs.map(i => `<a href="${C.instagram}" target="_blank" rel="noopener" style="background-image:url('img/news/${i}.jpg')" aria-label="Instagram post"></a>`).join("")}</div>
    </div></section>`;
  }

  /* ---------- pages ---------- */
  function homeNow() {
    const t = today();
    const next = C.upcoming.find(e => e.date >= t) || C.upcoming[C.upcoming.length - 1];
    const days = Math.round((D(next.date) - D(t)) / 864e5);
    const nd = D(next.date);
    const news = C.news;
    return `
    <section class="hero"><div class="lines"></div><div class="wrap">
      <div>
        <span class="caps kicker">Singleton Roosters AFC, since 1982</span>
        <h1 class="din">The good old<br><span class="blk">Red and Whites</span></h1>
        <div class="bar">Preseason is on now</div>
        <p class="lead">Men's and women's teams on Saturdays, junior teams on Sundays, and Auskick and Superkick on Thursday afternoons. New players are always welcome.</p>
        <div class="btns"><a class="btn" href="#join">Come to training</a><a class="btn paper" href="#juniors">Auskick and Superkick</a></div>
      </div>
      <div class="art">
        <div class="print"><div class="photo" style="background-image:url('img/photos/women-rain-kick.jpg')"></div></div>
        <div class="sticker date-sticker"><div class="caps">Next up</div><div class="d">${nd.getDate()}</div><div class="m">${MON[nd.getMonth()]}</div></div>
        <div class="roundel"><div class="big" style="font-size:38px">New<br>players<br><em>welcome</em></div></div>
      </div>
    </div></section>

    <div class="wrap strip"><div class="grid g3">
      <div class="card rd">
        <span class="caps">Next up</span>
        <h3 class="din">${esc(next.title)}</h3>
        <div class="when">${fmt(next.date, true)}, ${esc(next.time)}<br>${esc(next.where)}</div>
        <div class="count">${days > 1 ? `${days}<small>days to go</small>` : days === 1 ? "Tomorrow" : "Tonight"}</div>
        <p>${esc(next.text)}</p>
        <div class="btns"><a class="btn paper" href="#news-${next.news}">Details</a></div>
      </div>
      <div class="card blk">
        <span class="caps" style="color:var(--red-on-dark)">Preseason training</span>
        <h3 class="din">Tuesdays and Thursdays</h3>
        <div class="when">5:45 for 6pm, Rose Point Oval</div>
        <p>Men and women train at the same time. New players are welcome, just come down.</p>
        <div class="btns"><a class="btn red" href="#join">How to join</a></div>
      </div>
      <div class="card">
        <span class="caps red-text">Juniors 2027</span>
        <h3 class="din">Auskick and Superkick rego is open</h3>
        <div class="when">Thursdays 5 to 6pm from 29 April. $100 for 15 sessions.</div>
        <p>You can use an Active and Creative Kids voucher.</p>
        <div class="btns"><a class="btn red" href="${C.playhq.auskick}" target="_blank" rel="noopener">Auskick, 5 to 6</a><a class="btn" href="${C.playhq.superkick}" target="_blank" rel="noopener">Superkick, 7 to 12</a></div>
      </div>
    </div></div>

    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="din">Latest news</h2><a class="more" href="#news">All news</a></div>
      <a class="card news-card news-feature" href="#news-${news[0].slug}" style="margin-bottom:22px">
        <div class="img" style="background-image:url('${news[0].img}')"></div>
        <div class="body"><div class="row"><span class="tag red">${news[0].tag}</span><span class="date">${fmtYear(news[0].date)}</span></div>
        <h3>${esc(news[0].title)}</h3><p style="color:#444">${esc(news[0].body[0])}</p><span class="caps red-text" style="font-size:12px">Read more</span></div>
      </a>
      <div class="grid g3">${news.slice(1, 4).map(n => newsCard(n)).join("")}</div>
    </div></section>

    <section class="sec paper2"><div class="wrap">
      <div class="head"><div><span class="caps kicker">Everyone's welcome</span><h2 class="din">Play with us</h2></div><a class="more" href="#join">How to join</a></div>
      <div class="grid g4">${C.programs.map(p => `<a class="card prog" href="${p.link}"><div class="photo" style="background-image:url('${p.photo}')"></div>
        <div class="body"><h3 class="din">${p.title}</h3><div class="sub">${p.sub}</div><p>${p.text}</p></div></a>`).join("")}</div>
    </div></section>
    ${merchHome()}
    ${gallery()}
    ${insta()}`;
  }

  function homeGame() {
    const nr = nextRound(), lr = lastRound();
    const g = GAMES.filter(x => x.round === nr.round);
    const sat = D(nr.date);
    const bens = S.players.find(p => p.milestone);
    const kick = { men: goalKickers("men")[0], women: goalKickers("women")[0] };
    return `
    <section class="hero"><div class="lines"></div><div class="wrap">
      <div>
        <span class="caps kicker">Round ${nr.round}, ${DAYL[sat.getDay()]} ${sat.getDate()} ${MONL[sat.getMonth()]}</span>
        <h1 class="din">Game<span class="blk"> day</span></h1>
        <div class="bar">${nr.home ? "Home" : "Away"} v ${esc(nr.opp)}</div>
        <p class="lead">${fmt(nr.date, true)} at ${esc(nr.home ? C.ground : nr.ground)}. Canteen and bar open from 11am. Juniors play on Sunday.</p>
        <div class="btns"><a class="btn" href="#fixtures">Full fixture</a></div>
      </div>
      <div class="art" style="min-height:0;height:auto">
        <div class="gd-games">${g.map(x => `<div class="gd-game"><span class="g">${G[x.grade].label}</span><span class="t">${x.time.replace(":00", "")}</span>
          <span class="meta">${fmt(x.date)}, v ${esc(x.opp)}${x.home ? ' <span class="tag red">Home</span>' : ""}<a href="${gcal(x)}" target="_blank" rel="noopener">Add</a></span></div>`).join("")}</div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:70px"><div class="wrap">
      <div class="head"><div><span class="caps kicker">Saturday ${D(lr.date).getDate()} ${MONL[D(lr.date).getMonth()]}</span><h2 class="din">Round ${lr.round} results</h2></div><a class="more" href="#fixtures">All results</a></div>
      ${sourceNote()}
      <div class="grid g2" style="gap:30px">${["women", "men"].filter(k => lr[k]).map(k => scoreCard(lr, k)).join("")}</div>
    </div></section>

    <section class="sec dark"><div class="lines"></div><div class="wrap">
      <div class="head"><h2 class="din">The ladder</h2><a class="more" href="#ladder">Full ladders</a></div>
      <div class="grid g3">
        ${["women", "men"].map(k => { const L = ladder(k), us = L.find(t => t.team === "Singleton"), pos = usPos(k);
          return `<div class="card ladder-mini"><span class="caps" style="color:var(--red-on-dark)">${S.comp[k]}</span>
            <div class="pos"><span class="din">${ord(pos)}</span><span>${us.pts} points<br>${us.pct.toFixed(1)}%</span></div>${miniLadder(k)}</div>`; }).join("")}
        <div class="card ladder-mini"><span class="caps" style="color:var(--red-on-dark)">Leading goal kickers</span>
          ${["women", "men"].map(k => `<div style="margin-top:18px"><div class="caps" style="font-size:11px;color:#aaa">${G[k].label}</div>
            <div class="pos" style="margin:0"><span class="din" style="font-size:72px">${kick[k][1]}</span><span><b>${esc(kick[k][0])}</b><br>goals this year</span></div></div>`).join("")}
        </div>
      </div>
    </div></section>

    <section class="sec red"><div class="lines"></div><div class="wrap ms-grid">
      <div class="roundel" style="width:250px;height:250px;transform:rotate(-8deg)"><div class="din" style="font-size:120px;line-height:.9">${bens.milestone}</div><div class="caps" style="color:var(--red)">Games</div></div>
      <div><span class="caps kicker">Milestone this Saturday</span><h2 class="din" style="font-size:clamp(48px,7vw,96px)">${esc(bens.name)}</h2>
        <p style="font-size:18px;max-width:560px;margin:12px 0 22px">${esc(bens.name.split(" ")[0])} plays his ${bens.milestone}th game for the club against ${esc(nr.opp)} on Saturday. Come down early and help form the guard of honour.</p>
        <div class="btns"><a class="btn" href="#player-${slug(bens.name)}">${esc(bens.name.split(" ")[0])}'s profile</a></div></div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="din">Match reports and news</h2><a class="more" href="#news">All news</a></div>
      <div class="grid g3">${allNews().slice(0, 3).map(n => newsCard(n, true)).join("")}</div>
    </div></section>
    ${merchHome()}
    ${gallery()}
    ${insta()}`;
  }

  let fxGrade = "all";
  function fixtures() {
    const nr = nextRound();
    const list = GAMES.filter(g => fxGrade === "all" || g.grade === fxGrade);
    const byRound = {};
    list.forEach(g => (byRound[g.round] = byRound[g.round] || []).push(g));
    const chip = (k, l) => `<button class="${fxGrade === k ? "on" : ""}" data-fx="${k}">${l}</button>`;
    return pageHead("Fixtures and results", "Every Roosters game in one place, with scores as they come in. Tap Add on any game to put it in your calendar.", "dark") + `
    <section class="sec"><div class="wrap">
      ${sourceNote()}
      <div class="chips">${chip("all", "All teams")}${Object.entries(G).map(([k, g]) => chip(k, g.label)).join("")}</div>
      ${Object.entries(byRound).map(([rn, gs]) => `
        <div class="round-h"><span class="din">Round ${rn}</span><span class="d">${fmt(gs[0].date)}${gs.some(g => g.junior) && gs.some(g => !g.junior) ? " and " + fmt(addDays(gs[0].date, 1)) : ""}</span>
          ${+rn === nr.round ? '<span class="tag red">This weekend</span>' : ""}</div>
        ${gs.map(g => {
          let right;
          if (g.res) { const x = result(g.res); right = `<div class="sc">${g.res.ut} to ${g.res.tt}</div><span class="tag ${x.wl === "W" ? "red" : ""}">${x.text}</span>`; }
          else if (/CANCELLED|ABANDONED/.test(g.status || "")) right = `<span class="tag line">${/ABANDONED/.test(g.status) ? "Abandoned" : "Cancelled"}</span>`;
          else if (g.junior && g.played) right = `<span class="tag line">Played</span>`;
          else right = `<div class="t">${g.time}</div><a class="cal" href="${gcal(g)}" target="_blank" rel="noopener">Add to calendar</a>`;
          return `<div class="fx ${+rn === nr.round ? "next" : ""}">
            <div class="g">${G[g.grade].label}<small>${fmt(g.date)}</small></div>
            <div class="m"><div class="o">v ${esc(g.opp)}</div><div class="w">${esc(g.ground)}${g.home ? ' <span class="tag red" style="margin-left:6px">Home</span>' : ""}</div></div>
            <div class="r">${right}</div></div>`; }).join("")}`).join("")}
      <p style="margin-top:30px;font-size:14px;color:#555">Junior scores aren't shown. Official draws are on <a href="${C.playhq.seniors}" target="_blank" rel="noopener">PlayHQ (seniors)</a> and <a href="${C.playhq.juniors}" target="_blank" rel="noopener">PlayHQ (juniors)</a>.</p>
    </div></section>`;
  }

  let ladTab = "men";
  function ladderPage() {
    const kick = goalKickers(ladTab).slice(0, 8);
    return pageHead("Ladder", "Where we sit in the Black Diamond Plate competitions, updated after every round.") + `
    <section class="sec"><div class="wrap">
      ${sourceNote()}
      <div class="tabs"><button class="${ladTab === "men" ? "on" : ""}" data-lad="men">Men's Plate</button><button class="${ladTab === "women" ? "on" : ""}" data-lad="women">Women's Plate</button></div>
      <div class="card" style="padding:10px 18px 14px">${ladderTable(ladTab)}</div>
      ${kick.length ? `<h2 class="din" style="font-size:48px;margin:50px 0 16px">Leading goal kickers</h2>
      <table class="log"><thead><tr><th>#</th><th>Player</th><th>Goals</th></tr></thead><tbody>
        ${kick.map(([n, v], i) => `<tr><td>${i + 1}</td><td><a href="#player-${slug(n)}" style="font-weight:700">${esc(n)}</a></td><td>${v}</td></tr>`).join("")}</tbody></table>` : ""}
    </div></section>`;
  }

  let plTab = "all";
  function playerCard(p) {
    return `<a class="card pl" href="#player-${slug(p.name)}">
      <div class="face ${p.grade}"><span class="crest"><img src="img/brand/Roosters-crest-transparent.png" alt=""></span><span class="no">${p.no}</span>
      ${p.milestone && view === "game" ? `<span class="ms sticker" style="padding:6px 10px"><span class="caps" style="font-size:10px;color:#fff">${p.milestone}th this week</span></span>` : ""}</div>
      <div class="body"><h3>${esc(p.name)}</h3><div class="pos">${esc(p.pos)}, ${p.games} games</div></div></a>`;
  }
  function players() {
    const list = S.players.filter(p => plTab === "all" || p.grade === plTab);
    const tab = (k, l) => `<button class="${plTab === k ? "on" : ""}" data-pl="${k}">${l}</button>`;
    return pageHead("Meet the players", "Every senior player gets a page with their games, goals and a few things you didn't know about them.", "dark") + `
    <section class="sec"><div class="wrap">
      ${sampleNote("These players are made up. Real profiles would use each player's photo, added once they've said yes.")}
      <div class="tabs">${tab("all", "Everyone")}${tab("men", "Senior Men")}${tab("women", "Roosterettes")}</div>
      <div class="grid g4">${list.map(playerCard).join("")}</div>
      <p style="margin-top:30px;font-size:14px;color:#555">Junior players don't get profile pages.</p>
    </div></section>`;
  }
  function player(id) {
    const p = S.players.find(x => slug(x.name) === id);
    if (!p) return notFound();
    const s = playerSeason(p), logo = p.sponsor && sponsorLogo(p.sponsor);
    return `<section class="sec"><div class="wrap">
      <p style="margin-bottom:20px"><a href="#players" class="caps" style="font-size:12px;text-decoration:none">&larr; All players</a></p>
      ${sampleNote("A made-up player, to show the layout.")}
      <div class="profile">
        <div class="pl" style="pointer-events:none"><div class="face ${p.grade} card" style="aspect-ratio:4/5"><span class="crest"><img src="img/brand/Roosters-crest-transparent.png" alt=""></span><span class="no" style="font-size:240px">${p.no}</span></div></div>
        <div>
          <span class="tag red">${p.grade === "women" ? "Roosterettes" : "Senior Men"}</span>
          <h1 class="din" style="margin-top:12px">${esc(p.name)}</h1>
          <p style="font-size:18px;font-weight:600">${esc(p.pos)}, number ${p.no}</p>
          <div class="stats">
            <div class="card"><div class="n">${p.games}</div><div class="l">Club games</div></div>
            <div class="card"><div class="n">${s.games}</div><div class="l">Games in 2027</div></div>
            <div class="card"><div class="n">${s.goals}</div><div class="l">Goals in 2027</div></div>
          </div>
          ${p.sponsor ? `<div class="card" style="padding:16px 20px;display:flex;align-items:center;gap:18px;margin-bottom:22px">
            <span class="caps" style="font-size:11px;color:var(--muted)">Sponsored by</span>${logo ? `<img src="${logo}" alt="${esc(p.sponsor)}" style="height:54px;width:auto;max-width:200px;object-fit:contain">` : `<b>${esc(p.sponsor)}</b>`}</div>` : `<div class="card" style="padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:22px">
            <span style="font-weight:600">${esc(p.name.split(" ")[0])} doesn't have a sponsor yet.</span><a class="btn red" href="#contact-player-sponsorship" data-msg="${esc(`I'd like to sponsor ${p.name} for the 2027 season.`)}">Sponsor ${esc(p.name.split(" ")[0])}</a></div>`}
          <ul class="facts">${p.facts.map(f => { const i = f.indexOf(":"); return i > 0 ? `<li><b>${esc(f.slice(0, i))}</b>${esc(f.slice(i + 1).trim())}</li>` : `<li>${esc(f)}</li>`; }).join("")}</ul>
          <h2 class="din" style="font-size:36px;margin-bottom:12px">2027 games</h2>
          <table class="log"><thead><tr><th>Round</th><th>Opponent</th><th>Result</th><th>Goals</th></tr></thead><tbody>
            ${s.log.map(x => `<tr><td>${x.r.round}</td><td>${esc(x.r.opp)}${x.best ? ' <span class="tag red" style="margin-left:4px">Best</span>' : ""}</td><td>${x.res.text}</td><td>${x.goals || ""}</td></tr>`).join("")}</tbody></table>
        </div>
      </div>
    </div></section>`;
  }

  function newsPage() {
    const n = allNews();
    return pageHead("News", "Club news, match reports and what's coming up.") + `
    <section class="sec"><div class="wrap"><div class="grid g3">${n.map(x => newsCard(x)).join("")}</div></div></section>`;
  }
  function article(id) {
    const n = [...reports(), ...C.news].find(x => x.slug === id);
    if (!n) return notFound();
    const more = allNews().filter(x => x.slug !== id).slice(0, 3);
    return `<section class="sec"><div class="wrap"><div class="article">
      <p><a href="#news" class="caps" style="font-size:12px;text-decoration:none">&larr; All news</a></p>
      <div style="margin-top:22px"><span class="tag ${n.auto ? "" : "red"}">${esc(n.tag)}</span> <span style="font-size:13px;color:var(--muted);font-weight:600;margin-left:8px">${fmtYear(n.date)}</span></div>
      <h1 class="din">${esc(n.title)}</h1>
      ${n.auto ? `<div class="auto">${LIVE ? "The website wrote this report from the PlayHQ score." : `<span class="sample">Sample</span> This report was written by the website from the scores, goal kickers and player of the match. On the real site the score comes from PlayHQ, and goal kickers and best players can be added after the game.`}</div>` : ""}
      ${n.body.map(p => `<p>${esc(p)}</p>`).join("")}
      <div class="img"><img src="${n.img}" alt=""></div>
      <p style="font-size:15px">Questions? Email <a href="mailto:${C.email}">${C.email}</a></p>
    </div>
    <h2 class="din" style="font-size:44px;margin:60px 0 18px">More news</h2>
    <div class="grid g3">${more.map(x => newsCard(x)).join("")}</div></div></section>`;
  }

  function juniors() {
    return pageHead("Footy for<br>every kid", "Auskick and Superkick on Thursday afternoons, and junior teams on Sundays.") + `
    <section class="sec"><div class="wrap">
      <div class="grid g2">
        <div class="card reg"><span class="caps red-text">Ages 5 to 6</span><h3 class="din">Auskick</h3>
          <div class="price">$100 <small>for 15 sessions</small></div>
          <p>For kids who are new to footy. They learn to kick and handball through games, and there's no tackling.</p>
          <div class="btns"><a class="btn red" href="${C.playhq.auskick}" target="_blank" rel="noopener">Register on PlayHQ</a></div></div>
        <div class="card reg"><span class="caps red-text">Ages 7 to 12 <span class="tag" style="margin-left:6px">New</span></span><h3 class="din">Superkick</h3>
          <div class="price">$100 <small>for 15 sessions</small></div>
          <p>Tackle-free with small teams, so every kid gets plenty of the ball. Good for kids who want to play but aren't ready for tackling yet.</p>
          <div class="btns"><a class="btn red" href="${C.playhq.superkick}" target="_blank" rel="noopener">Register on PlayHQ</a></div></div>
      </div>
      <p style="margin-top:16px;font-size:14px;color:#555">Ages are as at 31 December 2027.</p>
    </div></section>

    <section class="sec dark"><div class="lines"></div><div class="wrap">
      <div class="head"><h2 class="din">Thursdays at Rose Point</h2></div>
      <div class="rows">
        <div class="row"><span class="k">When</span><span class="v">Thursdays, 29 April to 19 August</span><span class="t">5 to 6pm</span></div>
        <div class="row"><span class="k">Where</span><span class="v">Rose Point Oval<small>Rose Point Park, Ryan Avenue</small></span><a class="btn paper" href="${C.maps}" target="_blank" rel="noopener">Map</a></div>
        <div class="row"><span class="k">Bring</span><span class="v">A hat and a water bottle. No boots needed.</span><span></span></div>
        <div class="row"><span class="k">Vouchers</span><span class="v">You can use an Active and Creative Kids voucher.</span><span></span></div>
        <div class="row"><span class="k">Parents</span><span class="v">Please stay for the session, and join in if you can.</span><span></span></div>
        <div class="row"><span class="k">Girls</span><span class="v">There'll be an all-girls group if we get the numbers.</span><span></span></div>
      </div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="head"><div><span class="caps kicker">Sundays</span><h2 class="din">Junior teams</h2></div><a class="more" href="#fixtures" data-fxset="u12">Junior fixtures</a></div>
      <div class="grid g2" style="align-items:center">
        <div class="card photo" style="aspect-ratio:3/2;background-image:url('img/photos/junior-girls.jpg')"></div>
        <div class="people" style="grid-template-columns:1fr">
          <div class="card"><div class="role">Sundays</div><div class="who">Under 10s</div><div class="note">Training Tuesdays and Thursdays at 5pm.</div></div>
          <div class="card"><div class="role">Sundays</div><div class="who">Under 12s</div><div class="note">Training Tuesdays and Thursdays at 5pm.</div></div>
          <div class="card"><div class="role">New in 2027</div><div class="who">Under 13 Girls</div><div class="note">Our first junior girls team in a few years. Rego opens soon.</div></div>
        </div>
      </div>
      <p style="margin-top:22px">Junior team rego for 2027 opens soon. <a href="#contact-juniors">Send us a message</a> to get on the list.</p>
    </div></section>

    <section class="sec paper2" id="faq"><div class="wrap">
      <div class="head"><div><span class="caps kicker">For parents</span><h2 class="din">Your questions</h2></div><a class="more" href="#conduct">Code of conduct</a></div>
      ${draftNote("Answers for the junior committee to check before this goes live.")}
      <div class="faq">${C.faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</div>
      <p style="margin-top:26px">Got a question that isn't here? <a href="#contact-juniors">Send us a message</a>.</p>
    </div></section>`;
  }

  function club() {
    return pageHead("Our club", "Footy in Singleton since 1982.", "dark") + `
    <section class="sec"><div class="wrap grid g2" style="gap:50px;align-items:center">
      <div>${C.history.map(p => `<p style="font-size:17px;margin-bottom:16px">${esc(p)}</p>`).join("")}</div>
      <div class="grid" style="gap:16px"><div class="card photo" style="aspect-ratio:16/10;background-image:url('img/photos/team-men.jpg')"></div>
        <div class="card photo" style="aspect-ratio:16/10;background-image:url('img/photos/team-women.jpg')"></div></div>
    </div></section>

    <section class="sec red"><div class="lines"></div><div class="wrap grid g2 ethos-grid">
      <div><div class="head"><h2 class="din">What we stand for</h2></div>
        ${draftNote("Wording for the committee to agree on.")}
        <p style="font-size:17px;margin-bottom:22px">${esc(C.ethos.intro)}</p>
        <div class="ethos">${C.ethos.points.map(([h, t]) => `<div><h3 class="din">${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></div>
      <div class="song-card card"><span class="caps kicker">Club song</span><div class="song">${C.song.map(l => `<span>${esc(l)}</span>`).join("")}</div></div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="din">2027 committee</h2></div>
      <div class="people">${C.committee.map(([r, n]) => `<div class="card"><div class="role">${r}</div><div class="who">${n}</div></div>`).join("")}</div>
      <div class="head" style="margin-top:50px"><h2 class="din">Senior coaches</h2></div>
      <div class="people">${C.coaches.map(([r, n, x]) => `<div class="card"><div class="role">${r}</div><div class="who">${n}</div><div class="note">${x}</div></div>`).join("")}</div>
      <p style="margin-top:24px">The committee meets on the second Monday of the month. Want to help out? <a href="#contact-volunteering">Send us a message</a>.</p>
    </div></section>


    <section class="sec paper2"><div class="wrap" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <p style="font-weight:600">Premierships, life members and more, plus the rules we all play by.</p>
      <div class="btns"><a class="btn red" href="#honours">Honour boards</a><a class="btn" href="#conduct">Code of conduct</a><a class="btn" href="#shop">Club merch</a><a class="btn ghost" href="https://www.singletonroosters.com.au/?page_id=1425" target="_blank" rel="noopener">Constitution</a></div>
    </div></section>`;
  }

  function sponsors() {
    const tile = ([n, f]) => `<div class="card sp-tile"><img src="img/sponsors/${f}" alt="${esc(n)}" loading="lazy"><span>${esc(n)}</span></div>`;
    return pageHead("Our sponsors", "These businesses keep footy going in Singleton. Please give them your business.") + `
    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="din">Major sponsors</h2></div>
      <div class="sp-major">${C.sponsors.major.map(s => `<div class="card"><img src="img/sponsors/${s.logo}" alt="${esc(s.name)}"><b style="font-size:18px">${esc(s.name)}</b><span style="color:#666;font-size:14px">${esc(s.note)}</span></div>`).join("")}</div>
      <div class="head" style="margin-top:56px"><h2 class="din">Club sponsors</h2></div>
      <div class="grid g4">${C.sponsors.club.map(tile).join("")}</div>
      <div class="head" style="margin-top:56px"><h2 class="din">Player sponsors</h2><a class="more" href="#sponsor-a-player">Sponsor a player</a></div>
      <div class="grid g4">${C.sponsors.player.map(tile).join("")}</div>
    </div></section>
    <section class="sec dark"><div class="lines"></div><div class="wrap" style="max-width:820px;text-align:center">
      <h2 class="din" style="font-size:clamp(42px,6vw,72px)">Want to sponsor the Roosters?</h2>
      <p style="font-size:18px;margin:16px 0 26px">Your logo goes on every page of the website and on our game day posts. Get in touch and we'll send you the options.</p>
      <div class="btns" style="justify-content:center"><a class="btn red" href="#contact-sponsorship">Send us a message</a><a class="btn paper" href="#sponsor-a-player">Sponsor a player</a></div>
    </div></section>`;
  }

  function join() {
    return pageHead("Come and play", "Men, women and kids of all ages. You don't need to have played before.", "dark") + `
    <section class="sec"><div class="wrap">
      <div class="grid g4">
        <div class="card reg"><span class="caps red-text">Saturdays</span><h3 class="din">Senior Men</h3><p>Coached by Sam Howard. 2027 rego opens on PlayHQ soon. Come to preseason in the meantime.</p>
          <div class="btns"><a class="btn red" href="#contact-playing">Get in touch</a></div></div>
        <div class="card reg"><span class="caps red-text">Saturdays</span><h3 class="din">Roosterettes</h3><p>Coached by Mal Draper, with Andy and Cat. No experience needed.</p>
          <div class="btns"><a class="btn red" href="#contact-playing">Get in touch</a></div></div>
        <div class="card reg"><span class="caps red-text">Sundays</span><h3 class="din">Junior teams</h3><p>Under 10s, Under 12s and, new this year, Under 13 Girls. Rego opens soon.</p>
          <div class="btns"><a class="btn" href="#juniors">Juniors</a></div></div>
        <div class="card reg"><span class="caps red-text">Thursdays</span><h3 class="din">Auskick and Superkick</h3><p>Ages 5 to 12. $100 for 15 sessions. Rego is open now.</p>
          <div class="btns"><a class="btn" href="#juniors">Register</a></div></div>
      </div>
    </div></section>

    <section class="sec paper2"><div class="wrap">
      <div class="head"><h2 class="din">Training</h2></div>
      <div class="rows">${C.training.map(([k, d, t, n]) => `<div class="row"><span class="k">${k}</span><span class="v">${d}<small>${n}</small></span><span class="t">${t}</span></div>`).join("")}</div>
      <div class="head" style="margin-top:50px"><h2 class="din">Game day</h2></div>
      <div class="rows">
        <div class="row"><span class="k">Seniors</span><span class="v">Saturdays. At home, the women start at 12pm and the men at 2pm.<small>Check the fixture, as times can change.</small></span><span class="t">Sat</span></div>
        <div class="row"><span class="k">Juniors</span><span class="v">Sundays. Times change week to week, so check the fixture.</span><span class="t">Sun</span></div>
      </div>
      <div class="head" style="margin-top:50px"><h2 class="din">Fees</h2></div>
      <p style="max-width:680px">In 2026 it was $250 for senior players and $120 for juniors. We'll post the 2027 fees when rego opens. Auskick and Superkick are $100.</p>
    </div></section>

    <section class="sec red"><div class="lines"></div><div class="wrap grid g2" style="gap:40px;align-items:center">
      <div><h2 class="din" style="font-size:clamp(44px,6vw,76px)">Not a player?</h2>
        <p style="font-size:18px;margin:14px 0 24px">The club runs on volunteers. The canteen, goal umpiring, timekeeping and running water all need a hand on game day.</p>
        <a class="btn" href="#contact-volunteering">Put your hand up</a></div>
      <div class="card photo" style="aspect-ratio:4/3;background-image:url('img/photos/women-chaired.jpg');transform:rotate(3deg)"></div>
    </div></section>

    <section class="sec dark"><div class="wrap">
      <div class="head"><h2 class="din">Contact</h2><a class="more" href="#contact">Send us a message</a></div>
      <div class="rows">
        <div class="row"><span class="k">Email</span><span class="v"><a href="mailto:${C.email}">${C.email}</a></span><span></span></div>
        <div class="row"><span class="k">Phone</span><span class="v"><a href="tel:${C.phone.replace(/\s/g, "")}">${C.phone}</a><small>Club secretary</small></span><span></span></div>
        <div class="row"><span class="k">Ground</span><span class="v">Rose Point Oval<small>${C.address}</small></span><a class="btn paper" href="${C.maps}" target="_blank" rel="noopener">Map</a></div>
        <div class="row"><span class="k">Post</span><span class="v">${C.postal}</span><span></span></div>
      </div>
    </div></section>`;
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
    return pageHead("Contact us", "Send us a message and it goes straight to the club's email. We'll get back to you as soon as we can.", "dark") + `
    <section class="sec"><div class="wrap contact-grid">
      <form class="card contact-form" novalidate>
        <label>Your name<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label><b>Phone <span>(optional)</span></b><input name="phone" type="tel" autocomplete="tel"></label>
        <label>What's it about?<select name="topic">${TOPICS.map(([k, t]) => `<option value="${k}"${k === topic ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Message<textarea name="message" rows="6" required>${esc(msg)}</textarea></label>
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-msg" role="status" hidden></p>
        <button class="btn red" type="submit">Send message</button>
      </form>
      <div class="rows contact-rows">
        <div class="row"><span class="k">Email</span><span class="v"><a href="mailto:${C.email}">${C.email}</a></span><span></span></div>
        <div class="row"><span class="k">Phone</span><span class="v"><a href="tel:${C.phone.replace(/\s/g, "")}">${C.phone}</a><small>Club secretary</small></span><span></span></div>
        <div class="row"><span class="k">Ground</span><span class="v">Rose Point Oval<small>${C.address}</small></span><a class="btn" href="${C.maps}" target="_blank" rel="noopener">Map</a></div>
        <div class="row"><span class="k">Post</span><span class="v">${C.postal}</span><span></span></div>
      </div>
    </div></section>`;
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
    const open = S.players.filter(p => !p.sponsor);
    const taken = S.players.filter(p => p.sponsor);
    return pageHead("Sponsor a player", "Back one of our players for the season. It's an easy way for a local business, or a family, to get behind the club.", "red") + `
    <section class="sec"><div class="wrap">
      ${draftNote("The price and what's included are for the committee to decide.")}
      <div class="ps-top">
        <div class="ps-price card"><span class="caps">For the 2027 season</span><div class="din">${PS.price ? esc(PS.price) : "Price to come"}</div><a class="btn red" href="#contact-player-sponsorship">Sponsor a player</a></div>
        <div class="ethos ps-inc">${PS.includes.map(([h, t]) => `<div><h3 class="din">${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div>
      </div>
    </div></section>

    <section class="sec dark"><div class="lines"></div><div class="wrap">
      <div class="head"><h2 class="din">How it works</h2></div>
      <ol class="ps-steps">${PS.steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="head"><div><span class="caps kicker">Up for grabs</span><h2 class="din">Players without a sponsor</h2></div><a class="more" href="#players">All players</a></div>
      ${sampleNote("Made-up players, to show how this works. The real list would update itself as players are sponsored.")}
      <div class="grid g4">${open.map(p => `<div class="card ps-player"><a class="pl" href="#player-${slug(p.name)}"><div class="face ${p.grade} card"><span class="crest"><img src="img/brand/Roosters-crest-transparent.png" alt=""></span><span class="no">${p.no}</span></div></a>
        <div class="ps-body"><b>${esc(p.name)}</b><span>${p.grade === "women" ? "Roosterettes" : "Senior Men"}, ${esc(p.pos.toLowerCase())}</span>
        <a class="btn red" href="#contact-player-sponsorship" data-msg="${esc(`I'd like to sponsor ${p.name} for the 2027 season.`)}">Sponsor ${esc(p.name.split(" ")[0])}</a></div></div>`).join("")}</div>

      <div class="head" style="margin-top:60px"><h2 class="din">Our player sponsors</h2></div>
      <div class="grid g4">${C.sponsors.player.map(([n, f]) => {
        const who = taken.filter(p => p.sponsor === n).map(p => p.name.split(" ")[0]);
        return `<div class="card sp-tile"><img src="img/sponsors/${f}" alt="${esc(n)}" loading="lazy"><span>${esc(n)}${who.length ? `<small>Sponsoring ${esc(listJoin(who))}</small>` : ""}</span></div>`; }).join("")}</div>
    </div></section>`;
  }

  /* one item card, used on the shop page and the homepage */
  function shopCard(it) {
    const buy = C.shop.url
      ? `<a class="btn red" href="${C.shop.url}" target="_blank" rel="noopener">Buy</a>`
      : `<a class="btn red" href="#contact-merch" data-msg="${esc(`I'd like to order: ${it.name}. Size: `)}">Order</a>`;
    return `<div class="card shop-item">
        <div class="shop-pic ${it.colour}"><span class="crest"><img src="img/brand/Roosters-crest-transparent.png" alt=""></span><span class="din">${esc(it.name)}</span></div>
        <div class="shop-body"><div><b>${esc(it.name)}</b><span>${esc(it.sizes)}</span></div><div class="shop-price din">${esc(it.price)}</div></div>
        <div class="shop-buy">${buy}</div></div>`;
  }
  function merchHome() {
    return `<section class="sec red"><div class="lines"></div><div class="wrap">
      <div class="head"><div><span class="caps kicker">Wear the red and white</span><h2 class="din">Club merch</h2></div><a class="more" href="#shop">See it all</a></div>
      <div class="grid g4 shop">${C.shop.items.slice(0, 4).map(shopCard).join("")}</div>
      <div class="btns" style="margin-top:26px"><a class="btn paper" href="#shop">Visit the shop</a></div>
    </div></section>`;
  }
  function shop() {
    const SH = C.shop;
    return pageHead("Club merch", "Wear the red and white. Every sale goes back into the club.", "dark") + `
    <section class="sec"><div class="wrap">
      ${sampleNote("Made-up items and prices, to show the layout. Real gear would have photos.")}
      <div class="grid g3 shop">${SH.items.map(shopCard).join("")}</div>
    </div></section>

    <section class="sec paper2"><div class="wrap">
      <div class="head"><h2 class="din">How it works</h2></div>
      ${draftNote("For the committee to decide.")}
      <div class="rows">${SH.how.map(([k, v]) => `<div class="row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span><span></span></div>`).join("")}</div>
    </div></section>`;
  }

  function honours() {
    return pageHead("Honour boards", "Premierships, life members and the people who've made the club.", "dark") + `
    <section class="sec red"><div class="lines"></div><div class="wrap">
      <div class="head"><h2 class="din">Premierships</h2></div>
      <div class="grid g2" style="gap:40px">
        <div><div class="caps" style="margin-bottom:14px">Men</div><div class="prem">${C.premierships.men.map(y => `<span class="sticker">${y}</span>`).join("")}</div>
             <div class="caps" style="margin:30px 0 14px">Women</div><div class="prem">${C.premierships.women.map(y => `<span class="sticker">${y}</span>`).join("")}</div></div>
        <div><div class="caps" style="margin-bottom:14px">Juniors</div><ul class="plain-list" style="columns:1">${C.premierships.juniors.map(j => `<li style="border-color:rgba(255,255,255,.25)">${esc(j)}</li>`).join("")}</ul></div>
      </div>
    </div></section>

    <section class="sec dark"><div class="wrap">
      <div class="head"><h2 class="din">Life members</h2></div>
      <ul class="plain-list">${C.lifeMembers.map(([n, d]) => `<li>${n}${d ? ' <span class="dec">(dec.)</span>' : ""}</li>`).join("")}</ul>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="head"><h2 class="din">Still to come</h2></div>
      <p style="max-width:680px;margin-bottom:20px">We're putting these boards together from old presentation night records. If you've got programs, photos or a good memory, <a href="#contact">send us a message</a>.</p>
      <div class="grid g2">${C.honours.toCome.map(t => `<div class="card todo"><span class="caps red-text">Coming soon</span><h3 class="din">${esc(t)}</h3></div>`).join("")}</div>
    </div></section>`;
  }

  function conduct() {
    return pageHead("Code of conduct", "How we expect everyone at the Roosters to behave, at training, on game day and online.") + `
    <section class="sec"><div class="wrap">
      ${draftNote("For the committee to approve before this goes live.")}
      <div class="grid g3 conduct">${C.conduct.map(([who, rules]) => `<div class="card"><h3 class="din">${esc(who)}</h3><ul>${rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>`).join("")}</div>
      <p style="max-width:720px;margin-top:30px">As an AFL club we also follow AFL NSW/ACT's codes of conduct and its rules on member protection and child safety. If something's not right, talk to any committee member or <a href="#contact">send us a message</a>. It stays confidential.</p>
    </div></section>`;
  }

  const notFound = () => `<section class="sec"><div class="wrap"><h1 class="din" style="font-size:80px">Not found</h1><p><a href="#home">Back to the home page</a></p></div></section>`;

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
    app.innerHTML = `<div class="fade-in">${html}</div>` + sponsorStrip();
    document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + page && page !== ""));
    document.querySelectorAll(".demo [data-view]").forEach(b => b.classList.toggle("on", b.dataset.view === view));
    document.querySelector(".nav").classList.remove("open");
  }
  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

  document.addEventListener("submit", e => {
    if (e.target.matches(".contact-form")) { e.preventDefault(); sendContact(e.target); }
  });

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-view],[data-fx],[data-lad],[data-pl],[data-fxset],[data-msg],.burger");
    if (!t) return;
    if (t.matches(".burger")) { document.querySelector(".nav").classList.toggle("open"); return; }
    if (t.dataset.view) { view = t.dataset.view; try { localStorage.setItem("roosters-view", view); } catch (err) {} render(); window.scrollTo(0, 0); return; }
    if (t.dataset.fxset) { fxGrade = t.dataset.fxset; return; }
    if (t.dataset.msg) { const h = (t.getAttribute("href") || "").replace(/^#contact-?/, "");
      prefill = { topic: h, text: t.dataset.msg }; if (location.hash === t.getAttribute("href")) render(); return; }
    if (t.dataset.fx) { fxGrade = t.dataset.fx; render(); return; }
    if (t.dataset.lad) { ladTab = t.dataset.lad; render(); return; }
    if (t.dataset.pl) { plTab = t.dataset.pl; render(); return; }
  });

  render();
})();
