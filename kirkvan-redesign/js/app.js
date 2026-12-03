/* Bible FAQ with Kirk Van: redesign preview.
   One small script, no frameworks, no third-party embeds.
   Hash routes: #home #answers #ep-040 #ask #listen #study #devotional #light #about */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fdate = (d, long) => { const [y, m, dd] = d.split('-').map(Number); return long ? `${MONTHS[m - 1]} ${dd}, ${y}` : `${MONTHS[m - 1]} ${y}`; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const announce = (msg) => { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 40); };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>'
  };

  /* ---------- content ---------- */
  const TOPICS = {
    living: 'Christian living', scripture: 'The Bible itself', spirit: 'The Holy Spirit', law: 'Law & grace',
    ot: 'Old Testament puzzles', church: 'Church life', salvation: 'Salvation', unseen: 'Angels, demons & the unseen',
    afterlife: 'Death & eternity', jesus: 'God & Jesus Christ', history: 'Church history & holidays', kingdom: 'The Kingdom of God'
  };
  // Episodes with audio bundled into this preview (the live site would play every episode from archive.org).
  const LOCAL = { '040': 'audio/ep040.m4a', '039': 'audio/ep039.m4a', '036': 'audio/ep036.m4a', '035': 'audio/ep035.m4a' };
  const LINKS = {
    apple: 'https://podcasts.apple.com/us/podcast/bible-faq-with-kirk-van/id1452885271',
    spotify: 'https://open.spotify.com/show/3RBLZY5aYLuXd5JQ2KL3jv',
    youtube: 'https://www.youtube.com/@BibleFAQ',
    amazon: 'https://music.amazon.com/podcasts/21c80cf1-f34a-4bc4-ab7c-3fb1bc4fa99f/Bible-FAQ-with-Kirk-Van',
    overcast: 'https://overcast.fm/itunes1452885271/bible-faq-with-kirk-van',
    audible: 'https://www.audible.com/pd/Bible-FAQ-with-Kirk-Van-Podcast/B08JJPBJQL',
    rss: 'https://feeds.feedburner.com/BibleFAQwithKirkVan',
    fbShow: 'https://www.facebook.com/BibleFAQwithKirkVan',
    fbKirk: 'https://www.facebook.com/RevKirkVan',
    twitter: 'https://twitter.com/RevKirkVan',
    mm: 'http://www.marriagemoment.org/',
    book: 'https://www.amazon.com/Gods-Big-Picture-Tracing-Storyline/dp/0830853642/'
  };
  const UNITS = [
    ['The Pattern of the Kingdom', 'Chapter 1', '1mZz45hBJoZ_HnQ48sK-iBNoPGmuu4CnJ', 'fFtwtcXEF1w'],
    ['The Perished Kingdom', 'Chapter 2', '17-awwDXO68Fw99zigKSV_cW6uHc6Km3A', '9xkZwrgPbNA'],
    ['The Promised Kingdom', 'Chapter 3', '1rxxQUePtE8MFgoGbHMtwVx-BEkaxDBHT', 'xvBVDFbp8Ac'],
    ['The Partial Kingdom, part 1', 'Chapter 4, pages 59–74', '1Gd4XLiS6HpJPkB0j_NrdJIEcpbVcxz8x', 'N7lQcs0TtBM'],
    ['The Partial Kingdom, part 2', 'Chapter 4, pages 75–88', '15oV1WKwxpPrF-gATSMaCQXrrC18uUOnb', 'v2Z_vnnE0Rw'],
    ['The Prophesied Kingdom', 'Chapter 5', '19_ip2KsH1YX70QNMS_uaRiZK4uWxc4FE', '1C574uH_qBQ'],
    ['The Present Kingdom', 'Chapter 6', '1kJ4mK5OP8gREcStp3Klg69hw4kRs1Vhn', 'XMIw8WWefCI'],
    ['The Proclaimed Kingdom', 'Chapter 7', '1UkLNebqoMyyJrcNuzQ9nH4PlCLt6-MgP', '7l_xuFLjKJE'],
    ['The Perfected Kingdom', 'Chapter 8 and the Epilogue', '1MEgbr7kwwnWrfZ_isYH-rbWbMinZ5UAC', '7ExQ10mzafA']
  ];

  let EPS = [];
  let BYNUM = {};
  const state = { q: '', topic: 'all', sort: 'new', askDraft: '' };

  /* ---------- search ---------- */
  const STOP = new Set('a an and are as at be bible by can could did do does for from has have how i if in into is it its me my of on or say says should so tell that the their them there this to was we what when where which who why will with would you your about mean means meaning'.split(' '));
  const norm = (s) => ' ' + String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']+/g, ' ').replace(/'/g, '').trim() + ' ';
  function termsOf(q) {
    const all = norm(q).trim().split(' ').filter(Boolean);
    const t = all.filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w)));
    return [...new Set(t.length ? t : all)];
  }
  // match a word, or the same word split in two ("firstfruits" vs "first fruits"), and simple plurals
  const VAR = {};
  function variants(t) {
    if (VAR[t]) return VAR[t];
    const v = [t];
    if (t.length >= 7) for (let i = 3; i <= t.length - 3; i++) v.push(t.slice(0, i) + ' ' + t.slice(i));
    if (t.length > 4 && t.endsWith('s')) v.push(t.slice(0, -1));
    return (VAR[t] = v);
  }
  const has = (text, t) => variants(t).some((v) => text.includes(' ' + v));
  function hl(text, terms) {
    const s = esc(text);
    if (!terms || !terms.length) return s;
    const alts = terms.flatMap(variants).sort((x, y) => y.length - x.length).map((v) => escRe(v).replace(/ /g, '[\\s-]+'));
    const re = new RegExp('\\b(' + alts.join('|') + ')[a-z]*', 'gi');
    return s.replace(re, '<mark>$&</mark>');
  }
  function searchQuestions(q, topic) {
    const terms = termsOf(q);
    let list = EPS.filter((e) => topic === 'all' || e.topics.includes(topic));
    if (!terms.length) return { terms, list };
    const scored = list.map((e) => {
      const n = terms.filter((t) => has(e._q, t)).length;
      return { e, n };
    });
    let hits = scored.filter((x) => x.n === terms.length);
    if (!hits.length && terms.length > 1) hits = scored.filter((x) => x.n >= Math.ceil(terms.length / 2));
    hits.sort((a, b) => b.n - a.n || b.e.n - a.e.n);
    return { terms, list: hits.map((x) => x.e) };
  }

  let TR = null, TRN = null, trLoading = null;
  function loadAllTranscripts() {
    if (TR) return Promise.resolve(TR);
    if (!trLoading) {
      trLoading = fetch('data/transcripts.json').then((r) => r.json()).then((j) => {
        TR = j; TRN = {};
        for (const k in j) TRN[k] = j[k].map((s) => norm(s[1]));
        return TR;
      });
    }
    return trLoading;
  }
  function searchTranscripts(q, topic, maxEps = 12, perEp = 3) {
    const terms = termsOf(q);
    if (!terms.length || !TR) return { terms, groups: [] };
    const groups = [];
    for (const e of EPS) {
      if (topic !== 'all' && !e.topics.includes(topic)) continue;
      const segs = TR[e.num], ns = TRN[e.num];
      if (!segs) continue;
      const found = [];
      let last = -9;
      for (let i = 0; i < ns.length; i++) {
        const win = ns[i] + (ns[i + 1] || '');
        if (!terms.every((t) => has(win, t))) continue;
        if (!terms.some((t) => has(ns[i], t))) continue;
        if (i - last < 2) continue;
        last = i;
        found.push(i);
      }
      if (found.length) groups.push({ e, found, total: found.length });
    }
    groups.sort((a, b) => b.total - a.total);
    return {
      terms,
      groups: groups.slice(0, maxEps).map((g) => ({
        e: g.e, total: g.total,
        snips: g.found.slice(0, perEp).map((i) => {
          const segs = TR[g.e.num];
          const text = segs[i][1] + ' ' + (segs[i + 1] ? segs[i + 1][1] : '');
          return { t: segs[i][0], text: snippet(text, terms) };
        })
      }))
    };
  }
  function snippet(text, terms) {
    const low = text.toLowerCase();
    let pos = -1;
    for (const v of terms.flatMap(variants)) { const m = low.search(new RegExp('\\b' + escRe(v))); if (m >= 0 && (pos < 0 || m < pos)) pos = m; }
    if (pos < 0) pos = 0;
    let a = Math.max(0, pos - 80), b = Math.min(text.length, pos + 150);
    while (a > 0 && text[a] !== ' ') a--;
    while (b < text.length && text[b] !== ' ') b++;
    return (a > 0 ? '…' : '') + text.slice(a, b).trim() + (b < text.length ? '…' : '');
  }

  /* ---------- shared fragments ---------- */
  const epLabel = (e) => (e.n === 0 ? 'Introduction' : 'Episode ' + e.num);
  function sameAsTitle(e) { return e.questions.length === 1 && norm(e.questions[0]).replace(/\s/g, '').slice(0, 25) === norm(e.title).replace(/\s/g, '').slice(0, 25); }
  function topicChips(e) {
    return e.topics.map((t) => `<a class="chip" href="#answers" data-topic="${t}">${esc(TOPICS[t])}</a>`).join('');
  }
  function playBtn(e, cls = 'play-mini') {
    if (!LOCAL[e.num]) return '';
    return `<button class="${cls}" type="button" data-play="${e.num}" aria-label="Play ${esc(epLabel(e))}: ${esc(e.title)}">${ICON.play}</button>`;
  }
  function card(e, terms) {
    const qs = sameAsTitle(e) ? '' : `<ul>${e.questions.map((q) => `<li>${hl(q, terms)}</li>`).join('')}</ul>`;
    return `<article class="ep-card">
      <div class="ep-top"><span>${esc(epLabel(e))} · ${fdate(e.date)}</span><span>${e.mins} min</span></div>
      <h3><a href="#ep-${e.num}">${hl(e.title, terms)}</a></h3>
      ${qs}
      <div class="ep-foot"><div class="chips">${topicChips(e)}</div>${playBtn(e)}</div>
    </article>`;
  }
  function searchBox(id, label, value, placeholder) {
    return `<div class="search-field">${ICON.search}<label class="sr-only" for="${id}">${esc(label)}</label>
      <input id="${id}" type="search" value="${esc(value || '')}" placeholder="${esc(placeholder)}" autocomplete="off" enterkeyhint="search">
      <button class="clear" type="button" data-clear="${id}" aria-label="Clear search" ${value ? '' : 'hidden'}>×</button></div>`;
  }

  /* ---------- pages ---------- */
  const PAGES = {};

  PAGES.home = {
    title: 'Bible FAQ with Kirk Van: Biblical answers to your questions',
    desc: 'Brief, thoughtful, biblical answers to real listener questions about God and the Bible. Search 65 answered questions and every word of 41 episodes, or ask Kirk Van your own.',
    render() {
      const qCount = EPS.reduce((a, e) => a + e.questions.length, 0);
      const hours = Math.round(EPS.reduce((a, e) => a + e.mins, 0) / 60);
      const byPlays = [...EPS].sort((a, b) => b.downloads - a.downloads);
      const top = byPlays[0], more = byPlays.slice(1, 7);
      const allQ = [];
      EPS.forEach((e) => e.questions.forEach((q) => { if (!/^Introducing/.test(q)) allQ.push({ q: q.replace(/…$/, '?'), e }); }));
      const rowA = allQ.filter((_, i) => i % 2 === 0), rowB = allQ.filter((_, i) => i % 2 === 1);
      const pills = (row, hidden) => row.map(({ q, e }) => `<a class="q-pill bubble" href="#ep-${e.num}"${hidden ? ' tabindex="-1"' : ''}><small>${esc(epLabel(e))}</small>${esc(q)}</a>`).join('');
      const track = (row, rev) => `<div class="river-track${rev ? ' rev' : ''}"><div style="display:contents">${pills(row)}</div><div style="display:contents" aria-hidden="true">${pills(row, true)}</div></div>`;
      const tcount = {};
      EPS.forEach((e) => e.topics.forEach((t) => { tcount[t] = (tcount[t] || 0) + 1; }));
      return `
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <h1>What’s your Bible question?</h1>
            <p class="kirk-mini"><img src="img/kirk.jpg" alt="" width="56" height="56"><span><b>Kirk VanOoteghem</b>Pastor, River of Life, Muncie, Indiana</span></p>
            <p class="lede">Kirk Van has answered ${qCount} listener questions about God and the Bible across ${EPS.length} podcast episodes. Search the questions, or every word he said.</p>
            <div class="ask-box bubble" role="search">
              <form data-hero-form>
                <label class="sr-only" for="hero-q">Search the answers</label>
                <input id="hero-q" type="search" placeholder="Try “Sabbath” or “angels”" autocomplete="off" enterkeyhint="search">
                <button class="btn" type="submit">${ICON.search}Search answers</button>
              </form>
              <ul class="suggest" id="hero-suggest" aria-label="Matching questions"></ul>
            </div>
            <ul class="stats">
              <li><b>${qCount}</b><span>questions answered</span></li>
              <li><b>${EPS.length}</b><span>episodes, 2019–2021</span></li>
              <li><b>${hours} hours</b><span>of teaching, all searchable</span></li>
            </ul>
          </div>
          <figure class="kirk-card" style="margin:0">
            <div class="kirk-photo bubble"><img src="img/kirk.jpg" alt="Kirk VanOoteghem, smiling, outdoors" width="360" height="450"></div>
            <figcaption class="kirk-hello bubble"><b>Hello and welcome!</b> I’m Kirk VanOoteghem, a pastor in Muncie, Indiana. Your questions are the heart of this podcast.</figcaption>
          </figure>
        </div>
      </section>

      <section class="river" aria-labelledby="river-h">
        <div class="wrap river-label"><h2 id="river-h" style="font-size:1.05rem;margin:0">Questions listeners have asked</h2>
          <button class="btn btn-ghost btn-sm" type="button" data-river aria-pressed="false">Pause movement</button></div>
        ${track(rowA)}${track(rowB, true)}
      </section>

      <section class="section" style="padding-top:1rem" aria-labelledby="pop-h">
        <div class="wrap">
          <div class="section-head"><div><h2 id="pop-h">Start with the most-played answers</h2><p>Chosen by what listeners have played the most.</p></div>
            <a class="btn btn-ghost" href="#answers" data-sort="plays">See all ${EPS.length} episodes ${ICON.arrow}</a></div>
          <article class="feature">
            <img src="img/podcast-art.jpg" alt="" width="200" height="200">
            <div>
              <span class="tag">Most played episode</span>
              <h3 style="margin-top:.6rem"><a href="#ep-${top.num}">${esc(top.title)}</a></h3>
              <p class="meta"><span>${esc(epLabel(top))}</span><span>${fdate(top.date, true)}</span><span>${top.mins} min</span></p>
              <div class="actions">${LOCAL[top.num] ? `<button class="btn" type="button" data-play="${top.num}">${ICON.play}Play episode</button>` : ''}
                <a class="btn btn-ghost" href="#ep-${top.num}">Read along</a></div>
            </div>
          </article>
          <div class="cards">${more.map((e) => card(e)).join('')}</div>
        </div>
      </section>

      <section class="section band" aria-labelledby="top-h">
        <div class="wrap">
          <div class="section-head"><div><h2 id="top-h">Browse by topic</h2><p>Every question, filed where you would look for it.</p></div></div>
          <div class="topics">${Object.keys(TOPICS).sort((a, b) => (tcount[b] || 0) - (tcount[a] || 0)).map((t) => `<a class="topic" href="#answers" data-topic="${t}">${esc(TOPICS[t])}<span>${tcount[t] || 0} episode${tcount[t] === 1 ? '' : 's'}</span></a>`).join('')}</div>
        </div>
      </section>

      <section class="section band-blue" aria-labelledby="askband-h">
        <div class="wrap ask-band">
          <div>
            <h2 id="askband-h">Don’t see your question?</h2>
            <p>Ask Kirk. Questions about God, the Holy Scriptures, Christian teaching, biblical worldview and the spiritual life are all welcome, and yours could be answered on the podcast.</p>
            <div class="actions"><a class="btn" href="#ask">Ask your question</a><a class="btn btn-line" href="mailto:ASK@KirkVan.com">${ICON.mail}ASK@KirkVan.com</a></div>
          </div>
          <div class="convo" aria-hidden="true">
            <div class="bubble q"><small>A listener asked</small>Should Christians keep the Sabbath?</div>
            <div class="bubble a right"><small>Kirk answered · Episode 010 · 44 min</small>A walk through the Sabbath from Genesis to the New Testament, and what it means for believers today.</div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="more-h">
        <div class="wrap">
          <div class="section-head"><div><h2 id="more-h">More from Kirk</h2><p>Free studies and resources for you, your small group and your marriage.</p></div></div>
          <div class="tiles">
            <a class="tile" href="#study"><div class="tile-img"><img src="img/gbp-course.jpg" alt="" loading="lazy" width="640" height="360"></div>
              <div class="tile-body"><h3>God’s Big Picture</h3><p>A free nine-unit group Bible study tracing Scripture from Genesis to Revelation.</p><span class="go">Start the study</span></div></a>
            <a class="tile" href="#devotional"><div class="tile-img cover"><img src="img/kingdom-character.jpg" alt="" loading="lazy" width="396" height="612"></div>
              <div class="tile-body"><h3>Kingdom Character</h3><p>Kirk’s upcoming 90-day devotional series from the Gospels.</p><span class="go">About the book</span></div></a>
            <a class="tile" href="#light"><div class="tile-img ihml">Into His<br>Marvelous Light</div>
              <div class="tile-body"><h3>Into His Marvelous Light</h3><p>God’s plan of salvation in one simple, one-hour Bible study (KJV or NIV).</p><span class="go">Begin the study</span></div></a>
            <a class="tile" href="${LINKS.mm}" target="_blank" rel="noopener"><div class="tile-img mm">Marriage<br>Moment</div>
              <div class="tile-body"><h3>Marriage Moment ↗</h3><p>Over 100 articles on protecting and strengthening marriages.</p><span class="go">Visit MarriageMoment.org</span></div></a>
          </div>
        </div>
      </section>`;
    },
    init() {
      const input = $('#hero-q'), list = $('#hero-suggest');
      const upd = debounce(() => {
        const q = input.value.trim();
        if (q.length < 2) { list.innerHTML = ''; return; }
        const r = searchQuestions(q, 'all').list.slice(0, 5);
        list.innerHTML = r.map((e) => `<li><a href="#ep-${e.num}"><span class="ep-no">${e.n === 0 ? 'Intro' : 'Ep. ' + e.num}</span><span>${hl(e.title, termsOf(q))}</span></a></li>`).join('') +
          `<li><a href="#answers" data-goq><span class="all">${r.length ? 'See every result' : 'No question titles match. Search inside every answer'} for “${esc(q)}” →</span></a></li>`;
      }, 150);
      input.addEventListener('input', upd);
      $('[data-hero-form]').addEventListener('submit', (ev) => { ev.preventDefault(); state.q = input.value.trim(); state.topic = 'all'; go('answers'); });
      list.addEventListener('click', (ev) => { if (ev.target.closest('[data-goq]')) { state.q = input.value.trim(); state.topic = 'all'; } });
      const rb = $('[data-river]');
      rb.addEventListener('click', () => {
        const on = rb.getAttribute('aria-pressed') !== 'true';
        rb.setAttribute('aria-pressed', on); rb.textContent = on ? 'Resume movement' : 'Pause movement';
        $('.river').classList.toggle('paused', on);
      });
    }
  };

  PAGES.answers = {
    title: 'Every answered Bible question | Bible FAQ with Kirk Van',
    desc: 'Search 65 listener questions about God and the Bible, filter by topic, or search inside the full transcripts of all 41 Bible FAQ episodes.',
    render() {
      const tcount = {};
      EPS.forEach((e) => e.topics.forEach((t) => { tcount[t] = (tcount[t] || 0) + 1; }));
      return `
      <div class="wrap">
        <header class="page-head">
          <h1>Every answer, searchable</h1>
          <p class="lede">Every listener question Kirk has answered, filed by topic. Search the questions, and you’ll also search inside every answer: all ${Math.round(EPS.reduce((a, e) => a + e.mins, 0) / 60)} hours of teaching are transcribed.</p>
        </header>
        <div class="lib-search" role="search">
          ${searchBox('lib-q', 'Search questions and answers', state.q, 'Search a word or a verse…')}
          <div class="filter-row" role="group" aria-label="Filter by topic"><span class="lbl">Topic:</span>
            <button class="fchip" type="button" data-f="all" aria-pressed="${state.topic === 'all'}">All</button>
            ${Object.keys(TOPICS).map((t) => `<button class="fchip" type="button" data-f="${t}" aria-pressed="${state.topic === t}">${esc(TOPICS[t])} <span class="muted">${tcount[t] || 0}</span></button>`).join('')}
          </div>
        </div>
        <div class="lib-bar">
          <p class="count" id="lib-count" aria-live="polite"></p>
          <label class="ui" style="display:flex;gap:.5rem;align-items:center;font-weight:600">Sort
            <select class="select" id="lib-sort">
              <option value="new"${state.sort === 'new' ? ' selected' : ''}>Newest first</option>
              <option value="plays"${state.sort === 'plays' ? ' selected' : ''}>Most played</option>
              <option value="old"${state.sort === 'old' ? ' selected' : ''}>Oldest first</option>
            </select></label>
        </div>
        <div id="lib-results"></div>
        <section class="hits" id="lib-hits" aria-labelledby="hits-h" hidden></section>
      </div>`;
    },
    init() {
      const input = $('#lib-q');
      const run = () => {
        const q = state.q.trim();
        const { terms, list } = searchQuestions(q, state.topic);
        let l = [...list];
        if (!terms.length || q === '') {
          if (state.sort === 'plays') l.sort((a, b) => b.downloads - a.downloads);
          else if (state.sort === 'old') l.sort((a, b) => a.n - b.n);
        } else if (state.sort === 'plays') l.sort((a, b) => b.downloads - a.downloads);
        else if (state.sort === 'old') l.sort((a, b) => a.n - b.n);
        const qn = l.reduce((a, e) => a + e.questions.length, 0);
        const topicTxt = state.topic === 'all' ? '' : ` in ${TOPICS[state.topic]}`;
        $('#lib-count').textContent = q
          ? `${l.length} episode${l.length === 1 ? '' : 's'} with “${q}” in the question${topicTxt}`
          : `${qn} questions in ${l.length} episodes${topicTxt}`;
        $('#lib-results').innerHTML = l.length
          ? `<div class="cards">${l.map((e) => card(e, terms)).join('')}</div>`
          : `<div class="empty"><p><b class="ui">No question title matches “${esc(q)}”${esc(topicTxt)}.</b> Kirk may still have talked about it. See what he said inside the answers below.</p></div>`;
        const hits = $('#lib-hits');
        if (q.length < 3) { hits.hidden = true; hits.innerHTML = ''; return; }
        hits.hidden = false;
        if (!TR) hits.innerHTML = `<p class="loading"><span class="spinner" aria-hidden="true"></span>Searching all ${EPS.length} transcripts…</p>`;
        loadAllTranscripts().then(() => {
          if (state.q.trim() !== q) return;
          const r = searchTranscripts(q, state.topic);
          const n = r.groups.reduce((a, g) => a + g.total, 0);
          hits.innerHTML = `<div><h2 id="hits-h">Inside the answers</h2><p class="muted">${r.groups.length ? `Kirk mentions “${esc(q)}” ${n} time${n === 1 ? '' : 's'} in ${r.groups.length} episode${r.groups.length === 1 ? '' : 's'}. Tap a time to listen from that moment.` : `“${esc(q)}” doesn’t come up in any episode yet.`}</p></div>` +
            (r.groups.length ? r.groups.map((g) => `<article class="hit"><h3><a href="#ep-${g.e.num}">${esc(epLabel(g.e))}: ${esc(g.e.title)}</a> <span class="muted ui" style="font-weight:600;font-size:.9rem">· ${g.total} mention${g.total === 1 ? '' : 's'}</span></h3>
              <ol>${g.snips.map((s) => `<li class="snip">${timeLink(g.e, s.t)}<span>${hl(s.text, r.terms)}</span></li>`).join('')}</ol></article>`).join('')
              : `<div class="empty"><p style="margin:0">Would you like Kirk to answer it? <a href="#ask" data-askq>Ask this question →</a></p></div>`);
        }).catch(() => { hits.innerHTML = '<p class="muted">Transcripts could not load. Please try again.</p>'; });
      };
      const onInput = debounce(() => { state.q = input.value; $('[data-clear="lib-q"]').hidden = !input.value; run(); }, 220);
      input.addEventListener('input', onInput);
      $('.lib-search').addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-f]');
        if (!b) return;
        state.topic = b.dataset.f;
        $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        run();
      });
      $('#lib-sort').addEventListener('change', (ev) => { state.sort = ev.target.value; run(); });
      $('#lib-hits').addEventListener('click', (ev) => { if (ev.target.closest('[data-askq]')) state.askDraft = state.q; });
      run();
    }
  };

  function timeLink(e, t) {
    if (LOCAL[e.num]) return `<button class="t" type="button" data-seek-to="${e.num}:${t}" aria-label="Play ${esc(epLabel(e))} from ${fmt(t)}">${fmt(t)}</button>`;
    return `<a class="t" href="https://www.youtube.com/watch?v=${e.yt}&t=${t}s" target="_blank" rel="noopener" aria-label="Watch ${esc(epLabel(e))} from ${fmt(t)} on YouTube (opens new tab)">${fmt(t)}</a>`;
  }

  function episodePage(num) {
    const e = BYNUM[num];
    if (!e) return null;
    const i = EPS.indexOf(e), newer = EPS[i - 1], older = EPS[i + 1];
    const related = EPS.filter((x) => x !== e && x.topics.some((t) => e.topics.includes(t))).slice(0, 3);
    const saved = store.get('bfaq-pos-' + e.num, 0);
    return {
      title: `${e.title} | ${epLabel(e)} | Bible FAQ with Kirk Van`,
      desc: `${epLabel(e)} of Bible FAQ with Kirk Van (${e.mins} min): ${e.questions.join(' ')}`.slice(0, 158),
      render() {
        const local = !!LOCAL[e.num];
        const listenCard = (inline) => `${local ? `<div class="big-play"><button class="big-btn" type="button" data-play="${e.num}" aria-label="Play ${esc(epLabel(e))}">${ICON.play}</button>
                    <div><b>Listen now</b><span>${e.mins} min · plays as you browse</span></div></div>
                    ${saved > 30 ? `<div class="resume"><span>You stopped at ${fmt(saved)}.</span><button class="btn btn-ghost btn-sm" type="button" data-seek-to="${e.num}:${Math.floor(saved)}">Continue</button></div>` : ''}`
                  : `<p class="note">In this preview, four episodes play right on the page. On the finished site, every episode would, using the audio files Kirk already hosts.</p>`}
                ${inline ? '<details class="svc-more"><summary>Other ways to listen</summary>' : ''}<div class="svc">
                  <a href="${LINKS.apple}" target="_blank" rel="noopener">Apple Podcasts</a>
                  <a href="${LINKS.spotify}" target="_blank" rel="noopener">Spotify</a>
                  <a href="https://www.youtube.com/watch?v=${e.yt}" target="_blank" rel="noopener">Watch on YouTube</a>
                  <a href="${e.mp3}" target="_blank" rel="noopener">Download MP3</a>
                </div>${inline ? '</details>' : ''}
                <button class="btn btn-ghost btn-sm" type="button" data-copy="${e.url}">Copy link to this episode</button>`;
        return `
        <div class="wrap">
          <nav class="crumbs" aria-label="Breadcrumb" style="padding-top:1.5rem"><a href="#answers">All answers</a><span aria-hidden="true">›</span><span aria-current="page">${esc(epLabel(e))}</span></nav>
          <div class="ep-grid">
            <article>
              <header class="ep-hero">
                <span class="tag">${esc(epLabel(e))}</span>
                <h1 style="margin-top:.7rem">${esc(e.title)}</h1>
                <p class="meta"><span>${fdate(e.date, true)}</span><span>${e.mins} minutes</span><span>with Kirk Van</span></p>
                <div class="chips">${topicChips(e)}</div>
              </header>
              <h2 class="sr-only">Questions answered in this episode</h2>
              <ol class="qa">${e.questions.map((q, k) => `<li class="bubble"><small>Listener question${e.questions.length > 1 ? ' ' + (k + 1) : ''}</small>${esc(q)}</li>`).join('')}</ol>
              <div class="player-card pc-inline">${listenCard(true)}</div>
              <section class="transcript" aria-labelledby="tr-h">
                <h2 id="tr-h">Read along</h2>
                <div class="tr-tools">
                  ${searchBox('tr-q', 'Find a word in this episode', '', 'Find a word in this episode…')}
                  ${local ? '<label class="switch"><input type="checkbox" id="follow"> Follow along as it plays</label>' : ''}
                </div>
                <p class="count muted ui" id="tr-count" aria-live="polite" style="font-size:.95rem"></p>
                <div class="tr-body" id="tr-body" tabindex="0" aria-label="Transcript"><p class="loading"><span class="spinner" aria-hidden="true"></span>Loading transcript…</p></div>
                <p class="tr-note">This transcript was made automatically from the recording, so some names and words may be wrong. ${local ? 'Tap a time to listen from that moment.' : 'Tap a time to watch from that moment on YouTube.'}</p>
              </section>
              <nav class="ep-nav" aria-label="More episodes">
                ${older ? `<a href="#ep-${older.num}"><small>← Earlier · ${esc(epLabel(older))}</small>${esc(older.title)}</a>` : '<span></span>'}
                ${newer ? `<a class="next" href="#ep-${newer.num}"><small>Later · ${esc(epLabel(newer))} →</small>${esc(newer.title)}</a>` : ''}
              </nav>
            </article>
            <aside class="aside" aria-label="Listen">
              <div class="player-card pc-side">${listenCard()}</div>
              ${related.length ? `<div class="side-card"><h2>Related answers</h2>${related.map((r) => `<a href="#ep-${r.num}" style="display:block;padding:.35rem 0">${esc(r.title)}</a>`).join('')}</div>` : ''}
            </aside>
          </div>
        </div>`;
      },
      init() {
        // structured data for this episode
        const ld = document.createElement('script');
        ld.type = 'application/ld+json'; ld.id = 'ld-ep';
        ld.textContent = JSON.stringify({
          '@context': 'https://schema.org', '@type': 'PodcastEpisode', url: e.url, name: e.title, episodeNumber: e.n,
          datePublished: e.date, timeRequired: 'PT' + e.mins + 'M', description: e.questions.join(' '),
          associatedMedia: { '@type': 'MediaObject', contentUrl: e.mp3 },
          partOfSeries: { '@type': 'PodcastSeries', name: 'Bible FAQ with Kirk Van', url: 'https://kirkvan.com/' }
        });
        document.head.appendChild(ld);

        const body = $('#tr-body');
        fetch(`data/t/${e.num}.json`).then((r) => r.json()).then((segs) => {
          body.innerHTML = segs.map((s) => `<p class="seg" data-t="${s[0]}">${timeLink(e, s[0])}<span>${esc(s[1])}</span></p>`).join('');
          const segEls = $$('.seg', body);
          const input = $('#tr-q');
          input.addEventListener('input', debounce(() => {
            const q = input.value.trim();
            $('[data-clear="tr-q"]').hidden = !q;
            const terms = q ? termsOf(q) : [];
            let n = 0;
            segEls.forEach((el, k) => {
              const ok = !terms.length || terms.every((t) => has(norm(segs[k][1]), t));
              el.hidden = !ok;
              if (ok) n++;
              el.lastElementChild.innerHTML = hl(segs[k][1], terms);
            });
            $('#tr-count').textContent = terms.length ? `${n} passage${n === 1 ? '' : 's'} mention “${q}”` : '';
          }, 200));
          // highlight the passage being heard
          const onTime = (ev) => {
            if (ev.detail.num !== e.num || !document.body.contains(body)) return;
            const t = ev.detail.t;
            let cur = null;
            for (const el of segEls) { if (+el.dataset.t <= t) cur = el; else break; }
            const prev = $('.seg.now', body);
            if (cur === prev) return;
            if (prev) prev.classList.remove('now');
            if (cur) {
              cur.classList.add('now');
              const f = $('#follow');
              if (f && f.checked) body.scrollTo({ top: cur.offsetTop - body.offsetTop - 40, behavior: 'smooth' });
            }
          };
          document.addEventListener('bfaq:time', onTime);
          cleanup = () => document.removeEventListener('bfaq:time', onTime);
          if (player.cur === e.num) onTime({ detail: { num: e.num, t: player.audio.currentTime } });
        }).catch(() => { body.innerHTML = '<p class="muted" style="padding:1rem">The transcript could not load.</p>'; });
      }
    };
  }

  PAGES.ask = {
    title: 'Ask Kirk a Bible question | Bible FAQ with Kirk Van',
    desc: 'Send Kirk Van your question about God, the Bible or the spiritual life. It could be answered on the Bible FAQ podcast.',
    render() {
      return `
      <div class="wrap">
        <header class="page-head">
          <h1>Ask Kirk a question</h1>
          <p class="lede">Questions about God, the Holy Scriptures, Christian teaching, biblical worldview or the spiritual life are all welcome. Yours could be answered on the podcast.</p>
        </header>
        <div class="ask-grid">
          <div id="ask-main">
            <ol class="steps" aria-label="Steps"><li class="on" aria-current="step"><span class="n">1</span>Your question</li><li id="step2"><span class="n">2</span>About you (optional)</li><li><span class="n">3</span>Sent</li></ol>
            <form class="form-card" id="ask-form" novalidate>
              <div class="field" id="f-q">
                <label for="ask-q">Your question</label>
                <p class="hint" id="ask-q-hint">One question at a time works best. If it’s about a passage, include the reference (for example, Hebrews 6:4–6).</p>
                <textarea id="ask-q" name="question" required aria-describedby="ask-q-hint ask-q-err" placeholder="Type your question here…">${esc(state.askDraft || '')}</textarea>
                <p class="err-msg" id="ask-q-err" hidden></p>
              </div>
              <div id="already" aria-live="polite"></div>
              <div class="two">
                <div class="field"><label for="ask-name">First name <span class="muted" style="font-weight:500">(optional)</span></label><input id="ask-name" name="name" autocomplete="given-name"></div>
                <div class="field"><label for="ask-loc">City and state <span class="muted" style="font-weight:500">(optional)</span></label><input id="ask-loc" name="location" autocomplete="address-level2"></div>
              </div>
              <div class="field" id="f-email">
                <label for="ask-email">Email <span class="muted" style="font-weight:500">(optional)</span></label>
                <p class="hint" id="ask-email-hint">Only if you’d like Kirk to be able to reply. It is never shared.</p>
                <input id="ask-email" name="email" type="email" autocomplete="email" inputmode="email" aria-describedby="ask-email-hint ask-email-err">
                <p class="err-msg" id="ask-email-err" hidden></p>
              </div>
              <label class="check"><input type="checkbox" name="onair" id="ask-onair"> It’s fine to read my question on the podcast (first name and city only).</label>
              <div class="actions"><button class="btn" type="submit">Send my question ${ICON.arrow}</button></div>
            </form>
          </div>
          <aside class="aside" aria-label="Other ways to ask">
            <div class="side-card">
              <h2>Prefer email?</h2>
              <p>Write to Kirk directly. Please include your name and city if you don’t mind.</p>
              <a class="btn btn-ghost btn-sm" href="mailto:ASK@KirkVan.com?subject=Bible%20FAQ%20question">${ICON.mail}ASK@KirkVan.com</a>
            </div>
            <div class="side-card">
              <h2>On Facebook?</h2>
              <p>Send a private message to the Bible FAQ page.</p>
              <a class="btn btn-ghost btn-sm" href="${LINKS.fbShow}" target="_blank" rel="noopener">Message Bible FAQ ↗</a>
            </div>
            <div class="side-card">
              <h2>Already answered?</h2>
              <p>${EPS.reduce((a, e) => a + e.questions.length, 0)} questions have answers already. As you type, matching answers appear below your question.</p>
              <a href="#answers">Browse all answers</a>
            </div>
          </aside>
        </div>
      </div>`;
    },
    init() {
      const ta = $('#ask-q'), box = $('#already');
      const check = debounce(() => {
        state.askDraft = ta.value;
        const q = ta.value.trim();
        if (q.length < 4) { box.innerHTML = ''; return; }
        const qs = searchQuestions(q, 'all').list.slice(0, 4);
        const draw = () => {
          const tr = TR ? searchTranscripts(q, 'all', 3, 1).groups.filter((g) => !qs.includes(g.e)) : [];
          if (!qs.length && !tr.length) { box.innerHTML = ''; return; }
          box.innerHTML = `<div class="already"><h3>Kirk may have answered this already</h3><ul>
            ${qs.map((e) => `<li><a href="#ep-${e.num}"><span class="ep-no">${e.n === 0 ? 'Intro' : 'Ep. ' + e.num}</span>${esc(e.title)}</a></li>`).join('')}
            ${tr.map((g) => `<li><a href="#ep-${g.e.num}"><span class="ep-no">Mentioned in Ep. ${g.e.num}</span>${esc(g.e.title)}</a></li>`).join('')}
            </ul><p class="hint" style="margin:.5rem 0 0">Not quite it? Go ahead and send your question.</p></div>`;
        };
        draw();
        if (!TR && q.length >= 8) loadAllTranscripts().then(() => { if (ta.value.trim() === q) draw(); });
      }, 300);
      ta.addEventListener('input', check);
      $('#ask-form').addEventListener('focusin', (ev) => { if (ev.target !== ta) { const s2 = $('#step2'); s2.classList.add('on'); s2.setAttribute('aria-current', 'step'); s2.previousElementSibling.removeAttribute('aria-current'); } });
      if (ta.value) check();
      $('#ask-form').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const q = ta.value.trim(), em = $('#ask-email').value.trim();
        let bad = null;
        const setErr = (fid, eid, inp, msg) => {
          $('#' + fid).classList.toggle('err', !!msg);
          const p = $('#' + eid); p.hidden = !msg; p.textContent = msg || '';
          inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
          if (msg && !bad) bad = inp;
        };
        setErr('f-q', 'ask-q-err', ta, q.length < 10 ? 'Please write your question (at least a few words).' : '');
        setErr('f-email', 'ask-email-err', $('#ask-email'), em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'That email address doesn’t look complete. Check it, or leave it blank.' : '');
        if (bad) { bad.focus(); return; }
        const name = $('#ask-name').value.trim();
        state.askDraft = '';
        $('#ask-main').innerHTML = `
          <ol class="steps" aria-label="Steps"><li class="on"><span class="n">1</span>Your question</li><li class="on"><span class="n">2</span>About you</li><li class="on" aria-current="step"><span class="n">3</span>Sent</li></ol>
          <div class="form-card done" tabindex="-1" id="done">
            <h2 style="margin:0">Thank you${name ? ', ' + esc(name) : ''}!</h2>
            <div class="bubble" style="background:var(--bubble-q)">${esc(q)}</div>
            <p style="margin-top:.75rem">Your question is on its way to Kirk.${em ? ' If he replies, it will come to ' + esc(em) + '.' : ''}</p>
            <p class="note">Preview only: nothing was sent. On the live site this form would deliver to ASK@KirkVan.com.</p>
            <div class="actions"><a class="btn" href="#answers">Browse answers</a><button class="btn btn-ghost" type="button" data-again>Ask another question</button></div>
          </div>`;
        $('#done').focus();
        announce('Thank you. Your question has been sent.');
        $('[data-again]').addEventListener('click', () => render());
      });
    }
  };

  PAGES.listen = {
    title: 'Listen to Bible FAQ with Kirk Van: Apple, Spotify, YouTube and more',
    desc: 'Listen to Bible FAQ with Kirk Van free on Apple Podcasts, Spotify, YouTube, Amazon Music and other podcast apps, or subscribe by RSS.',
    render() {
      const HP = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>';
      const app = (href, bg, letter, name, sub) => `<a class="app" href="${href}" target="_blank" rel="noopener"><span class="ico" style="background:${bg}" aria-hidden="true">${letter || HP}</span><span><b>${name}</b><small>${sub}</small></span></a>`;
      const more = [['Castbox', 'https://castbox.fm/ch/2029835'], ['iHeart', 'https://www.iheart.com/podcast/256-bible-faq-with-kirk-van-43051572/'], ['Pandora', 'https://www.pandora.com/podcast/bible-faq-with-kirk-van/PC:30750'], ['Player FM', 'https://player.fm/series/bible-faq-with-kirk-van'], ['PodBean', 'https://www.podbean.com/podcast-detail/njqea-8ae28/Bible-FAQ-with-Kirk-Van-Podcast'], ['Podcast Addict', 'https://podplayer.net/?podId=2348111'], ['Podcast Republic', 'https://podcastrepublic.net/podcast/1452885271'], ['RadioPublic', 'https://radiopublic.com/bible-faq-with-kirk-van-6pdova'], ['TuneIn', 'https://tunein.com/radio/Bible-FAQ-with-Kirk-Van-p1205131/']];
      return `
      <div class="wrap">
        <header class="page-head">
          <h1>Listen or watch, wherever you are</h1>
          <p class="lede">Every episode is free. Pick the app you already use and tap Follow or Subscribe so you can come back to it any time.</p>
        </header>
        <h2 style="font-size:1.25rem">Most popular apps</h2>
        <div class="listen-top">
          ${app(LINKS.apple, '#8a2fc4', '', 'Apple Podcasts', 'iPhone, iPad and Mac')}
          ${app(LINKS.spotify, '#117a36', '', 'Spotify', 'Phone, computer or web')}
          ${app(LINKS.youtube, '#c4302b', '', 'YouTube', 'Watch the video episodes')}
          ${app(LINKS.amazon, '#1f3b73', '', 'Amazon Music', 'Alexa and Echo devices too')}
          ${app(LINKS.overcast, '#b85000', '', 'Overcast', 'A favourite iPhone app')}
          ${app(LINKS.audible, '#8f5300', '', 'Audible', 'With your Amazon account')}
        </div>
        <h2 style="font-size:1.25rem">Other apps</h2>
        <ul class="more-apps">${more.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul>
        <h2 style="font-size:1.25rem">Use a different app?</h2>
        <p class="muted">Search for “Bible FAQ with Kirk Van” in it, or paste this feed address:</p>
        <div class="rss"><code id="rss">${LINKS.rss}</code><button class="btn btn-ghost btn-sm" type="button" data-copy="${LINKS.rss}">Copy feed address</button></div>
        <section class="section" aria-labelledby="here-h" style="padding-bottom:0">
          <div class="section-head"><div><h2 id="here-h">Or listen right here</h2><p>The player keeps going while you browse the site.</p></div></div>
          <div class="cards">${EPS.filter((e) => LOCAL[e.num]).map((e) => card(e)).join('')}</div>
        </section>
      </div>`;
    }
  };

  PAGES.study = {
    title: 'God’s Big Picture: free group Bible study | Kirk Van',
    desc: 'A free nine-unit group Bible study based on God’s Big Picture by Vaughan Roberts, with study guides and session videos. Track your progress unit by unit.',
    render() {
      const done = store.get('bfaq-gbp', []);
      return `
      <div class="wrap">
        <header class="page-head book">
          <div>
            <span class="tag">Free group Bible study · 9 units</span>
            <h1 style="margin-top:.7rem">God’s Big Picture</h1>
            <p class="lede">A Bible overview course that traces the story of Scripture from Genesis to Revelation, based on the book of the same name by Vaughan Roberts. It shows how the whole Bible fits together to reveal God’s gracious plan to save the world through Jesus Christ.</p>
            <div class="actions"><a class="btn" href="#unit-1" data-jump="unit-1">Start with Unit 1</a><a class="btn btn-ghost" href="${LINKS.book}" target="_blank" rel="noopener">Get the book ↗</a></div>
          </div>
          <img src="img/gbp-course.jpg" alt="God’s Big Picture course title card" width="640" height="360">
        </header>
        <div class="progress" aria-live="polite"><b id="gbp-count">${done.length} of 9 units complete</b><div class="bar"><i style="width:${(done.length / 9) * 100}%"></i></div><span class="muted ui" style="font-size:.9rem">Your progress is saved on this device.</span></div>
        <div class="side-card" style="margin-bottom:1rem"><h2>Before Unit 1</h2><p>Read the Preface and Introduction of the book. Each unit then has a reading, a printable study guide for your group and a teaching video.</p></div>
        <ol class="units">
          ${UNITS.map(([t, read, pdf, vid], k) => `
          <li class="unit${done.includes(k + 1) ? ' is-done' : ''}" id="unit-${k + 1}">
            <span class="num" aria-hidden="true">${k + 1}</span>
            <div><h3>Unit ${k + 1}: ${t}</h3><p>Read: ${read}</p>
              <div class="links"><a href="https://drive.google.com/file/d/${pdf}/view" target="_blank" rel="noopener">Study guide (PDF) ↗</a><a href="https://www.youtube.com/watch?v=${vid}" target="_blank" rel="noopener">Watch the video ↗</a></div></div>
            <label class="check"><input type="checkbox" data-unit="${k + 1}" ${done.includes(k + 1) ? 'checked' : ''}> Done</label>
          </li>`).join('')}
        </ol>
      </div>`;
    },
    init() {
      $('.units').addEventListener('change', (ev) => {
        const c = ev.target.closest('[data-unit]');
        if (!c) return;
        const u = +c.dataset.unit;
        let done = store.get('bfaq-gbp', []).filter((x) => x !== u);
        if (c.checked) done.push(u);
        store.set('bfaq-gbp', done);
        c.closest('.unit').classList.toggle('is-done', c.checked);
        $('#gbp-count').textContent = `${done.length} of 9 units complete`;
        $('.progress .bar i').style.width = (done.length / 9) * 100 + '%';
      });
      $('[data-jump]').addEventListener('click', (ev) => { ev.preventDefault(); const u = $('#unit-1'); u.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('a', u).focus({ preventScroll: true }); });
    }
  };

  PAGES.devotional = {
    title: 'Kingdom Character: a 90-day devotional by Kirk VanOoteghem',
    desc: 'Kingdom Character is a 90-day devotional series from the Gospels by Kirk VanOoteghem, currently in review for publication.',
    render() {
      return `
      <div class="wrap">
        <div class="devo page-head">
          <img src="img/kingdom-character.jpg" alt="Kingdom Character book cover: purple and gold, with a crown" width="396" height="612">
          <div class="prose">
            <span class="tag">Coming soon · in review for publication</span>
            <h1 style="margin-top:.7rem">Kingdom Character</h1>
            <p class="lede">A 90-day devotional series from the Gospels by Kirk VanOoteghem.</p>
            <p>Each daily devotion features a brief essay spotlighting a passage, principle or theme from a linked chapter in the Gospels.</p>
            <p>The purpose of <i>Kingdom Character</i> is to bring focus to the attributes of true believers while inspiring, encouraging and motivating you in your walk with the Lord.</p>
            <h2>Be the first to know</h2>
            <p>Leave your email and we’ll let you know when it’s published. That’s the only email you’ll get.</p>
            <form class="inline-form" id="notify" novalidate>
              <label class="sr-only" for="notify-email">Email address</label>
              <input id="notify-email" type="email" autocomplete="email" placeholder="you@example.com" required>
              <button class="btn" type="submit">Notify me</button>
            </form>
            <p id="notify-msg" class="muted" aria-live="polite" style="margin-top:.75rem"></p>
          </div>
        </div>
      </div>`;
    },
    init() {
      $('#notify').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const v = $('#notify-email').value.trim();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        $('#notify-email').setAttribute('aria-invalid', !ok);
        $('#notify-msg').textContent = ok ? 'Thank you! You’re on the list. (Preview only: nothing was sent.)' : 'Please enter a complete email address.';
      });
    }
  };

  PAGES.light = {
    title: 'Into His Marvelous Light: a one-hour Bible study on salvation',
    desc: 'Into His Marvelous Light explains God’s plan of salvation in a simple, one-lesson study that takes about an hour. Free in KJV and NIV.',
    render() {
      return `
      <div class="wrap">
        <header class="page-head prose">
          <span class="tag">Free · about one hour</span>
          <h1 style="margin-top:.7rem">Into His Marvelous Light</h1>
          <p class="lede">A Bible study that explains God’s plan of salvation in a simple, one-lesson format. We’re honoured to endorse and share this free resource.</p>
          <p>Whatever your current knowledge of God’s Word, this brief study will be time well spent. Keep a Bible nearby as you go: the study comes in King James Version and New International Version formats, so either translation works well.</p>
          <p>Before you begin, take a moment to ask the Lord to guide you. Let your prayer be King David’s: “Open my eyes so that I can see all the wonderful things in your teachings” (Psalm 119:18, ERV).</p>
          <div class="actions" style="margin-top:1.5rem">
            <a class="btn" href="http://www.intohismarvelouslight.com/resources/InteractivePDF_KJV.pdf" target="_blank" rel="noopener">Open the KJV study (PDF)</a>
            <a class="btn btn-ghost" href="http://www.intohismarvelouslight.com/resources/IHML_NIV_Interactive_PDF.pdf" target="_blank" rel="noopener">Open the NIV study (PDF)</a>
          </div>
          <p class="muted" style="margin-top:1rem;font-size:1rem">No Bible handy? You can read along free at <a href="https://www.biblegateway.com/" target="_blank" rel="noopener">BibleGateway.com</a>.</p>
        </header>
      </div>`;
    }
  };

  PAGES.about = {
    title: 'About Kirk VanOoteghem | Bible FAQ with Kirk Van',
    desc: 'Kirk VanOoteghem is Executive Pastor at River of Life in Muncie, Indiana, an ordained UPCI minister and adjunct instructor at International Bible College at Jerusalem.',
    render() {
      return `
      <div class="wrap">
        <div class="about-grid page-head">
          <div class="kirk-photo bubble"><img src="img/kirk.jpg" alt="Kirk VanOoteghem" width="360" height="450"></div>
          <div class="prose">
            <h1>Hello, I’m Kirk.</h1>
            <p class="lede">Welcome to my website. KirkVan.com is my online hub for sharing the ministry resources I have developed, and occasionally some thoughts in brief written posts and videos.</p>
            <p>Kirk VanOoteghem has been passionately involved in the study of Scripture and in ministry all of his adult life. He serves as Executive Pastor at River of Life in Muncie, Indiana (2004 to present), working mainly in pastoral counselling, Bible teaching and operational oversight. He is also an Adjunct Instructor for International Bible College at Jerusalem (IBCJ).</p>
            <p>He became a licensed minister with the United Pentecostal Church International in 2000 and has been ordained since 2007.</p>
            <p>Kirk is a devoted husband and father. His wife, Tammy, and their three adult children are all actively involved in the church community and ministry. He enjoys studying, teaching and writing, especially in Bible, theology, apologetics and counselling, and is also accomplished in information technology. Away from the desk you’ll find him reading or out in nature on an outdoor adventure.</p>
            <h2>Education</h2>
            <ul class="facts">
              <li><b>PhD (ABD), Theological Studies</b>Columbia Biblical Seminary of Columbia International University</li>
              <li><b>MA, Biblical and Theological Studies</b>Belhaven University</li>
              <li><b>MA, Counseling</b>Ball State University</li>
              <li><b>BS, Education, History and Religious Studies</b>Ball State University</li>
            </ul>
            <h2>Ministries</h2>
            <ul class="facts">
              <li><b><a href="#answers">Bible FAQ with Kirk Van</a></b>A podcast giving brief, thoughtful, biblical answers to listener questions about God, the Bible and the spiritual life.</li>
              <li><b><a href="${LINKS.mm}" target="_blank" rel="noopener">MarriageMoment.org ↗</a></b>Over 100 original articles for protecting and strengthening marriages: biblical principles, practical advice, research and counselling insight.</li>
            </ul>
            <div class="actions"><a class="btn" href="#ask">Ask Kirk a question</a><a class="btn btn-ghost" href="${LINKS.fbKirk}" target="_blank" rel="noopener">Follow on Facebook ↗</a></div>
          </div>
        </div>
      </div>`;
    }
  };

  PAGES.notfound = {
    title: 'Page not found | Bible FAQ with Kirk Van',
    desc: '',
    render() {
      return `<div class="wrap page-head"><h1>That page isn’t here</h1><p class="lede">It may have moved. Try searching the answers instead.</p><div class="actions"><a class="btn" href="#answers">Search answers</a><a class="btn btn-ghost" href="#home">Go home</a></div></div>`;
    }
  };

  /* ---------- router ---------- */
  let cleanup = null;
  let first = true;
  function go(name) { if (location.hash.slice(1) === name) render(); else location.hash = name; }
  function render() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'home';
    let page, key = h;
    const m = /^ep-(\d{3})$/.exec(h);
    if (m) page = episodePage(m[1]);
    else if (PAGES[h] && h !== 'notfound') page = PAGES[h];
    if (!page) {
      if (h !== 'home' && document.getElementById(h)) return; // in-page anchor
      page = PAGES.notfound; key = 'notfound';
    }
    if (cleanup) { cleanup(); cleanup = null; }
    const old = $('#ld-ep'); if (old) old.remove();
    const main = $('#main');
    main.innerHTML = page.render();
    document.title = page.title;
    let md = $('meta[name="description"]'); if (page.desc) md.setAttribute('content', page.desc);
    const navKey = m ? 'answers' : key;
    $$('[data-nav]').forEach((a) => (a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    closeMenu();
    const more = $('.nav-more'); if (more) more.open = false;
    if (page.init) page.init();
    player.syncButtons();
    if (!first) {
      window.scrollTo(0, 0);
      const h1 = $('h1', main);
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
    first = false;
  }

  /* ---------- player ---------- */
  const player = {
    el: $('#player'), audio: $('[data-audio]'), cur: null, speeds: [1, 1.25, 1.5, 1.75, 2], si: 0, lastSave: 0,
    show() {
      if (!this.el.hidden) return;
      this.el.hidden = false;
      requestAnimationFrame(() => {
        this.el.classList.add('on');
        document.documentElement.style.setProperty('--player-h', this.el.offsetHeight + 'px');
      });
    },
    hide() {
      this.audio.pause();
      this.el.classList.remove('on');
      document.documentElement.style.setProperty('--player-h', '0px');
      setTimeout(() => { this.el.hidden = true; }, 260);
    },
    load(num) {
      const e = BYNUM[num];
      this.cur = num;
      this.audio.src = LOCAL[num];
      const link = $('[data-player-link]', this.el);
      link.textContent = `${epLabel(e)}: ${e.title}`;
      link.href = '#ep-' + num;
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({ title: e.title, artist: 'Kirk Van', album: 'Bible FAQ with Kirk Van', artwork: [{ src: 'img/podcast-art.jpg', sizes: '800x800', type: 'image/jpeg' }] });
          navigator.mediaSession.setActionHandler('seekbackward', () => this.skip(-15));
          navigator.mediaSession.setActionHandler('seekforward', () => this.skip(30));
        } catch (err) {}
      }
    },
    play(num, t) {
      if (!LOCAL[num]) return;
      if (this.cur !== num) {
        this.load(num);
        const start = t != null ? t : store.get('bfaq-pos-' + num, 0);
        if (start) this.audio.addEventListener('loadedmetadata', () => { this.audio.currentTime = start; }, { once: true });
      } else if (t != null) {
        this.audio.currentTime = t;
      }
      this.show();
      this.audio.playbackRate = this.speeds[this.si];
      const p = this.audio.play();
      if (p && p.catch) p.catch(() => {});
    },
    toggle(num) {
      if (num && num !== this.cur) return this.play(num);
      if (this.audio.paused) this.play(this.cur); else this.audio.pause();
    },
    skip(d) { this.audio.currentTime = Math.max(0, Math.min((this.audio.duration || 0), this.audio.currentTime + d)); },
    syncButtons() {
      const playing = !this.audio.paused && !!this.cur;
      const main = $('[data-toggle]', this.el);
      main.innerHTML = playing ? ICON.pause : ICON.play;
      main.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      $$('[data-play]').forEach((b) => {
        const me = b.dataset.play === this.cur && playing;
        const isBig = b.classList.contains('btn');
        if (isBig) b.innerHTML = (me ? ICON.pause + 'Pause' : ICON.play + (b.dataset.play === this.cur && this.audio.currentTime > 5 ? 'Resume' : 'Play episode'));
        else b.innerHTML = me ? ICON.pause : ICON.play;
        const lbl = b.getAttribute('aria-label');
        if (lbl) b.setAttribute('aria-label', lbl.replace(/^(Play|Pause)/, me ? 'Pause' : 'Play'));
      });
    }
  };
  (function wirePlayer() {
    const a = player.audio, seek = $('[data-seek]');
    let dragging = false;
    a.addEventListener('play', () => player.syncButtons());
    a.addEventListener('pause', () => player.syncButtons());
    a.addEventListener('loadedmetadata', () => { seek.max = Math.floor(a.duration); $('[data-dur]').textContent = fmt(a.duration); });
    a.addEventListener('timeupdate', () => {
      if (!dragging) seek.value = Math.floor(a.currentTime);
      $('[data-cur]').textContent = fmt(a.currentTime);
      seek.setAttribute('aria-valuetext', `${fmt(a.currentTime)} of ${fmt(a.duration)}`);
      document.dispatchEvent(new CustomEvent('bfaq:time', { detail: { num: player.cur, t: a.currentTime } }));
      const now = Date.now();
      if (now - player.lastSave > 4000) { player.lastSave = now; store.set('bfaq-pos-' + player.cur, Math.floor(a.currentTime)); }
    });
    a.addEventListener('ended', () => { store.set('bfaq-pos-' + player.cur, 0); player.syncButtons(); });
    seek.addEventListener('input', () => { dragging = true; $('[data-cur]').textContent = fmt(seek.value); });
    seek.addEventListener('change', () => { a.currentTime = +seek.value; dragging = false; });
    $('[data-toggle]').addEventListener('click', () => player.toggle());
    $('[data-back]').addEventListener('click', () => player.skip(-15));
    $('[data-fwd]').addEventListener('click', () => player.skip(30));
    $('[data-close]').addEventListener('click', () => player.hide());
    $('[data-speed]').addEventListener('click', (ev) => {
      player.si = (player.si + 1) % player.speeds.length;
      const s = player.speeds[player.si];
      a.playbackRate = s;
      ev.currentTarget.textContent = s + '×';
      ev.currentTarget.setAttribute('aria-label', `Playback speed ${s}x`);
    });
    window.addEventListener('resize', () => { if (!player.el.hidden) document.documentElement.style.setProperty('--player-h', player.el.offsetHeight + 'px'); });
  })();

  /* ---------- global events ---------- */
  function closeMenu() {
    const h = $('.site-head'); h.classList.remove('open');
    $('[data-menu]').setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('click', async (ev) => {
    const t = ev.target;
    const skip = t.closest('[data-skip]');
    if (skip) { ev.preventDefault(); const m = $('#main'); m.focus(); m.scrollIntoView(); return; }
    const pb = t.closest('[data-play]');
    if (pb) { player.toggle(pb.dataset.play); return; }
    const sk = t.closest('[data-seek-to]');
    if (sk) { const [n, s] = sk.dataset.seekTo.split(':'); player.play(n, +s); return; }
    const tp = t.closest('[data-topic]');
    if (tp) { ev.preventDefault(); state.topic = tp.dataset.topic; state.q = ''; go('answers'); return; }
    const so = t.closest('[data-sort]');
    if (so) { state.sort = so.dataset.sort; state.q = ''; state.topic = 'all'; }
    const cl = t.closest('[data-clear]');
    if (cl) { const i = document.getElementById(cl.dataset.clear); i.value = ''; i.dispatchEvent(new Event('input')); i.focus(); return; }
    const cp = t.closest('[data-copy]');
    if (cp) {
      const txt = cp.dataset.copy, orig = cp.textContent;
      let ok = false;
      try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
        const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
      }
      cp.textContent = ok ? 'Copied!' : txt;
      announce(ok ? 'Link copied' : 'Copy this address: ' + txt);
      if (ok) setTimeout(() => { cp.textContent = orig; }, 2000);
      return;
    }
    const mb = t.closest('[data-menu]');
    if (mb) {
      const h = $('.site-head'), open = !h.classList.contains('open');
      h.classList.toggle('open', open); mb.setAttribute('aria-expanded', open);
      if (open) $('#site-nav a').focus();
      return;
    }
    const th = t.closest('[data-theme-toggle]');
    if (th) {
      const root = document.documentElement;
      const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = isDark ? 'light' : 'dark';
      try { localStorage.setItem('bfaq-theme', root.dataset.theme); } catch (e) {}
      syncTheme();
      return;
    }
    const more = $('.nav-more');
    if (more && more.open && !t.closest('.nav-more')) more.open = false;
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const h = $('.site-head');
      if (h.classList.contains('open')) { closeMenu(); $('[data-menu]').focus(); }
      const more = $('.nav-more'); if (more && more.open) { more.open = false; $('summary', more).focus(); }
    }
  });
  function syncTheme() {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $$('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode'));
    $('meta[name="theme-color"]').setAttribute('content', isDark ? '#131518' : '#065FD5');
  }
  // make the dark/light icon match the system choice when nothing is saved
  if (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
  syncTheme();

  /* ---------- boot ---------- */
  fetch('data/episodes.json').then((r) => r.json()).then((list) => {
    EPS = list.sort((a, b) => b.n - a.n);
    EPS.forEach((e) => {
      BYNUM[e.num] = e;
      e._q = norm([e.title, ...e.questions, ...e.topics.map((t) => TOPICS[t]), 'episode ' + e.n, e.num].join(' '));
    });
    window.addEventListener('hashchange', render);
    render();
  }).catch(() => {
    $('#main').innerHTML = '<div class="wrap page-head"><h1>Sorry, something went wrong</h1><p>Please reload the page.</p></div>';
  });
})();
