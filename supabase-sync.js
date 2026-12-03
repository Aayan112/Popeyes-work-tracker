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
  var IC = {
    user: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M4 20.5c0-4 3.6-6.3 8-6.3s8 2.3 8 6.3c0 .6-.4 1-1 1H5c-.6 0-1-.4-1-1z"/></svg>',
    userplus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="M3 7l9 6.5L21 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A2.5 2.5 0 0 1 20 12.5v7a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5v-7A2.5 2.5 0 0 1 6.5 10H7zm2.2 0h5.6V7.5a2.8 2.8 0 0 0-5.6 0V10zM12 13.6a1.5 1.5 0 0 0-.8 2.8V18h1.6v-1.6a1.5 1.5 0 0 0-.8-2.8z"/></svg>',
    eyeoff: '<svg class="ec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg><svg class="eo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>'
  };
  var ROOSTER = 'data:image/png;base64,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';
  function decor() {
    return '<div class="gbg" aria-hidden="true"><i class="gsw1"></i><i class="gsw2"></i>' +
      '<img class="grs" src="' + ROOSTER + '" alt="">' +
      '<svg class="gcrown" viewBox="0 0 80 60"><path d="M7 50L3 14l19 16L40 6l18 24 19-16-4 36z" fill="none" stroke="#FF8A00" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>' +
      '<span class="gbt">Better<br>Together</span>' +
      '<svg class="gstar" viewBox="0 0 24 24"><path d="M12 1c.6 6.5 4.5 10.4 11 11-6.5.6-10.4 4.5-11 11-.6-6.5-4.5-10.4-11-11 6.5-.6 10.4-4.5 11-11z" fill="#FF8A00"/></svg>' +
      '<svg class="gsparks" viewBox="0 0 54 54"><g stroke="#FF8A00" stroke-width="6" stroke-linecap="round"><path d="M10 34l-6-8"/><path d="M24 24l-1-10"/><path d="M38 40l10-4"/></g></svg>' +
      '<svg class="gwave" viewBox="0 0 390 150" preserveAspectRatio="none"><defs><linearGradient id="gwg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F26A00"/><stop offset="1" stop-color="#FF8E0A"/></linearGradient></defs>' +
      '<path d="M0 78C70 30 150 18 235 44s110 40 155 8v98H0z" fill="url(#gwg1)"/><path d="M0 96C60 58 140 44 225 68s120 36 165 4" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="6" stroke-linecap="round"/></svg></div>';
  }
  function brand() {
    var img = document.querySelector('.hd img'), src = img ? img.getAttribute('src') : '';
    var spark = function (flip) { return '<svg class="gsp2" viewBox="0 0 26 26" aria-hidden="true"' + (flip ? ' style="transform:scaleX(-1)"' : '') + '><g stroke="#FF8A00" stroke-width="3.4" stroke-linecap="round"><path d="M3 5l11 4"/><path d="M5 14l9 1.5"/></g></svg>'; };
    return '<div class="gbrand">' + (src ? '<img src="' + src + '" alt="Popeyes">' : '') +
      '<div class="gtrow">' + spark(false) + '<span class="gtw"><h1>Work Tracker</h1><svg class="gul" viewBox="0 0 220 10" preserveAspectRatio="none" aria-hidden="true"><path d="M3 7C60 1 150 0 217 5" fill="none" stroke="#FF8A00" stroke-width="3.2" stroke-linecap="round"/></svg></span>' + spark(true) + '</div>' +
      '<small>Shifts, pay &amp; payday</small></div>';
  }
  function gate(inner) {
    var g = $('gate'); g.innerHTML = decor() + '<div class="gw">' + brand() + inner + '</div>';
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
    var avIc = su ? IC.userplus : fg ? IC.lock : IC.user;
    gate('<div class="card gc"><div class="ghead"><div class="gav">' + avIc + '</div><div><h2 class="gh">' + title + '</h2><p class="hint">' + sub + '</p></div></div>' +
      (note ? '<div class="gnote">' + esc2(note) + '</div>' : '') +
      '<form id="gf" novalidate>' +
      '<label for="ge">' + IC.mail + 'Email</label><input id="ge" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="Enter your email address" value="' + esc2(lastEmail) + '">' +
      (fg ? '' : '<label for="gp">' + IC.lock + 'Password</label><div class="gpw"><input id="gp" type="password" autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="' + (su ? 'At least 8 characters' : 'Enter your password') + '"><button type="button" class="gsh gtg" id="gsh" aria-label="Show password" aria-pressed="false">' + IC.eyeoff + '</button></div><button type="button" class="gshow gtg" id="gshow" tabindex="-1">Show</button>') +
      (su ? '<label for="gp2">' + IC.lock + 'Confirm password</label><input id="gp2" type="password" autocomplete="new-password" placeholder="Re-enter your password">' : '') +
      '<div class="gerr" id="gerr" role="alert" hidden></div>' +
      '<button type="submit" id="gsub">' + (fg ? '' : IC.login) + '<span>' + (su ? 'Create account' : fg ? 'Send reset link' : 'Sign in') + '</span></button></form>' +
      (mode === 'signin' ? '<div class="gor"><span>or</span></div>' : '') +
      '<div class="glinks">' +
      (mode === 'signin' ? '<button type="button" class="lk" id="gl1">' + IC.lock + 'Forgot password?</button><i class="gsep"></i><button type="button" class="lk" id="gl2">' + IC.userplus + 'Create an account</button>' : '<button type="button" class="lk" id="gl1">Back to sign in</button>') +
      '</div></div>');
    var go = function (m) { lastEmail = $('ge').value.trim(); viewAuth(m); };
    if (mode === 'signin') { $('gl1').onclick = function () { go('forgot'); }; $('gl2').onclick = function () { go('signup'); }; }
    else $('gl1').onclick = function () { go('signin'); };
    var sh = $('gsh'), sw = $('gshow');
    var toggle = function () {
      var p = $('gp'), show = p.type === 'password'; p.type = show ? 'text' : 'password';
      var p2 = $('gp2'); if (p2) p2.type = p.type; sw.textContent = show ? 'Hide' : 'Show'; sh.setAttribute('aria-pressed', show);
      sh.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
    if (sh && sw) { sh.onclick = toggle; sw.onclick = toggle; }
    $('gf').onsubmit = function (e) { e.preventDefault(); submitAuth(mode); };
    setTimeout(function () { var f = $('ge'); if (f && !f.value) f.focus({ preventScroll: true }); }, 50);
  }

  function formBusy(on, label) {
    var b = $('gsub'); if (!b) return;
    if (on) { b.dataset.l = b.innerHTML; b.textContent = label; b.classList.add('busy'); }
    else if (b.dataset.l) { b.innerHTML = b.dataset.l; b.classList.remove('busy'); }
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
