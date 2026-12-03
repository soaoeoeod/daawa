/* Invitation renderer: envelope → open animation → hero → sections → RSVP. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');
  let D, T, cfgP;

  const DEMO = {
    v: 1, id: 'demo', k: 'wedding', t: 'pearl', n1: 'أحمد', n2: 'سارة', b: 1,
    ay: Occasions.wedding.ay, m: Occasions.wedding.m, h: 'عائلة البلوشي وعائلة الحارثي', cl: Occasions.wedding.cl,
    ev: [{ l: 'حفل الرجال', a: 'm', d: '2027-03-12', tm: '19:30', p: 'قاعة الفرح', ad: 'مسقط — الخوض', mp: 'https://maps.google.com/?q=Muscat' },
         { l: 'حفل النساء', a: 'w', d: '2027-03-13', tm: '20:00', te: '23:59', p: 'قاعة الياسمين', ad: 'مسقط — العذيبة', mp: 'https://maps.google.com/?q=Muscat' }],
    pr: [{ tm: '19:30', x: 'الاستقبال' }, { tm: '20:30', x: 'الزفّة' }, { tm: '21:30', x: 'العشاء' }],
    dc: 'الزي العماني الرسمي', nt: 'نعتذر عن اصطحاب الأطفال', rs: 1, cd: 1, hj: 1, dg: 'l', gc: 2, _pv: 1
  };

  /* ---------- formatting ---------- */
  // Numbers are always shown in English digits (0-9), whatever older invites saved in `dg`.
  const dg = s => String(s);
  function dateParts(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12));
    const f = (loc, o) => { try { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'UTC' }, o)).format(dt); } catch (e) { return ''; } };
    return {
      day: f('ar-OM-u-nu-latn', { weekday: 'long' }),
      date: dg(f('ar-OM-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })),
      hijri: dg(f('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })),
      short: dg(`${d}/${m}/${y}`)
    };
  }
  function fmtTime(t) {
    if (!t) return '';
    let [h, mi] = t.split(':').map(Number);
    const part = h < 12 ? 'صباحاً' : h < 15 ? 'ظهراً' : h < 18 ? 'عصراً' : 'مساءً';
    const h12 = h % 12 || 12;
    return dg(`${h12}:${String(mi).padStart(2, '0')}`) + ' ' + part;
  }
  // `kt` carries a custom occasion name, or the feminine title (e.g. استقبال مولودة)
  const occTitle = () => D.kt || (Occasions[D.k] || {}).title || 'دعوة';
  const evDate = e => new Date(`${e.d}T${e.tm || '00:00'}:00${D.z || '+04:00'}`);

  /* ---------- icons ---------- */
  const I = {
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    dress: '<svg viewBox="0 0 24 24"><path d="M12 4a2 2 0 1 1 2 2c-1 0-2 .8-2 2M12 8l-9 7h18z"/><path d="M5 15v4h14v-4"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.6l1.2-1.2 2 1-.4 1.5c-3.6.3-7.9-4-7.6-7.6l1.5-.4 1 2z"/></svg>'
  };
  const divider = `<div class="divider"><span></span><i></i><span></span></div>`;

  /* ---------- envelope ---------- */
  function wobbly(r, n, seed) {
    let s = seed, R = () => (s = (s * 16807) % 2147483647) / 2147483647, d = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rr = r + (R() - .5) * 6;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * rr).toFixed(1) + ',' + (50 + Math.sin(a) * rr).toFixed(1);
    }
    return d + 'Z';
  }
  function initials() {
    const f = s => (s || '').trim().replace(/^(ال)/, '')[0] || '';
    if (Occasions[D.k] && Occasions[D.k].two && D.n2) return `${f(D.n1)}<tspan font-size="14" dy="-2"> &amp; </tspan><tspan dy="2">${f(D.n2)}</tspan>`;
    return f(D.n1);
  }
  function sealSvg(E) {
    const c = E.seal;
    return `<svg viewBox="-8 -8 116 116"><defs><radialGradient id="sg" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${c[0]}"/><stop offset=".6" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>` +
      `<filter id="sds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".3"/></filter></defs>` +
      `<path d="${wobbly(46, 26, 7)}" fill="url(#sg)" filter="url(#sds)"/><path d="${wobbly(40, 26, 7)}" fill="none" stroke="${c[2]}" stroke-width="1" opacity=".35"/>` +
      `<circle cx="50" cy="50" r="31" fill="none" stroke="${c[2]}" stroke-width="2.2" opacity=".55"/><circle cx="50" cy="50" r="27" fill="none" stroke="${c[0]}" stroke-width=".8" opacity=".9"/>` +
      `<text x="50" y="58" text-anchor="middle" font-size="22" fill="${E.sealText}" style="font-family:var(--f-names)" opacity=".95">${initials()}</text></svg>`;
  }
  function bowSvg(E) {
    const [a, b, c] = E.bow;
    return `<svg viewBox="0 0 200 140"><defs><linearGradient id="bw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>` +
      `<path d="M100,62 C70,20 20,10 22,48 C24,80 70,78 100,66Z" fill="url(#bw)" stroke="${c}" stroke-width="1.5"/>` +
      `<path d="M100,62 C130,20 180,10 178,48 C176,80 130,78 100,66Z" fill="url(#bw)" stroke="${c}" stroke-width="1.5"/>` +
      `<path d="M60,40 C70,50 82,58 98,62 M140,40 C130,50 118,58 102,62" stroke="${c}" stroke-width="1" fill="none" opacity=".6"/>` +
      `<path d="M96,68 C84,90 70,112 58,132 L72,130 L76,138 C88,116 98,94 102,70Z" fill="url(#bw)" stroke="${c}" stroke-width="1.2"/>` +
      `<path d="M104,68 C116,90 130,112 142,132 L128,130 L124,138 C112,116 102,94 98,70Z" fill="url(#bw)" stroke="${c}" stroke-width="1.2"/>` +
      `<rect x="88" y="52" width="24" height="22" rx="8" fill="url(#bw)" stroke="${c}" stroke-width="1.5"/></svg>`;
  }
  function flap(cls, pts, E) {
    const poly = pts.map(p => p.join('% ') + '%').join(',');
    const line = pts.map(p => p.join(',')).join(' ');
    return `<div class="flap ${cls}"><div class="fs" style="clip-path:polygon(${poly})"></div>` +
      `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${line}" fill="none" stroke="${E.line}" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>` +
      '</div>';
  }
  function envelopeHtml() {
    const E = T.envelope;
    const closer = E.closer === 'bow'
      ? `<div class="rib rib-h a"></div><div class="rib rib-h b"></div><div class="rib rib-v a"></div><div class="rib rib-v b"></div><div class="closer bow">${bowSvg(E)}</div>`
      : `<div class="closer seal"><div class="half l">${sealSvg(E)}</div><div class="half r">${sealSvg(E)}</div></div>`;
    return `<div class="env" id="env" role="button" aria-label="افتح الدعوة">
      <div class="env-base"></div>
      ${flap('f-l', [[0, 0], [56, 50], [0, 100]], E)}
      ${flap('f-r', [[100, 0], [44, 50], [100, 100]], E)}
      ${flap('f-b', [[0, 100], [50, 46], [100, 100]], E)}
      ${flap('f-t', [[0, 0], [50, 55], [100, 0]], E)}
      ${T.glow ? '<div class="burst"></div><div class="rays"></div>' : ''}
      ${closer}
      ${D.g ? `<div class="env-to"><small>إلى</small><b>${esc(D.g)}</b></div>` : ''}
      <div class="env-hint">اضغط لفتح الدعوة</div>
    </div>`;
  }

  /* ---------- hero + sections ---------- */
  function visibleEvents() {
    const ga = D.ga;
    return (D.ev || []).filter(e => e.d && (!ga || ga === 'a' || !e.a || e.a === 'a' || e.a === ga));
  }
  function heroHtml(evs) {
    const O = Occasions[D.k] || Occasions.other;
    const two = O.two && D.n2;
    const first = evs[0], dp = first && dateParts(first.d);
    let i = 0; const d = () => `style="--d:${(i++ * .28 + 1.1).toFixed(2)}s"`;
    return `<section class="hero" id="hero">
      <div class="art-wrap ${T.bloom}">${T.hero()}</div>
      <div class="hero-text">
        ${D.b ? `<div class="h-bism rv" ${d()}>بسم الله الرحمن الرحيم</div>` : ''}
        ${D.ay ? (D.ap ? `<div class="h-ayah plain rv" ${d()}>«${esc(D.ay)}»</div>` : `<div class="h-ayah rv" ${d()}>﴿${esc(D.ay)}﴾</div>`) : ''}
        ${D.m ? `<div class="h-intro rv" ${d()}>${nl(D.m)}</div>` : ''}
        <div class="h-names rv" ${d()}>
          <span>${esc(D.n1 || '')}</span>
          ${two ? `<em>&amp;</em><span>${esc(D.n2)}</span>` : ''}
        </div>
        ${D.h ? `<div class="h-hosts rv" ${d()}>${nl(D.h)}</div>` : ''}
        ${dp ? `<div class="h-date rv" ${d()}><span>${dp.day}</span><b dir="ltr">${dp.short}</b><span>${fmtTime(first.tm)}</span></div>` : ''}
      </div>
      <div class="scroll-hint rv" style="--d:${(i * .28 + 1.6).toFixed(2)}s">اسحب للأسفل<i></i></div>
    </section>`;
  }
  function countdownHtml(evs) {
    if (!D.cd || !evs.length) return '';
    return `<section class="sec rv"><h2>العدّ التنازلي</h2>${divider}
      <div class="cd" id="cd">${['ثانية', 'دقيقة', 'ساعة', 'يوم'].map((l, k) => `<div><b data-k="${k}">0</b><span>${l}</span></div>`).join('')}</div></section>`;
  }
  function calLink(e) {
    const s = evDate(e), en = e.te ? new Date(`${e.d}T${e.te}:00${D.z || '+04:00'}`) : new Date(s.getTime() + 3 * 3600e3);
    const f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const title = occTitle() + ' ' + [D.n1, D.n2].filter(Boolean).join(' و');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(s)}/${f(en)}&location=${encodeURIComponent([e.p, e.ad].filter(Boolean).join(' - '))}`;
  }
  function eventsHtml(evs) {
    if (!evs.length) return '';
    return `<section class="sec"><h2 class="rv">${evs.length > 1 ? 'مواعيد الحفل' : 'موعد الحفل'}</h2>${divider}
      ${evs.map(e => { const p = dateParts(e.d); return `<div class="card arch ev rv">
        ${e.l ? `<div class="badge">${esc(e.l)}</div>` : ''}
        <div class="ev-day">${p.day}</div><div class="ev-date">${p.date}</div>
        ${D.hj ? `<div class="ev-hijri">${p.hijri}</div>` : ''}
        <div class="ev-row">${I.clock}<span>${fmtTime(e.tm)}${e.te ? ' — ' + fmtTime(e.te) : ''}</span></div>
        ${e.p ? `<div class="ev-row">${I.pin}<span><b>${esc(e.p)}</b>${e.ad ? `<br><small>${esc(e.ad)}</small>` : ''}</span></div>` : ''}
        <div class="ev-btns">${e.mp ? `<a class="btn" href="${esc(e.mp)}" target="_blank" rel="noopener">${I.pin}الموقع على الخريطة</a>` : ''}
        <a class="btn ghost" href="${calLink(e)}" target="_blank" rel="noopener">${I.cal}أضف للتقويم</a></div></div>`; }).join('')}
    </section>`;
  }
  function programHtml() {
    const pr = (D.pr || []).filter(p => p.x);
    if (!pr.length) return '';
    return `<section class="sec"><h2 class="rv">برنامج الحفل</h2>${divider}
      <div class="tl" id="tl"><div class="tl-line"><i></i></div>
      ${pr.map(p => `<div class="tl-item rv"><span class="dot"></span><b>${fmtTime(p.tm)}</b><p>${esc(p.x)}</p></div>`).join('')}</div></section>`;
  }
  function detailsHtml() {
    if (!D.dc && !D.nt) return '';
    return `<section class="sec"><h2 class="rv">تفاصيل</h2>${divider}<div class="details">
      ${D.dc ? `<div class="card det rv">${I.dress}<small>اللباس</small><b>${nl(D.dc)}</b></div>` : ''}
      ${D.nt ? `<div class="card det rv">${I.info}<small>ملاحظة</small><b>${nl(D.nt)}</b></div>` : ''}</div></section>`;
  }
  function rsvpHtml(evs) {
    if (!D.rs) return '';
    const max = Math.max(1, +D.gc || 1);
    const dl = D.dl ? dateParts(D.dl) : null;
    const many = evs.length > 1;
    return `<section class="sec" id="rsvp"><h2 class="rv">تأكيد الحضور</h2>${divider}
      <div class="card rsvp rv" id="rsvpCard">
        <p class="rs-q">${D.g ? esc(D.g) + '، ' : ''}نسعد بتأكيد حضوركم${dl ? `<br><small>نرجو الرد قبل ${dl.date}</small>` : ''}</p>
        ${D.g ? '' : `<input id="rsName" placeholder="الاسم" maxlength="60">`}
        <div class="seg" id="rsStatus"><button data-v="yes">سأحضر بإذن الله</button><button data-v="no">أعتذر</button></div>
        <div id="rsMore" hidden>
          ${max > 1 ? `<div class="stepper"><span>عدد الأشخاص</span><button data-s="1">${I.plus}</button><b id="rsCount">${dg(1)}</b><button data-s="-1">${I.minus}</button></div>` : ''}
          ${many ? `<div class="seg small" id="rsEvent">${evs.map((e, k) => `<button data-v="${k}">${esc(e.l || 'الحفل ' + (k + 1))}</button>`).join('')}<button data-v="all">الجميع</button></div>` : ''}
        </div>
        <textarea id="rsNote" placeholder="رسالة أو تهنئة (اختياري)" maxlength="200" rows="2"></textarea>
        <button class="btn wide" id="rsSend">إرسال الرد</button>
        <div class="rs-msg" id="rsMsg"></div>
      </div></section>`;
  }
  function closingHtml() {
    const O = Occasions[D.k] || Occasions.other;
    return `<section class="sec closing">
      ${D.cl ? `<p class="cl rv">${nl(D.cl)}</p>` : ''}
      <div class="mono rv">${esc(D.n1 || '')}${O.two && D.n2 ? ' <em>&amp;</em> ' + esc(D.n2) : ''}</div>
      ${divider}</section>`;
  }

  /* ---------- particles ---------- */
  function particles(kind) {
    const cv = $('#fx'), cx = cv.getContext('2d');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let w, h, dpr = Math.min(2, devicePixelRatio || 1);
    const fit = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit(); addEventListener('resize', fit);
    const cols = {
      petals: ['#f2b8b5', '#e99a98', '#f7d3cf', '#fff1ee'], petals2: ['#f7b9cc', '#e2c3f2', '#ffd9e6', '#fff'],
      leaves: ['#9fb595', '#86a17a', '#c3d1b9'], gold: ['#f3d88f', '#e6c06b', '#fff1c4'], sparkle: ['#fff7d6', '#f3e1a2', '#ffffff']
    }[kind] || ['#fff'];
    const N = kind === 'gold' || kind === 'sparkle' ? 46 : 26;
    const P = Array.from({ length: N }, () => mk(true));
    function mk(any) {
      return { x: Math.random() * w, y: any ? Math.random() * h : -20, s: 4 + Math.random() * 7, vy: .35 + Math.random() * .8, vx: (Math.random() - .5) * .4,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * .04, ph: Math.random() * 6.28, c: cols[Math.floor(Math.random() * cols.length)] };
    }
    (function tick(t) {
      cx.clearRect(0, 0, w, h);
      for (const p of P) {
        p.ph += .02; p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * .5; p.r += p.vr;
        if (p.y > h + 20) Object.assign(p, mk(false));
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
        if (kind === 'gold' || kind === 'sparkle') {
          const a = .45 + .55 * Math.abs(Math.sin(p.ph * 1.7)); cx.globalAlpha = a; const r = p.s * .28;
          if (kind === 'sparkle' && p.s > 8) { cx.beginPath(); for (let k = 0; k < 4; k++) { cx.rotate(Math.PI / 2); cx.moveTo(0, 0); cx.quadraticCurveTo(r * .4, r * .4, 0, r * 3); } cx.fill(); }
          else { cx.shadowColor = p.c; cx.shadowBlur = 6; cx.beginPath(); cx.arc(0, 0, r, 0, 6.28); cx.fill(); }
        } else if (kind === 'leaves') {
          cx.globalAlpha = .85; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(p.s, -p.s * .45, p.s * 2, 0); cx.quadraticCurveTo(p.s, p.s * .45, 0, 0); cx.fill();
        } else {
          cx.globalAlpha = .9; cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .62, 0, 0, 6.28); cx.fill();
          cx.globalAlpha = .25; cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-p.s * .3, -p.s * .15, p.s * .4, p.s * .2, 0, 0, 6.28); cx.fill();
        }
        cx.restore();
      }
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- behaviours ---------- */
  function startCountdown(evs) {
    const el = $('#cd'); if (!el) return;
    const target = evs.map(evDate).filter(d => !isNaN(d)).sort((a, b) => a - b)[0];
    const B = [...el.querySelectorAll('b')];
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = [s % 60, Math.floor(s / 60) % 60, Math.floor(s / 3600) % 24, Math.floor(s / 86400)];
      B.forEach(b => { const n = dg(v[b.dataset.k]); if (b.textContent !== n) { b.textContent = n; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); } });
    };
    tick(); setInterval(tick, 1000);
  }
  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
    document.querySelectorAll('.content .rv').forEach(el => io.observe(el));
    const tl = $('#tl');
    if (tl) {
      const items = [...tl.querySelectorAll('.tl-item')];
      const upd = () => {
        const r = tl.getBoundingClientRect(), mid = innerHeight * .6;
        const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
        tl.style.setProperty('--p', p);
        items.forEach(it => it.classList.toggle('on', it.getBoundingClientRect().top < mid));
      };
      addEventListener('scroll', upd, { passive: true }); upd();
    }
  }
  function loadCfg() {
    return cfgP || (cfgP = fetch('config.json', { cache: 'no-store' }).then(r => r.json()).catch(() => ({})));
  }
  async function loadCard(id, key) {
    const fb = (await loadCfg()).firebase || {};
    if (!fb.projectId || !fb.apiKey) throw new Error('nocfg');
    const base = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/(default)/documents/cards/${encodeURIComponent(id)}`;
    const get = async u => { const r = await fetch(`${u}?key=${fb.apiKey}`); if (!r.ok) throw new Error('http' + r.status); return (await r.json()).fields || {}; };
    const [card, gst] = await Promise.all([get(base), key ? get(`${base}/guests/${encodeURIComponent(key)}`).catch(() => null) : null]);
    const d = JSON.parse(card.p.stringValue);
    if (gst) {
      const s = k => (gst[k] && gst[k].stringValue) || '';
      Object.assign(d, { g: s('g'), ga: s('ga'), gk: s('gk'), gc: +((gst.gc && gst.gc.integerValue) || 0) });
    }
    return d;
  }
  function setupRsvp(evs) {
    const card = $('#rsvpCard'); if (!card) return;
    const key = 'rsvp:' + D.id;
    let st = null, count = 1, ev = evs.length > 1 ? null : 0;
    const max = Math.max(1, +D.gc || 1);
    const msg = (t, ok) => { const m = $('#rsMsg'); m.innerHTML = t; m.className = 'rs-msg ' + (ok ? 'ok' : 'err'); };
    card.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.closest('#rsStatus')) { st = b.dataset.v; [...b.parentNode.children].forEach(x => x.classList.toggle('on', x === b)); $('#rsMore').hidden = st !== 'yes'; }
      if (b.closest('#rsEvent')) { ev = b.dataset.v; [...b.parentNode.children].forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.s) { count = Math.max(1, Math.min(max, count + +b.dataset.s)); $('#rsCount').textContent = dg(count); }
    });
    const prev = JSON.parse(localStorage.getItem(key) || 'null');
    if (prev) msg(`${I.check} تم استلام ردّكم سابقاً — يمكنكم تعديله وإرساله من جديد`, true);
    $('#rsSend').addEventListener('click', async () => {
      const name = D.g || ($('#rsName') && $('#rsName').value.trim());
      if (!name) return msg('فضلاً اكتب الاسم');
      if (!st) return msg('فضلاً اختر: سأحضر أو أعتذر');
      if (st === 'yes' && evs.length > 1 && ev === null) return msg('فضلاً اختر الحفل');
      const evLabel = ev === null || ev === 'all' ? (ev === 'all' ? 'الجميع' : '') : (evs[ev].l || '');
      const evAud = ev === null || ev === 'all' ? 'a' : (evs[ev].a || 'a');
      const note = $('#rsNote').value.trim().slice(0, 200);
      if (D._pv) return msg('هذه معاينة — الرد لا يُرسل', true);
      const btn = $('#rsSend'); btn.disabled = true; btn.textContent = 'جارٍ الإرسال…';
      try {
        const cfg = await loadCfg(), fb = cfg.firebase || {};
        if (!fb.projectId || !fb.apiKey) throw new Error('nocfg');
        let rid = D.gk || localStorage.getItem('rid:' + D.id);
        if (!rid) { rid = 'w' + Math.random().toString(36).slice(2, 12); localStorage.setItem('rid:' + D.id, rid); }
        const fields = {
          name: { stringValue: name.slice(0, 60) }, status: { stringValue: st }, count: { integerValue: String(st === 'yes' ? count : 0) },
          event: { stringValue: evLabel.slice(0, 40) }, aud: { stringValue: D.ga || evAud }, note: { stringValue: note },
          guestKey: { stringValue: D.gk || '' }, at: { timestampValue: new Date().toISOString() }
        };
        const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/(default)/documents/invites/${encodeURIComponent(D.id)}/rsvps/${rid}?key=${fb.apiKey}`;
        const r = await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
        if (!r.ok) throw new Error('http' + r.status);
        localStorage.setItem(key, JSON.stringify({ st, count, at: Date.now() }));
        msg(`${I.check} ${st === 'yes' ? 'شكراً لكم، تم تأكيد حضوركم — بانتظاركم' : 'شكراً لكم، وصلنا اعتذاركم'}`, true);
      } catch (err) {
        if (D.ph) {
          const t = `${name}: ${st === 'yes' ? 'سأحضر بإذن الله' + (count > 1 ? ` (${count} أشخاص)` : '') : 'أعتذر عن الحضور'}${evLabel ? ' — ' + evLabel : ''}${note ? '\n' + note : ''}`;
          msg(`لم نتمكن من الإرسال مباشرة. <a href="https://wa.me/${D.ph}?text=${encodeURIComponent(t)}" target="_blank">أرسل الرد عبر الواتساب</a>`);
        } else msg('تعذّر إرسال الرد، حاول مرة أخرى');
      }
      btn.disabled = false; btn.textContent = 'إرسال الرد';
    });
  }
  function musicBtn() {
    const mu = D.mu === 'off' ? '' : (D.mu || T.music);
    if (!mu) return;
    const b = document.createElement('button');
    b.className = 'music-btn'; b.setAttribute('aria-label', 'الموسيقى');
    const set = () => { b.innerHTML = Music.playing ? I.note : I.mute; b.classList.toggle('on', Music.playing); };
    b.onclick = () => { Music.playing ? Music.stop() : Music.start(mu); set(); };
    document.body.appendChild(b);
    return () => { Music.start(mu); set(); };
  }

  /* ---------- main ---------- */
  async function main() {
    const qs = new URLSearchParams(location.search);
    if (qs.get('c')) {
      // short link: read the invite (and this guest's details) from Firebase
      try { D = await loadCard(qs.get('c'), qs.get('g')); } catch (e) {
        document.body.innerHTML = '<p class="fail">تعذّر تحميل الدعوة، تأكد من الاتصال بالإنترنت ثم أعد فتح الرابط</p>'; return;
      }
    } else {
      try { D = await Codec.decode(location.hash); } catch (e) {
        document.body.innerHTML = '<p class="fail">يرجى تحديث المتصفح لفتح الدعوة</p>'; return;
      }
    }
    D = D || DEMO;
    T = Themes[D.t] || Themes.pearl;
    const app = $('#app');
    const v = T.vars, F = T.fonts, E = T.envelope;
    const st = app.style;
    Object.entries({ ink: v.ink, accent: v.accent, soft: v.soft, 'hero-ink': v.heroInk, 'sec-bg': v.secBg, card: v.card, line: v.line, btn: v.btn, 'btn-ink': v.btnInk,
      'env-base': E.base, 'env-flap': E.flap, 'env-flap2': E.flap2, 'env-pat': patternCss(E.pattern, E.patternColor) })
      .forEach(([k, val]) => st.setProperty('--' + k, val));
    st.setProperty('--f-names', `'${F.names}', 'Amiri', serif`);
    st.setProperty('--f-title', `'${F.title}', 'Amiri', serif`);
    st.setProperty('--f-body', `'${F.body}', 'Amiri', system-ui, sans-serif`);
    if (E.bow) { st.setProperty('--rib', E.bow[1]); st.setProperty('--rib2', E.bow[0]); }
    app.className = 'th-' + (D.t || 'pearl') + (v.gold ? ' gold' : '');
    document.title = [occTitle(), D.n1, D.n2].filter(Boolean).join(' • ');

    const evs = visibleEvents();
    app.innerHTML = heroHtml(evs) + `<main class="content">${countdownHtml(evs)}${eventsHtml(evs)}${programHtml()}${detailsHtml()}${rsvpHtml(evs)}${closingHtml()}</main><canvas id="fx"></canvas>` + (D._skip ? '' : envelopeHtml());
    const playMusic = musicBtn();
    startCountdown(evs); reveal(); setupRsvp(evs);
    document.querySelectorAll('a[target=_blank]').forEach(a => a.addEventListener('click', e => {
      try { if (parent !== window && parent.Native) { e.preventDefault(); parent.Native.openUrl(a.href); } } catch (_) {}
    }));

    const go = () => {
      document.body.classList.add('opened'); $('#hero').classList.add('live');
      particles(T.particles);
    };
    if (D._skip) { go(); return; }
    document.body.classList.add('locked');
    const env = $('#env');
    let done = false;
    env.addEventListener('click', () => {
      if (done) return; done = true;
      env.classList.add('open');
      if (playMusic) playMusic();
      setTimeout(go, 700);
      setTimeout(() => { env.remove(); document.body.classList.remove('locked'); }, 2600);
    });
  }
  addEventListener('hashchange', () => location.reload());
  main();
})();
