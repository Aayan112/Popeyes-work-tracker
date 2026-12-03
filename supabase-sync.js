/* Popeyes Work Tracker — Supabase layer
   Auth (email/password, persistent session), cloud persistence (CRUD against
   Postgres with RLS), one-time localStorage migration, cross-device sync.

   The app keeps working on its in-memory state object `S` exactly as before.
   save() now calls WTSync.queue(), which diffs S against the last state known
   to be in the database and sends only the changed rows (upsert / delete). */
(function () {
  'use strict';

  var CFG = window.WT_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;

  /* ------------------------------------------------------------------ */
  /* Table specs: primary-key columns (user_id is always the first one)  */
  /* ------------------------------------------------------------------ */
  var TABLES = ['user_settings', 'shifts', 'hourly_rates', 'holidays', 'other_deductions',
    'actual_pay', 'checklist_items', 'stations', 'monthly_salaries'];
  var PK = {
    user_settings: ['user_id'],
    shifts: ['user_id', 'id'],
    hourly_rates: ['user_id', 'effective_date'],
    holidays: ['user_id', 'holiday_date', 'name'],
    other_deductions: ['user_id', 'id'],
    actual_pay: ['user_id', 'cutoff'],
    checklist_items: ['user_id', 'id'],
    stations: ['user_id', 'name'],
    monthly_salaries: ['user_id', 'month']
  };
  /* tables whose key columns are free text → delete one row at a time (safe quoting) */
  var DEL_EACH = { holidays: 1, stations: 1, user_settings: 1 };

  var SCALARS = [ /* S key → user_settings column */
    ['sp', 'special_premium'], ['rp', 'regular_premium'], ['b', 'premium_hours_basis'],
    ['otp', 'overtime_premium'], ['nd', 'night_diff'], ['ld', 'deduct_late', 'bool'],
    ['ldm', 'late_migrated'], ['p1', 'payday_first'], ['p2', 'payday_second'],
    ['dd', 'show_deductions', 'bool'], ['sss', 'sss_rate'], ['ph', 'philhealth_rate'],
    ['phm', 'philhealth_min'], ['pi', 'pagibig'], ['hmo', 'hmo'], ['bk', 'last_backup', 'null'],
    ['asean', 'asean_added'], ['clv', 'checklist_version']
  ];
  var KNOWN_S = { act: 1, cl: 1, od: 1, rt: 1, hol: 1, sh: 1, stns: 1, ms: 1 };
  SCALARS.forEach(function (a) { KNOWN_S[a[0]] = 1; });
  var KNOWN_SH = { id: 1, d: 1, i: 1, o: 1, h: 1, k: 1, ot: 1, ai: 1, s: 1, f: 1, off: 1, abs: 1, dec: 1, dt: 1, col: 1 };

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/, MONTH_RE = /^\d{4}-\d{2}$/;

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */
  var sb = null, uid = null, userEmail = '';
  var loaded = false, loadP = null, snap = null, meta = { lm: null };
  var mut = 0, qT = null, flushP = null, flushAgain = false;
  var status = 'idle', retryT = null, retryN = 0, lastSync = null, lastFlushDone = 0;
  var chan = null, pollT = null, pullT = null, pulling = false, pendingPull = false;
  var recovering = false, explicitOut = false, pendingArchive = false, skippedWarned = false;
  var lastSkipped = [], lastEmail = '', DEF = null;

  var num = function (v) { return v == null || v === '' || !isFinite(+v) ? null : +v; };
  var jstr = JSON.stringify;

  /* ------------------------------------------------------------------ */
  /* Row mapping: S  <->  database rows                                   */
  /* ------------------------------------------------------------------ */
  function ensureIds(s) {
    var seen = {};
    function fix(list, scope) {
      (list || []).forEach(function (x) {
        if (!x) return;
        var id = +x.id;
        if (!isFinite(id) || id <= 0 || seen[scope + id]) id = newId();
        x.id = id; seen[scope + id] = 1;
      });
    }
    fix(s.sh, 's'); fix(s.cl, 'c');
    Object.keys(s.od || {}).forEach(function (cs) { fix(s.od[cs], 'o'); });   /* unique across all cut-offs */
  }

  function toRows(s) {
    ensureIds(s);
    var D = DEF || (DEF = seed()), R = {}, skipped = [], u = uid;
    TABLES.forEach(function (t) { R[t] = new Map(); });
    var put = function (t, row) { R[t].set(PK[t].map(function (c) { return row[c]; }).join('|'), { j: jstr(row), row: row }); };

    var st = { user_id: u }, extra = {};
    SCALARS.forEach(function (a) {
      var v = s[a[0]]; if (v == null) v = D[a[0]];
      if (a[2] === 'bool') v = !!v;
      else if (a[2] === 'null') v = (typeof v === 'string' && DATE_RE.test(v)) ? v : null;
      else { v = num(v); if (v == null) v = num(D[a[0]]); if (v == null) v = a[0] === 'asean' || a[0] === 'clv' ? 1 : 0; }
      st[a[1]] = v;
    });
    Object.keys(s).forEach(function (k) { if (!KNOWN_S[k]) extra[k] = s[k]; });
    st.extra = extra; st.legacy_migrated_at = meta.lm || null;
    put('user_settings', st);

    (s.sh || []).forEach(function (x) {
      if (!x || !DATE_RE.test(x.d || '')) { skipped.push('shift ' + (x && x.d)); return; }
      var ex = {}; Object.keys(x).forEach(function (k) { if (!KNOWN_SH[k]) ex[k] = x[k]; });
      put('shifts', {
        user_id: u, id: x.id, shift_date: x.d, time_in: num(x.i), time_out: num(x.o),
        hours: num(x.h) || 0, break_hours: num(x.k) || 0, overtime_hours: num(x.ot) || 0,
        actual_in_min: num(x.ai) == null ? null : Math.round(num(x.ai)),
        station: x.s || '', holiday_override: ['S', 'R', 'N'].indexOf(x.f) >= 0 ? x.f : '',
        is_day_off: !!x.off, is_absent: !!x.abs, day_off_choice: x.dec || null, date_type: x.dt || null,
        collapsed: x.col == null ? null : (x.col ? 1 : 0), extra: ex
      });
    });
    (s.rt || []).forEach(function (x) {
      if (!x || !DATE_RE.test(x.d || '') || num(x.r) == null) { skipped.push('rate ' + (x && x.d)); return; }
      put('hourly_rates', { user_id: u, effective_date: x.d, rate: +x.r });
    });
    (s.hol || []).forEach(function (x) {
      if (!x || !DATE_RE.test(x.d || '') || !x.n) { skipped.push('holiday ' + (x && x.d)); return; }
      put('holidays', { user_id: u, holiday_date: x.d, name: String(x.n), type: x.t === 'Regular' ? 'Regular' : 'Special' });
    });
    Object.keys(s.od || {}).forEach(function (cs) {
      (s.od[cs] || []).forEach(function (x) {
        if (!DATE_RE.test(cs) || num(x.a) == null) { skipped.push('deduction ' + cs); return; }
        put('other_deductions', { user_id: u, id: x.id, cutoff: cs, name: String(x.n || 'Other deduction'), amount: +x.a });
      });
    });
    Object.keys(s.act || {}).forEach(function (cs) {
      if (!DATE_RE.test(cs) || num(s.act[cs]) == null) { skipped.push('actual ' + cs); return; }
      put('actual_pay', { user_id: u, cutoff: cs, amount: +s.act[cs] });
    });
    (s.cl || []).forEach(function (x, i) {
      if (!x || !String(x.t || '').trim()) { skipped.push('checklist item'); return; }
      put('checklist_items', { user_id: u, id: x.id, text: String(x.t), checked: !!x.c, position: i });
    });
    (s.stns || []).forEach(function (n, i) {
      if (!n) return;
      put('stations', { user_id: u, name: String(n), position: i });
    });
    Object.keys(s.ms || {}).forEach(function (k) {
      if (!MONTH_RE.test(k) || num(s.ms[k]) == null) { skipped.push('salary ' + k); return; }
      put('monthly_salaries', { user_id: u, month: k, amount: +s.ms[k] });
    });
    lastSkipped = skipped;
    return R;
  }

  /* server rows ({table: [rows]}) → S */
  function fromRows(data) {
    var D = DEF || (DEF = seed()), s = {}, st = (data.user_settings || [])[0] || {};
    SCALARS.forEach(function (a) {
      var v = st[a[1]];
      if (a[2] === 'bool') s[a[0]] = v == null ? D[a[0]] : !!v;
      else if (a[2] === 'null') { if (v) s[a[0]] = v; }
      else s[a[0]] = v == null ? D[a[0]] : +v;
    });
    var ex = st.extra || {}; Object.keys(ex).forEach(function (k) { if (!(k in s)) s[k] = ex[k]; });

    s.sh = (data.shifts || []).map(function (r) {
      var x = { id: +r.id, d: r.shift_date, i: r.time_in, o: r.time_out, h: +r.hours, k: +r.break_hours, ot: +r.overtime_hours, s: r.station || '', f: r.holiday_override || '' };
      if (r.actual_in_min != null) x.ai = +r.actual_in_min;
      if (r.is_day_off) x.off = 1;
      if (r.is_absent) x.abs = 1;
      if (r.day_off_choice) x.dec = r.day_off_choice;
      if (r.date_type) x.dt = r.date_type;
      if (r.collapsed != null) x.col = +r.collapsed;
      var e = r.extra || {}; Object.keys(e).forEach(function (k) { if (!(k in x)) x[k] = e[k]; });
      return x;
    });
    s.rt = (data.hourly_rates || []).map(function (r) { return { d: r.effective_date, r: +r.rate }; });
    s.hol = (data.holidays || []).map(function (r) { return { d: r.holiday_date, n: r.name, t: r.type }; });
    s.od = {};
    (data.other_deductions || []).forEach(function (r) { (s.od[r.cutoff] = s.od[r.cutoff] || []).push({ id: +r.id, n: r.name, a: +r.amount }); });
    s.act = {}; (data.actual_pay || []).forEach(function (r) { s.act[r.cutoff] = +r.amount; });
    s.cl = (data.checklist_items || []).slice().sort(function (a, b) { return a.position - b.position || a.id - b.id; })
      .map(function (r) { return { id: +r.id, t: r.text, c: !!r.checked }; });
    s.stns = (data.stations || []).slice().sort(function (a, b) { return a.position - b.position; }).map(function (r) { return r.name; });
    s.ms = {}; (data.monthly_salaries || []).forEach(function (r) { s.ms[r.month] = +r.amount; });
    s.clv = 1;
    return norm(s);
  }

  /* ------------------------------------------------------------------ */
  /* Network helpers                                                      */
  /* ------------------------------------------------------------------ */
  var ORDER = {
    user_settings: ['user_id'], shifts: ['id'], hourly_rates: ['effective_date'],
    holidays: ['holiday_date', 'name'], other_deductions: ['id'], actual_pay: ['cutoff'],
    checklist_items: ['id'], stations: ['name'], monthly_salaries: ['month']
  };
  async function fetchAll(t) {
    var out = [], from = 0, PAGE = 1000;
    for (;;) {
      var q = sb.from(t).select('*');
      ORDER[t].forEach(function (c) { q = q.order(c); });
      var r = await q.range(from, from + PAGE - 1);
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < PAGE) break;
      from += PAGE;
    }
    return out;
  }
  async function pullAll() {
    var res = await Promise.all(TABLES.map(fetchAll)), d = {};
    TABLES.forEach(function (t, i) { d[t] = res[i]; });
    return d;
  }
  function emptySnap() { var m = {}; TABLES.forEach(function (t) { m[t] = new Map(); }); return m; }

  function friendly(e) {
    var m = String((e && (e.message || e.error_description)) || e || ''), c = e && (e.status || e.code);
    if (/Invalid login credentials/i.test(m)) return 'Wrong email or password.';
    if (/Email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox for the link.';
    if (/already registered|already been registered/i.test(m)) return 'An account with this email already exists. Try signing in.';
    if (/rate limit|too many|429/i.test(m) || c === 429) return 'Too many attempts. Please wait a minute and try again.';
    if (/Failed to fetch|NetworkError|Load failed|network|timeout/i.test(m)) return 'Can’t reach the server. Check your internet connection and try again.';
    if (/same password|different from the old/i.test(m)) return 'Choose a password you haven’t used before.';
    if (/Password should be|weak/i.test(m)) return m;
    if (/JWT|expired|401|PGRST301/i.test(m) || c === 401) return 'Your session expired. Please sign in again.';
    if (/row-level security|42501/i.test(m) || c === 403) return 'Permission denied by the database. Make sure schema.sql was run.';
    return m || 'Something went wrong. Please try again.';
  }
  var isAuthErr = function (e) { var m = String((e && e.message) || ''); return (e && (e.status === 401 || e.code === 'PGRST301' || e.code === 'PGRST303')) || /JWT/i.test(m); };

  /* ------------------------------------------------------------------ */
  /* Saving: diff S against snapshot, send changed rows                   */
  /* ------------------------------------------------------------------ */
  function queue() {
    if (!loaded || !uid) return;
    mut++;
    clearTimeout(qT);
    setStatus(navigator.onLine === false ? 'offline' : 'saving');
    qT = setTimeout(flush, 350);
  }

  function flush() {
    clearTimeout(qT); qT = null;
    if (!loaded || !uid) return Promise.resolve(true);
    if (flushP) { flushAgain = true; return flushP; }
    flushP = (async function () {
      var ok = true;
      try {
        do { clearTimeout(qT); qT = null; flushAgain = false; ok = await flushOnce(); if (!ok) break; } while (flushAgain || qT);
      } catch (e) { ok = false; console.error('[sync]', e); onFail(e); }
      finally { flushP = null; }
      if (ok) {
        retryN = 0; clearTimeout(retryT); lastSync = new Date(); lastFlushDone = Date.now();
        setStatus('synced');
        if (pendingArchive) { pendingArchive = false; archiveLegacy(); }
        if (pendingPull) schedulePull(300);
      }
      return ok;
    })();
    return flushP;
  }

  async function flushOnce() {
    if (navigator.onLine === false) { setStatus('offline'); return false; }
    var cur = toRows(S), failed = null;
    if (lastSkipped.length && !skippedWarned) {
      skippedWarned = true;
      toast('Some entries were skipped', lastSkipped.length + ' invalid item' + (lastSkipped.length > 1 ? 's' : '') + ' could not be saved.', 'err');
    }
    for (var ti = 0; ti < TABLES.length; ti++) {
      var t = TABLES[ti], a = cur[t], b = snap[t] || (snap[t] = new Map()), up = [], del = [];
      a.forEach(function (v, k) { var o = b.get(k); if (!o || o.j !== v.j) up.push([k, v]); });
      b.forEach(function (v, k) { if (!a.has(k)) del.push([k, v]); });
      if (!up.length && !del.length) continue;
      try {
        for (var i = 0; i < up.length; i += 500) {
          var chunk = up.slice(i, i + 500);
          var r = await sb.from(t).upsert(chunk.map(function (p) { return p[1].row; }), { onConflict: PK[t].join(',') });
          if (r.error) throw r.error;
          chunk.forEach(function (p) { b.set(p[0], p[1]); });
        }
        if (DEL_EACH[t]) {
          for (var j = 0; j < del.length; j++) {
            var m = {}; PK[t].forEach(function (c) { m[c] = del[j][1].row[c]; });
            var d1 = await sb.from(t).delete().match(m);
            if (d1.error) throw d1.error;
            b.delete(del[j][0]);
          }
        } else {
          var col = PK[t][1];
          for (var q = 0; q < del.length; q += 100) {
            var dc = del.slice(q, q + 100);
            var d2 = await sb.from(t).delete().eq('user_id', uid).in(col, dc.map(function (p) { return p[1].row[col]; }));
            if (d2.error) throw d2.error;
            dc.forEach(function (p) { b.delete(p[0]); });
          }
        }
      } catch (e) { failed = e; console.error('[sync] ' + t, e); }
    }
    if (failed) { onFail(failed); return false; }
    return true;
  }

  async function onFail(e) {
    retryN++;
    setStatus(navigator.onLine === false ? 'offline' : 'error');
    if (isAuthErr(e)) {
      try { var r = await sb.auth.refreshSession(); if (r && r.data && r.data.session) { retryT = setTimeout(flush, 500); return; } } catch (x) { }
      toast('Session expired', 'Sign in again to keep saving. Your changes are kept on this screen.', 'err');
      showReauth(); return;
    }
    if (retryN === 1 || retryN % 5 === 0) toast('Couldn’t save your changes', friendly(e) + ' We’ll keep trying.', 'err');
    clearTimeout(retryT);
    retryT = setTimeout(flush, [3000, 10000, 30000, 60000][Math.min(retryN - 1, 3)]);
  }

  /* ------------------------------------------------------------------ */
  /* Status UI                                                            */
  /* ------------------------------------------------------------------ */
  function setStatus(s) {
    status = s;
    var bar = $('syncbar');
    if (bar) {
      var show = s === 'error' || s === 'offline';
      bar.hidden = !show;
      if (show) {
        $('syncmsg').textContent = s === 'offline' ? 'You’re offline. Changes will sync when you reconnect.' : 'Changes not saved yet. Retrying…';
        $('syncretry').hidden = s === 'offline';
      }
    }
    renderAcct();
  }
  function renderAcct() {
    var em = $('acct_em'), st = $('acct_st'), bt = $('acct_sync');
    if (!em) return;
    em.textContent = userEmail ? 'Signed in as ' + userEmail : 'Not signed in';
    var label = { saving: 'Saving…', synced: 'All changes saved', error: 'Not saved yet — retrying', offline: 'Offline — will sync later', idle: lastSync ? 'All changes saved' : 'Connected' }[status] || '';
    var t = lastSync && (status === 'synced' || status === 'idle') ? ' · ' + lastSync.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';
    st.textContent = label + t; st.setAttribute('data-s', status);
    if (bt) bt.disabled = status === 'saving';
  }

  /* ------------------------------------------------------------------ */
  /* Pull (cross-device sync)                                             */
  /* ------------------------------------------------------------------ */
  function userBusy() {
    try {
      if (typeof editId !== 'undefined' && editId != null) return true;
      if (typeof dr !== 'undefined' && dr) return true;
      if (typeof ed !== 'undefined' && ed != null) return true;
      var a = document.activeElement;
      if (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && a.closest && a.closest('#codet,#m13d')) return true;
    } catch (e) { }
    return false;
  }
  function schedulePull(ms) { clearTimeout(pullT); pullT = setTimeout(function () { pullRemote(); }, ms == null ? 800 : ms); }

  async function pullRemote(force) {
    if (!loaded || !uid || pulling) return false;
    if (flushP || qT || status === 'error') { pendingPull = true; return false; }
    if (navigator.onLine === false) return false;
    if (userBusy() && !force) { pendingPull = true; clearTimeout(pullT); pullT = setTimeout(pullRemote, 4000); return false; }
    pulling = true; var stamp = mut;
    try {
      var data = await pullAll();
      if (stamp !== mut || flushP || qT) { pendingPull = true; return false; }
      var S2 = fromRows(data), rows2 = toRows(S2);
      var same = TABLES.every(function (t) {
        var a = rows2[t], b = snap[t]; if (a.size !== b.size) return false;
        var ok = true; a.forEach(function (v, k) { var o = b.get(k); if (!o || o.j !== v.j) ok = false; }); return ok;
      });
      if (same) { lastSync = new Date(); renderAcct(); return true; }
      if (userBusy() && !force) { pendingPull = true; clearTimeout(pullT); pullT = setTimeout(pullRemote, 4000); return false; }
      pendingPull = false; S = S2; snap = rows2; lastSync = new Date();
      render(); renderAcct();
      toast('Updated from another device', 'Your latest data was loaded.');
      return true;
    } catch (e) {
      console.error('[pull]', e);
      if (force) toast('Couldn’t refresh', friendly(e), 'err');
      return false;
    } finally { pulling = false; }
  }

  function subscribe() {
    unsubscribe();
    try {
      chan = sb.channel('wt-' + uid);
      TABLES.forEach(function (t) {
        chan.on('postgres_changes', { event: '*', schema: 'public', table: t, filter: 'user_id=eq.' + uid }, function () {
          if (Date.now() - lastFlushDone < 2500) return;   /* echo of our own write */
          schedulePull(900);
        });
      });
      chan.subscribe();
    } catch (e) { console.warn('[realtime]', e); }
    clearInterval(pollT);
    pollT = setInterval(function () { if (!document.hidden) pullRemote(); }, 60000);   /* fallback if realtime is off */
  }
  function unsubscribe() {
    clearInterval(pollT); clearTimeout(pullT);
    if (chan) { try { sb.removeChannel(chan); } catch (e) { } chan = null; }
  }

  /* ------------------------------------------------------------------ */
  /* localStorage → Supabase migration (idempotent, no duplicates)        */
  /* ------------------------------------------------------------------ */
  function readLegacy() {
    try { if (localStorage.getItem(K) == null) return null; return loadLegacy(); } catch (e) { return null; }
  }
  function archiveLegacy() {
    try {
      var raw = localStorage.getItem(K); if (raw == null) return;
      localStorage.setItem(K + '_migrated_' + uid, raw);   /* kept as a safety copy */
      localStorage.removeItem(K);
    } catch (e) { }
  }
  var shSig = function (x) { return [x.d, x.i == null ? '' : x.i, x.o == null ? '' : x.o, +x.h || 0, +x.k || 0, +x.ot || 0, x.ai == null ? '' : x.ai, x.s || '', x.f || '', x.off ? 1 : 0, x.abs ? 1 : 0].join('|'); };

  function mergeLegacy(L, accountExisted) {
    var c = { sh: 0, rt: 0, hol: 0, cl: 0, od: 0, other: 0 };
    ['sh', 'rt', 'hol', 'cl'].forEach(function (k) { if (!Array.isArray(L[k])) L[k] = []; });
    L.act = L.act || {}; L.od = L.od || {}; L.ms = L.ms || {}; L.stns = L.stns || [];
    if (!accountExisted) {            /* brand-new account: adopt the device data as-is */
      S = L; c.sh = L.sh.length; c.rt = L.rt.length; c.hol = L.hol.length; c.cl = L.cl.length;
      Object.keys(L.od).forEach(function (k) { c.od += L.od[k].length; });
      return c;
    }
    /* account already has data (e.g. migrated from another device): add only what is missing */
    var legacyIds = {}; L.sh.forEach(function (x) { legacyIds[x.id] = 1; });
    var byId = {}, avail = {};
    S.sh.forEach(function (x) { byId[x.id] = x; if (!legacyIds[x.id]) { var g = shSig(x); avail[g] = (avail[g] || 0) + 1; } });
    L.sh.forEach(function (x) {
      var g = shSig(x);
      if (byId[x.id]) { if (shSig(byId[x.id]) === g) return; x.id = newId(); }
      else if (avail[g] > 0) { avail[g]--; return; }
      S.sh.push(x); byId[x.id] = x; c.sh++;
    });
    L.rt.forEach(function (x) { if (!S.rt.some(function (r) { return r.d === x.d; })) { S.rt.push(x); c.rt++; } });
    L.hol.forEach(function (x) { if (!S.hol.some(function (h) { return h.d === x.d && h.n === x.n; })) { S.hol.push(x); c.hol++; } });
    Object.keys(L.od).forEach(function (cs) {
      var have = {}; (S.od[cs] || []).forEach(function (x) { var g = x.n + '|' + x.a; have[g] = (have[g] || 0) + 1; });
      L.od[cs].forEach(function (x) {
        var g = x.n + '|' + x.a; if (have[g] > 0) { have[g]--; return; }
        (S.od[cs] = S.od[cs] || []).push({ id: newId(), n: x.n, a: x.a }); c.od++;
      });
    });
    Object.keys(L.act).forEach(function (cs) { if (S.act[cs] == null) { S.act[cs] = L.act[cs]; c.other++; } });
    Object.keys(L.ms).forEach(function (k) { if (S.ms[k] == null) { S.ms[k] = L.ms[k]; c.other++; } });
    (L.stns || []).forEach(function (n) { if (!(S.stns || []).some(function (x) { return x.toLowerCase() === String(n).toLowerCase(); })) { (S.stns = S.stns || []).push(n); c.other++; } });
    L.cl.forEach(function (x) { if (!S.cl.some(function (y) { return String(y.t).toLowerCase() === String(x.t).toLowerCase(); })) { S.cl.push({ id: newId(), t: x.t, c: !!x.c }); c.cl++; } });
    return c;
  }

  /* ------------------------------------------------------------------ */
  /* Loading an account                                                   */
  /* ------------------------------------------------------------------ */
  function ensureLoaded(user) {
    if (loaded && uid === user.id) return Promise.resolve();
    if (loadP) return loadP;
    loadP = loadAccount(user).then(function () { loadP = null; }, function (e) { loadP = null; throw e; });
    return loadP;
  }

  async function loadAccount(user) {
    if (loaded && uid !== user.id) wipe();
    uid = user.id; userEmail = user.email || ''; loaded = false;
    viewBoot('Loading your data…');
    try {
      var data = await pullAll();
      var exists = (data.user_settings || []).length > 0;
      meta.lm = exists ? (data.user_settings[0].legacy_migrated_at || null) : null;
      S = exists ? fromRows(data) : norm(seed());
      snap = exists ? toRows(S) : emptySnap();   /* new account: nothing on the server yet */
      var counts = null, legacy = readLegacy();
      if (legacy) {
        counts = mergeLegacy(legacy, exists);
        meta.lm = new Date().toISOString();
        pendingArchive = true;
      }
      loaded = true;
      if (!exists || legacy) {
        mut++; var ok = await flush();
        if (!ok) toast('Saving to your account…', 'We’ll keep retrying. Your data is safe on this device until it syncs.', 'err');
      }
      enterApp(counts);
    } catch (e) {
      console.error('[load]', e);
      loaded = false; viewError('Couldn’t load your data', friendly(e), [
        ['Try again', function () { ensureLoaded(user).catch(function () { }); }],
        ['Sign out', function () { forceSignOut(); }, 1]
      ]);
    }
  }

  function enterApp(counts) {
    render();
    try { draft(); } catch (e) { }
    try { var t = +localStorage.getItem('bambi-tab'); if (t > 1 && t <= 4) tab(t); } catch (e) { }
    gateOff(); setStatus(status === 'error' ? 'error' : 'synced'); subscribe();
    if (counts && (counts.sh || counts.rt || counts.hol || counts.cl || counts.od)) {
      toast('Your data was moved to the cloud', counts.sh + ' shift' + (counts.sh === 1 ? '' : 's') + ' imported from this device. A safety copy is kept.');
    }
  }

  function wipe() {
    unsubscribe(); clearTimeout(qT); clearTimeout(retryT); qT = null;
    loaded = false; uid = null; snap = null; meta.lm = null; userEmail = ''; status = 'idle';
    retryN = 0; lastSync = null; pendingArchive = false; pendingPull = false; skippedWarned = false;
    try { if (typeof closeCo === 'function') closeCo(true); if (typeof closeM13 === 'function') closeM13(true); } catch (e) { }
    S = seed(); try { editId = null; } catch (e) { }
    try { render(); $('cob').innerHTML = ''; } catch (e) { }
    $('syncbar') && ($('syncbar').hidden = true);
    renderAcct();
  }

  /* ------------------------------------------------------------------ */
  /* Auth                                                                 */
  /* ------------------------------------------------------------------ */
  async function signOut() {
    if (flushP || qT) await flush();
    if (status === 'error' || status === 'offline') {
      if (!await ask('Sign out anyway?', 'Some recent changes haven’t been saved to your account yet and will be lost.', 'Sign out')) return;
    }
    await forceSignOut();
  }
  async function forceSignOut() {
    explicitOut = true;
    try { await sb.auth.signOut(); } catch (e) { console.error(e); }
    if (uid || loaded) wipe();
    explicitOut = false;
    viewAuth('signin');
  }

  function pending() { return !!(qT || flushP || status === 'error' || status === 'offline'); }

  async function onAuth(ev, sess) {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; viewRecovery(); return; }
    if (recovering) return;
    if (ev === 'SIGNED_OUT') {
      if (explicitOut) return;
      if (loaded && pending()) { showReauth(); return; }   /* keep unsaved data on screen */
      if (loaded || uid) wipe();
      viewAuth('signin');
      return;
    }
    if (ev === 'SIGNED_IN' && sess && sess.user) {
      if (loaded && uid === sess.user.id) { if (html.classList.contains('gate-on')) { gateOff(); flush(); } return; }
      ensureLoaded(sess.user).catch(function () { });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Gate (boot / auth screens)                                           */
  /* ------------------------------------------------------------------ */
  var esc2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function brand() {
    var img = document.querySelector('.hd img'), src = img ? img.getAttribute('src') : '';
    return '<div class="gbrand">' + (src ? '<img src="' + src + '" alt="">' : '') + '<div><h1>Work Tracker</h1><small>Shifts, pay &amp; payday</small></div></div>';
  }
  function gate(inner) {
    var g = $('gate'); g.innerHTML = '<div class="gw">' + brand() + inner + '</div>';
    html.classList.add('gate-on');
  }
  function gateOff() { html.classList.remove('gate-on'); $('gate').innerHTML = ''; }
  function viewBoot(msg) {
    gate('<div class="card gc gboot" role="status" aria-live="polite"><div class="gsp" aria-hidden="true"></div><p>' + esc2(msg) + '</p></div>');
  }
  function viewError(title, msg, actions) {
    gate('<div class="card gc"><h2 class="gh">' + esc2(title) + '</h2><div class="gerr" role="alert">' + esc2(msg) + '</div><div class="gacts" id="gact"></div></div>');
    (actions || []).forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; if (a[2]) b.className = 'c';
      b.onclick = a[1]; $('gact').appendChild(b);
    });
  }
  function viewSent(email, what) {
    gate('<div class="card gc"><h2 class="gh">Check your email</h2><p class="hint">We sent a ' + what + ' link to <b>' + esc2(email) + '</b>. Open it on this device, then come back here.</p><button type="button" class="c" id="gback">Back to sign in</button></div>');
    $('gback').onclick = function () { viewAuth('signin'); };
  }
  function showReauth() {
    viewAuth('signin', 'Your session expired. Sign in again to keep saving — your latest changes are still here.');
  }

  function viewAuth(mode, note) {
    mode = mode || 'signin';
    var su = mode === 'signup', fg = mode === 'forgot';
    var title = su ? 'Create your account' : fg ? 'Reset your password' : 'Sign in';
    var sub = su ? 'Your shifts will sync across all your devices.' : fg ? 'Enter your email and we’ll send you a reset link.' : 'Sign in to see your shifts on any device.';
    gate('<div class="card gc"><h2 class="gh">' + title + '</h2><p class="hint">' + sub + '</p>' +
      (note ? '<div class="gnote">' + esc2(note) + '</div>' : '') +
      '<form id="gf" novalidate>' +
      '<label for="ge">Email</label><input id="ge" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" value="' + esc2(lastEmail) + '">' +
      (fg ? '' : '<label for="gp">Password</label><div class="gpw"><input id="gp" type="password" autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="' + (su ? 'At least 8 characters' : '') + '"><button type="button" class="gsh" id="gsh" aria-label="Show password" aria-pressed="false">Show</button></div>') +
      (su ? '<label for="gp2">Confirm password</label><input id="gp2" type="password" autocomplete="new-password">' : '') +
      '<div class="gerr" id="gerr" role="alert" hidden></div>' +
      '<button type="submit" id="gsub">' + (su ? 'Create account' : fg ? 'Send reset link' : 'Sign in') + '</button></form>' +
      '<div class="glinks">' +
      (mode === 'signin' ? '<button type="button" class="lk" id="gl1">Forgot password?</button><button type="button" class="lk" id="gl2">Create an account</button>' : '<button type="button" class="lk" id="gl1">Back to sign in</button>') +
      '</div></div>');
    var go = function (m) { lastEmail = $('ge').value.trim(); viewAuth(m); };
    if (mode === 'signin') { $('gl1').onclick = function () { go('forgot'); }; $('gl2').onclick = function () { go('signup'); }; }
    else $('gl1').onclick = function () { go('signin'); };
    var sh = $('gsh');
    if (sh) sh.onclick = function () {
      var p = $('gp'), show = p.type === 'password'; p.type = show ? 'text' : 'password';
      var p2 = $('gp2'); if (p2) p2.type = p.type; sh.textContent = show ? 'Hide' : 'Show'; sh.setAttribute('aria-pressed', show);
      sh.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
    $('gf').onsubmit = function (e) { e.preventDefault(); submitAuth(mode); };
    setTimeout(function () { var f = $('ge'); if (f && !f.value) f.focus({ preventScroll: true }); }, 50);
  }

  function formBusy(on, label) {
    var b = $('gsub'); if (!b) return;
    if (on) { b.dataset.l = b.textContent; b.textContent = label; b.classList.add('busy'); }
    else if (b.dataset.l) { b.textContent = b.dataset.l; b.classList.remove('busy'); }
    b.disabled = on;
    ['ge', 'gp', 'gp2'].forEach(function (i) { var x = $(i); if (x) x.disabled = on; });
  }
  function formErr(m) { var e = $('gerr'); if (!e) return; e.textContent = m || ''; e.hidden = !m; }

  async function submitAuth(mode) {
    var email = $('ge').value.trim().toLowerCase(), pw = $('gp') ? $('gp').value : '';
    lastEmail = email; formErr('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return formErr('Enter a valid email address.');
    if (mode !== 'forgot') {
      if (!pw) return formErr('Enter your password.');
      if (mode === 'signup') {
        if (pw.length < 8) return formErr('Use at least 8 characters for your password.');
        if (pw !== $('gp2').value) return formErr('The two passwords don’t match.');
      }
    }
    formBusy(true, mode === 'signup' ? 'Creating account…' : mode === 'forgot' ? 'Sending…' : 'Signing in…');
    try {
      var back = location.origin + location.pathname;
      if (mode === 'signin') {
        var r = await sb.auth.signInWithPassword({ email: email, password: pw });
        if (r.error) throw r.error;
        /* SIGNED_IN event loads the data; show a loading state right away */
        viewBoot('Loading your data…');
        if (r.data && r.data.user) ensureLoaded(r.data.user).catch(function () { });
        return;
      }
      if (mode === 'signup') {
        var s = await sb.auth.signUp({ email: email, password: pw, options: { emailRedirectTo: back } });
        if (s.error) throw s.error;
        if (s.data && s.data.user && s.data.user.identities && s.data.user.identities.length === 0) throw new Error('already registered');
        if (!s.data.session) { viewSent(email, 'confirmation'); return; }
        viewBoot('Setting up your account…');
        ensureLoaded(s.data.user).catch(function () { });
        return;
      }
      var f = await sb.auth.resetPasswordForEmail(email, { redirectTo: back });
      if (f.error) throw f.error;
      viewSent(email, 'password reset');
    } catch (e) { formBusy(false); formErr(friendly(e)); }
  }

  function viewRecovery() {
    gate('<div class="card gc"><h2 class="gh">Choose a new password</h2><p class="hint">Enter a new password for your account.</p>' +
      '<form id="gf" novalidate><label for="gp">New password</label><input id="gp" type="password" autocomplete="new-password" placeholder="At least 8 characters">' +
      '<label for="gp2">Confirm new password</label><input id="gp2" type="password" autocomplete="new-password">' +
      '<div class="gerr" id="gerr" role="alert" hidden></div><button type="submit" id="gsub">Save password</button></form></div>');
    $('gf').onsubmit = async function (e) {
      e.preventDefault(); formErr('');
      var p = $('gp').value;
      if (p.length < 8) return formErr('Use at least 8 characters for your password.');
      if (p !== $('gp2').value) return formErr('The two passwords don’t match.');
      formBusy(true, 'Saving…');
      try {
        var r = await sb.auth.updateUser({ password: p });
        if (r.error) throw r.error;
        recovering = false;
        toast('Password updated', 'You’re signed in.');
        viewBoot('Loading your data…');
        ensureLoaded(r.data.user).catch(function () { });
      } catch (x) { formBusy(false); formErr(friendly(x)); }
    };
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                 */
  /* ------------------------------------------------------------------ */
  function jwtRole(k) {
    try { var p = JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return p.role; } catch (e) { return null; }
  }

  async function boot() {
    renderAcct();
    var url = CFG.SUPABASE_URL || '', key = CFG.SUPABASE_ANON_KEY || '';
    if (/service_role/i.test(jwtRole(key) || '') || /^sb_secret_/.test(key)) {
      return viewError('Unsafe key detected', 'supabase-config.js contains a service-role / secret key. Remove it immediately, rotate the key in Supabase, and use the anon (publishable) key instead.', []);
    }
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.(co|in|net)\/?$/i.test(url) || !key || /YOUR-/.test(url + key)) {
      return viewError('Almost there — connect Supabase', 'Open supabase-config.js and paste your Project URL and anon key (see SETUP.md). Then reload this page.', [['Reload', function () { location.reload(); }]]);
    }
    if (!window.supabase || !window.supabase.createClient) {
      return viewError('Couldn’t load the sign-in library', 'Check your internet connection and try again.', [['Try again', function () { location.reload(); }]]);
    }
    if (/[#&?]type=recovery/.test(location.hash + location.search)) recovering = true;
    viewBoot('Starting up…');
    sb = window.supabase.createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'wt-auth-v1' } });
    /* never await supabase calls inside this callback (deadlock risk) → defer */
    sb.auth.onAuthStateChange(function (ev, sess) { setTimeout(function () { onAuth(ev, sess); }, 0); });
    try {
      var r = await sb.auth.getSession();
      if (recovering) { viewRecovery(); return; }
      if (r.data && r.data.session) ensureLoaded(r.data.session.user).catch(function () { });
      else if (!loadP && !loaded) viewAuth('signin');
    } catch (e) {
      viewError('Couldn’t start', friendly(e), [['Try again', function () { location.reload(); }]]);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Lifecycle hooks                                                      */
  /* ------------------------------------------------------------------ */
  document.addEventListener('visibilitychange', function () {
    if (!loaded) return;
    if (document.hidden) { if (qT || status === 'error') flush(); }
    else { flush().then(function () { pullRemote(); }); }
  });
  window.addEventListener('online', function () { if (loaded) { retryN = 0; flush().then(function () { pullRemote(); }); } });
  window.addEventListener('offline', function () { if (loaded) setStatus('offline'); });
  window.addEventListener('beforeunload', function (e) {
    if (loaded && (qT || flushP || status === 'error' || status === 'offline')) { e.preventDefault(); e.returnValue = ''; return ''; }
  });

  window.WTSync = {
    queue: queue, flush: flush, signOut: signOut,
    retry: function () { retryN = 0; clearTimeout(retryT); return flush(); },
    syncNow: async function () {
      if (!loaded) return;
      var ok = await flush();
      if (ok && await pullRemote(true) !== false) toast('Up to date', 'Your data is synced.');
      else if (!ok) toast('Couldn’t sync', 'Check your connection and try again.', 'err');
    },
    /* exposed for tests */
    _t: { toRows: toRows, fromRows: fromRows, mergeLegacy: mergeLegacy, shSig: shSig, getSnap: function () { return snap; }, setUid: function (u) { uid = u; } }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
